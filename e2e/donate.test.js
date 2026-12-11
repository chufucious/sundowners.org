import { test, expect } from "@playwright/test";

// Headless Chromium normally hides the scrollbar that causes the modal shift.
test.use({
  launchOptions: async ({ browserName }, use) => {
    await use(browserName === "chromium" ? {
      ignoreDefaultArgs: ["--hide-scrollbars"],
      args: ["--disable-features=OverlayScrollbar"],
    } : {});
  },
});

test("the floating donate link opens /donate and hides while there", async ({ page }) => {
  await page.goto("/");
  // The sticker on wide screens, the bottom bar on phones; role queries skip
  // whichever one is display: none.
  const fab = page.getByRole("link", { name: /help rexan roar!/i });
  await expect(fab).toBeVisible();

  const box = await fab.boundingBox();
  const viewport = page.viewportSize();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);

  await fab.click();
  await expect(page).toHaveURL("/donate");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Help Rexan Roar!\s*Upgrade Rexan’s sound system for our 10th anniversary in 2027/);
  await expect(fab).toHaveCount(0);

  // With nothing raised yet, the card leads with the goal instead of an empty bar.
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "$0 of $19,000 raised");
  await expect(page.locator(".rail-goal__figure")).toHaveText("$0 raised of $19,000");
  await expect(page.getByText("$19,000").first()).toBeVisible();
  await expect(page.getByText("$22,500").first()).toBeVisible();
  await expect(page.locator(".organizer-bar__mark")).toHaveAttribute("src", /lion|data:image\/svg/);
  await expect(page.locator(".organizer-bar__text")).toHaveText("Organized by the Sundowners Contact organizer");
  await expect(page.getByRole("link", { name: "Contact organizer" })).toHaveAttribute("href", /^mailto:sundownersbrc@gmail.com/);
  await expect(page.getByRole("heading", { name: "Campaign updates" })).toBeVisible();
  const donate = page.getByRole("button", { name: "Donate", exact: true }).first();
  await donate.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const rail = page.locator(".campaign-rail");
  const before = await rail.boundingBox();
  await donate.click();
  const dialog = page.getByRole("dialog", { name: "I’d like to donate" });
  await expect(dialog).toContainText("Sundowners LLC");
  expect(await rail.boundingBox()).toEqual(before);
  await expect(dialog.getByRole("link", { name: "Mercury" })).toHaveAttribute("href", "https://mercury.com/");
  await expect(dialog.getByRole("link", { name: /PDF/ })).toHaveCount(0);
  const amount = dialog.getByRole("spinbutton");
  await dialog.getByRole("button", { name: "$150" }).click();
  await expect(dialog.getByRole("button", { name: "$150" })).toHaveAttribute("aria-pressed", "true");
  await expect(amount).toBeHidden();
  await dialog.getByRole("button", { name: "Custom amount" }).click();
  await expect(amount).toBeFocused();
  await amount.fill("75.50");
  await expect(dialog.getByRole("button", { name: "$150" })).toHaveAttribute("aria-pressed", "false");
  await dialog.getByRole("checkbox", { name: /anonymous/ }).check();
  await dialog.getByText("Add a message for the crew (optional)").click();
  await dialog.getByLabel("Message for the crew", { exact: true }).fill("See you at sunrise!");
  await dialog.getByLabel("Your name").fill("Test Donor");
  await dialog.getByLabel("Email", { exact: true }).fill("test@example.org");
  expect(await dialog.locator("form:not([method=dialog])").evaluate(form => form.checkValidity())).toBe(true);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  expect(await rail.boundingBox()).toEqual(before);
  await expect(page.getByRole("button", { name: "Share" }).first()).toBeVisible();

  // The hero gallery advances on its own (every 5s) until someone uses its buttons.
  const heroAlt = () => page.locator(".hero-slide.is-active img").getAttribute("alt");
  const start = await heroAlt();
  await expect.poll(heroAlt, { timeout: 7_000 }).not.toBe(start);
  await page.getByRole("button", { name: "Next photo" }).click();
  const picked = await heroAlt();
  await page.waitForTimeout(5_500);
  expect(await heroAlt()).toBe(picked);
  await page.getByRole("button", { name: "Next photo" }).click();
  expect(await heroAlt()).not.toBe(picked);
  await page.getByRole("button", { name: "Previous photo" }).click();
  expect(await heroAlt()).toBe(picked);

  // FAQ accordion opens when clicked.
  const faq = page.locator("details.faq-item").first();
  await expect(faq).not.toHaveAttribute("open");
  await faq.locator("summary").click();
  await expect(faq).toHaveAttribute("open", "");

  // Returning to another route brings the FAB back.
  await page.getByRole("link", { name: "Back to home", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(fab).toBeVisible();

  // The camp-tips guide keeps its list text clear of the button.
  await page.goto("/jagged-balls-of-rolling-chaos");
  await expect(fab).toHaveCount(0);
});

test("phones get a Donate and Share bar once the rail's buttons scroll away", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Wide screens keep the sticky rail instead.");
  await page.goto("/donate");
  const bar = page.locator(".donate-sticky");
  await expect(bar).toBeHidden();

  // The story's carousel at the top of the screen, the rail's buttons well above it.
  await page.locator(".story-carousel").evaluate((el) => el.scrollIntoView());
  await expect(bar.getByRole("button", { name: "Donate", exact: true })).toBeVisible();
  await expect(bar.getByRole("button", { name: "Share" })).toBeVisible();

  // Hidden again at the matching pair at the end of the story.
  await page.locator(".story-footer").scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
});

test("the initial HTML omits the floating CTA before hydration", async ({ request }) => {
  for (const path of ["/donate", "/jagged-balls-of-rolling-chaos"]) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    expect(await response.text()).not.toMatch(/class="donate-(fab|bar)\b/);
  }
});

test("the gallery loads only the visible stack until navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/donate");
  const photos = page.locator(".hero-slide img");
  await expect(photos).toHaveCount(3);
  await page.getByRole("button", { name: "Photo 10 of 10" }).click();
  await expect(page.locator(".hero-slide.is-active img")).toHaveAttribute("alt", /wide view|Rexan glowing/i);
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".hero-slide.is-active img")).toHaveAttribute("alt", /Rexan at dusk/);
});

test("Share offers a selectable link when clipboard access fails", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/donate");
  await page.getByRole("button", { name: "Share", exact: true }).first().click();
  const link = page.getByRole("textbox", { name: "Fundraiser link" });
  await expect(link).toHaveValue(page.url());
  await expect(link).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
});
