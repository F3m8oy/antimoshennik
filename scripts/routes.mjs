import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chromium" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const base = process.env.URL || "http://127.0.0.1:5173/";
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + "#/");
    await page.locator("main h1").waitFor();
    const links = page.locator('a[href^="#/"]:visible');
    const targets = await links.evaluateAll((list) =>
      list.map((el) => el.getAttribute("href")),
    );
    for (const [i, target] of targets.entries()) {
      await page.goto(base + "#/");
      await page.locator("main .hero").waitFor();
      await links.nth(i).click();
      await page.waitForURL((u) => u.hash === target);
      await page.locator("main h1, main h2").first().waitFor();
      assert.equal(
        await page.getByText("Не удалось найти материал").count(),
        0,
        target,
      );
    }
    assert.deepEqual(errors, []);
    console.log(
      width,
      "пикселей. Переходы по видимым ссылкам главной",
      targets.length,
      "разных адресов",
      new Set(targets).size,
    );
  }
} finally {
  await browser.close();
}
