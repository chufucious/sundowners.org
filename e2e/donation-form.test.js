import { test, expect } from "@playwright/test";

const verification = process.env.TEST_TURNSTILE === "1";
const api = "**/api/donation-request";
const script = "https://challenges.cloudflare.com/**";
const widget = `
  window.turnstile = {
    render(el, options) {
      window.challenge = options;
      return 1;
    },
    reset() { window.challenge.callback("fresh"); },
    remove() { delete window.challenge; }
  };`;

async function open(page) {
  await page.getByRole("button", { name: "Donate", exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

async function fill(dialog) {
  await dialog.getByRole("button", { name: "Custom amount" }).click();
  await dialog.getByRole("spinbutton").fill("75.50");
  await dialog.getByLabel("Your name").fill("Test & Co");
  await dialog.getByLabel("Email", { exact: true }).fill("test+camp@example.org");
  await dialog.getByRole("checkbox").check();
  await dialog.locator("summary").click();
  await dialog.getByRole("textbox", { name: "Message for the crew" }).fill("Sunrise & music");
}

test.beforeEach(async ({ page }) => {
  await page.route(api, route => route.abort());
  await page.route(script, route => route.fulfill({ contentType: "application/javascript", body: widget }));
  await page.goto("/donate");
  // Wait for hydration before pressing the server-rendered Donate button.
  await page.waitForLoadState("networkidle");
});

test("presets, amount limits, contact validation and reset", async ({ page }) => {
  const dialog = await open(page);
  await expect(dialog.locator('[type="submit"]')).toBeDisabled();
  for (const name of ["$50", "$150", "$300", "$1,000"]) {
    await dialog.getByRole("button", { name, exact: true }).click();
    await expect(dialog.locator('[aria-pressed="true"]')).toHaveText(name);
  }
  await fill(dialog);
  const valid = () => dialog.locator("fieldset").evaluate(el => !el.querySelector(":invalid"));
  const amount = dialog.getByRole("spinbutton");
  for (const invalid of ["", "-1", "0", "0.99", "1.001", "1000000"]) {
    await amount.fill(invalid);
    expect(await valid(), invalid).toBe(false);
  }
  for (const accepted of ["1", "999999.99", "75.50"]) {
    await amount.fill(accepted);
    expect(await valid(), accepted).toBe(true);
  }
  await dialog.getByRole("button", { name: "$50", exact: true }).click();
  await expect(amount).toBeHidden();
  await dialog.getByRole("button", { name: "Custom amount" }).click();
  expect(await amount.evaluate(el => el.valueAsNumber)).toBe(75.5);
  for (const [label, bad, good] of [["Your name", "   ", "Test"], ["Email", "bad@host", "test@example.org"]]) {
    const input = dialog.getByLabel(label, { exact: true });
    for (const value of ["", bad]) {
      await input.fill(value);
      expect(await valid()).toBe(false);
    }
    await input.fill(good);
    expect(await valid()).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await open(page);
  await expect(dialog.getByRole("checkbox")).not.toBeChecked();
  await expect(dialog.getByLabel("Your name")).toHaveValue("");
  await expect(dialog.getByLabel("Email", { exact: true })).toHaveValue("");
  await expect(dialog.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(dialog.locator("textarea")).toHaveValue("");
});

if (!verification) {
  test("email draft carries preferences without claiming delivery", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Capture mailto navigation via Chromium DevTools");
    const dialog = await open(page);
    await fill(dialog);
    const session = await page.context().newCDPSession(page);
    await session.send("Page.enable");
    const navigation = new Promise(resolve => session.once("Page.frameRequestedNavigation", resolve));
    await dialog.getByText("Open email draft").click();
    const url = new URL((await navigation).url);
    expect(url.protocol).toBe("mailto:");
    expect(url.pathname).toBe("sundownersbrc@gmail.com");
    for (const text of ["$75.5 USD", "test+camp@example.org", "Test & Co", "anonymous", "Sunrise & music"]) {
      expect(url.searchParams.get("body")).toContain(text);
    }
    await expect(dialog.getByRole("status")).toContainText("Didn’t see an email draft?");
    await expect(dialog.getByRole("heading")).not.toHaveText("Request sent");
  });
} else {
  test("verification expiry, pending state, duplicate prevention and success", async ({ page }) => {
    const dialog = await open(page);
    await fill(dialog);
    const submit = dialog.locator('[type="submit"]');
    await expect(submit).toBeDisabled();
    await page.waitForFunction(() => window.challenge);
    await page.evaluate(() => window.challenge.callback("old"));
    await expect(submit).toBeEnabled();
    await page.evaluate(() => window.challenge["expired-callback"]());
    await expect(submit).toBeDisabled();
    await page.evaluate(() => window.challenge.callback("new"));
    const requests = [];
    let release;
    const pending = new Promise(resolve => release = resolve);
    await page.route(api, async route => {
      requests.push(route.request().postDataJSON());
      await pending;
      await route.fulfill({ json: { ok: true } });
    });
    await submit.click();
    await expect(submit).toHaveText("Sending…");
    await expect(submit).toBeDisabled();
    await expect(dialog.getByLabel("Your name")).toBeDisabled();
    await dialog.locator("fieldset").evaluate(el => el.form.requestSubmit());
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await open(page);
    await expect(submit).toHaveText("Sending…");
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
    release();
    await expect(page.locator("#wire-heading")).toHaveText("Request sent");
    await open(page);
    await expect(dialog.getByRole("heading")).toHaveText("Request sent");
    await expect(dialog.getByRole("status")).toContainText("test+camp@example.org");
    expect(requests).toEqual([{ amount: 7550, name: "Test & Co", email: "test+camp@example.org",
      anonymous: true, message: "Sunrise & music", token: "new" }]);
  });

  test("blocked widget offers email fallback", async ({ page }) => {
    await page.route(script, route => route.abort());
    const dialog = await open(page);
    await fill(dialog);
    await expect(dialog.getByRole("alert")).toContainText("Verification failed");
    await expect(dialog.locator('[type="submit"]')).toBeDisabled();
    const href = await dialog.getByRole("alert").getByRole("link").getAttribute("href");
    expect(new URL(href).searchParams.get("body")).toContain("anonymous");
  });

  test("failed requests preserve details and retry with fresh verification", async ({ page }) => {
    const dialog = await open(page);
    await fill(dialog);
    await page.waitForFunction(() => window.challenge);
    await page.evaluate(() => window.challenge.callback("first"));
    const tokens = [];
    await page.route(api, route => {
      tokens.push(route.request().postDataJSON().token);
      if (tokens.length === 1) return route.abort();
      if (tokens.length === 2) return route.fulfill({ status: 503, json: { ok: false } });
      return route.fulfill({ json: { ok: true } });
    });
    const submit = dialog.locator('[type="submit"]');
    for (let i = 0; i < 2; i++) {
      await submit.click();
      await expect.poll(() => tokens.length).toBe(i + 1);
      await expect(dialog.getByRole("alert")).toBeVisible();
      await expect(dialog.getByRole("checkbox")).toBeChecked();
      await expect(dialog.getByLabel("Your name")).toHaveValue("Test & Co");
    }
    await submit.click();
    await expect(dialog.getByRole("heading")).toHaveText("Request sent");
    expect(tokens).toEqual(["first", "fresh", "fresh"]);
  });
}
