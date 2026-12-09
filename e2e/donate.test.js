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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Upgrade Rexan’s Sound System for 2027");
  await expect(fab).toHaveCount(0);

  await expect(page.getByRole("progressbar")).toBeVisible();
  await expect(page.getByText("of $19,200 raised")).toBeVisible();
  await expect(page.getByText("$19,200").first()).toBeVisible();
  await expect(page.getByText("$22,400").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Email for transfer details" }).first()).toHaveAttribute(
    "href",
    /^mailto:sundownersbrc@gmail\.com/,
  );
  await expect(page.getByRole("button", { name: "Share" }).first()).toBeVisible();

  // FAQ accordion opens when clicked.
  const faq = page.locator("details.faq-item").first();
  await expect(faq).not.toHaveAttribute("open");
  await faq.locator("summary").click();
  await expect(faq).toHaveAttribute("open", "");

  // Returning to another route brings the FAB back.
  await page.getByRole("link", { name: "Back to home", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(fab).toBeVisible();
});
