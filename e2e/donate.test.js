import { test, expect } from "@playwright/test";

test("the floating donate button opens /donate and hides while there", async ({ page }) => {
  await page.goto("/");
  const fab = page.getByRole("link", { name: "Donate to the Rexan 2027 sound upgrade" });
  await expect(fab).toBeVisible();

  const box = await fab.boundingBox();
  const viewport = page.viewportSize();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);

  await fab.click();
  await expect(page).toHaveURL("/donate");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Help Rexan get louder\s*Donate to upgrade its sound system for year ten, 2027/);
  await expect(fab).toHaveCount(0);

  // With nothing raised yet, the card leads with the goal instead of an empty bar.
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "$0 of $19,200 raised");
  await expect(page.locator(".rail-goal__figure")).toHaveText("$0 raised of $19,200");
  await expect(page.getByText("$19,200").first()).toBeVisible();
  await expect(page.getByText("$22,400").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Donate", exact: true }).first()).toHaveAttribute(
    "href",
    /^mailto:sundownersbrc@gmail\.com/,
  );
  await expect(page.getByText("We’ll reply with bank transfer details.").first()).toBeVisible();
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
