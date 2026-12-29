import { lessons } from "../src/course.ts";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("output/playwright", { recursive: true });
const browser = await chromium.launch({ channel: "chromium" });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  locale: "ru-RU",
});
page.setDefaultTimeout(4000);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (["warning", "error"].includes(m.type())) errors.push(m.text());
});
const base = process.env.URL || "http://127.0.0.1:5173/";
const goto = async (path = "") => {
  await page.goto(base + "#/" + path);
  await page.locator("main h1,main h2").first().waitFor();
};
const text = (s) => page.getByText(s, { exact: true }).first();
const click = (s) => text(s).click();
const btn = (s) => page.getByRole("button", { name: s, exact: true }).first();
const shot = async (n) => {
  await page.waitForTimeout(330);
  await page.screenshot({ path: "output/playwright/" + n + ".png" });
};
const state = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("antimoshennik:1")));
const reload = async () => {
  await page.reload();
  await page.locator("main").waitFor();
};
const phone = page.getByLabel("Номер телефона", { exact: true }).first();
async function checkWidth(path) {
  const bad = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth,
  );
  if (bad) throw Error("Широкая страница " + path);
}
try {
  await goto();
  assert.equal(await page.locator(".brand:visible").innerText(), "АнтиМошенник");
  assert.ok((await page.title()).startsWith("АнтиМошенник"));
  let db = await state();
  assert.equal(db.posts.length, 30);
  assert.equal(Object.keys(db.reviews).length, 30);
  console.log("Комментарии", db.posts.flatMap((p) => p.comments).length);
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent),
    "К содержанию",
  );
  await page.keyboard.press("Enter");
  await page.keyboard.press("Control+k");
  await page.locator("dialog input").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "hidden" });
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("desktop");
  await phone.fill("123");
  await click("Проверить");
  await page.getByRole("alert").waitFor();
  await phone.fill("8 (000) 123-45-67");
  await click("Проверить");
  await text("Много жалоб").waitFor();
  await shot("number");
  await btn("В избранное").click();
  await page.goBack();
  await phone.fill("");
  await phone.pressSequentially("+70009876543");
  assert.equal(await phone.inputValue(), "+7 (000) 987-65-43");
  await click("Проверить");
  await click("Оставить первый отзыв");
  await page.getByLabel("Категория", { exact: true }).selectOption("8");
  await page.getByLabel("Оценка").selectOption("0");
  await page.locator("textarea").fill("Непонятное сообщение о счёте");
  await click("Сохранить отзыв");
  await reload();
  await text("Есть подозрительные отзывы").waitFor();
  assert.equal((await state()).reviews["0009876543"].length, 1);
  console.log("Проверка, маска, добавление, отзывы и сохранение — успешно");
  await btn("Поделиться историей").click();
  await click("Жалоба на номер");
  await page.getByLabel("Заголовок").fill("Проверка рассказа");
  await page.getByLabel("Номер телефона", { exact: true }).fill("0001111212");
  await page.getByLabel("Категория", { exact: true }).selectOption("1");
  await page
    .locator("textarea")
    .fill("<script>window.test=1</script> Тестовая история");
  await click("Предпросмотр");
  await click("Опубликовать");
  await text("Проверка рассказа").waitFor();
  await btn("Полезно").click();
  await btn("В избранное").click();
  await reload();
  assert.equal((await state()).posts[0].reaction, 0);
  assert.equal((await state()).reviews["0001111212"].length, 1);
  assert.equal(await page.evaluate(() => window.test), undefined);
  await btn("Поиск по сайту").click();
  await page
    .getByPlaceholder("Номер, история, схема или урок")
    .fill("Проверка рассказа");
  await page.locator("dialog a").first().click();
  await page.locator("#comment").fill("Пишу первый комментарий");
  await click("Отправить");
  await click("Ответить");
  await page.locator("#comment").fill("Проверка ответа");
  await click("Отправить");
  await reload();
  await page.locator(".child").getByText("Проверка ответа").waitFor();
  await btn("Ещё действия").click();
  await click("Редактировать");
  await page.getByLabel("Заголовок").fill("Изменённый заголовок");
  await click("Предпросмотр");
  await click("Сохранить");
  await text("Изменённый заголовок").waitFor();
  await goto("favorites");
  assert.equal((await state()).saved.length, 2);
  await text("Изменённый заголовок").waitFor();
  console.log(
    "История, безопасный вывод, поиск, реакции, ветка, изменение, избранное — успешно",
  );
  await goto("academy");
  await shot("academy");
  await click("Начать обучение");
  await click("Начать тест");
  await click("Завершить разговор");
  await reload();
  for (const option of [
    "Нужно проверить независимо",
    "С оборота своей карты",
    "Чтобы помешать проверке",
    "Нет, имя может быть известно другим",
  ])
    await click(option);
  await click("Узнать результат");
  assert.equal((await state()).quiz[0].best, 5);
  await click("Пройти ещё раз");
  for (const option of [
    "Завершить разговор",
    "Нужно проверить независимо",
    "С оборота своей карты",
    "Чтобы помешать проверке",
    "Да, его знает только банк",
  ])
    await click(option);
  await click("Узнать результат");
  assert.equal((await state()).quiz[0].last, 4);
  await goto("trainer");
  await click("Просьба друга");
  await shot("trainer");
  await click("Перезвонить Диме по старому номеру");
  await click("Предупредить общих друзей другим способом");
  await click("Пройти ещё раз");
  await click("Перезвонить Диме по старому номеру");
  await click("Предупредить общих друзей другим способом");
  await goto("trainer/spot");
  for (const t of [
    "Осталось 5 минут!",
    "Назовите код из SMS",
    "и никому не говорите о звонке.",
    "Проверить · 3 из 3",
  ])
    await click(t);
  await goto("profile");
  await page.getByText("Наблюдатель · 110 XP").first().waitFor();
  assert.equal((await state()).wins.length, 1);
  assert.equal((await state()).earned.length, 4);
  await click("Настройки");
  await page.getByLabel("Псевдоним").fill("Проверяющий");
  await btn("Аватар 4").click();
  await click("Сохранить");
  await click("Тёмная тема");
  await reload();
  db = await state();
  assert.ok(db.dark && db.avatar === 3 && db.name === "Проверяющий");
  await goto();
  await shot("dark");
  console.log(
    "Академия, повтор, тренажёр, 110 XP, награды, настройки и тёмная тема — успешно",
  );
  await click("Тёмная тема");
  await goto("help");
  await click("Я перевёл деньги");
  await page.locator("main input").first().check();
  await reload();
  assert.equal(await page.locator("main input").first().isChecked(), true);
  await goto("feed");
  await btn("Ещё действия").click();
  await click("Удалить");
  await click("Подтвердить удаление");
  assert.equal((await state()).posts.length, 30);
  await goto("profile");
  await click("Настройки");
  await click("Сбросить демонстрационные данные");
  await click("Да, сбросить всё");
  assert.equal((await state()).earned.length, 0);
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 920 });
    for (const path of [
      "",
      "academy",
      "lesson/4",
      "trainer",
      "trainer/1",
      "trainer/3",
      "trainer/spot",
      "numbers",
      "number/0001234567",
      "feed",
      "post/0",
      "library",
      "scheme/14",
      "favorites",
      "profile",
      "help",
      "about",
    ]) {
      await goto(path);
      await page.waitForTimeout(55);
      await checkWidth(path + " " + width);
      if (
        (width === 390 || width === 768) &&
        ["", "trainer/1", "lesson/4", "post/0", "profile"].includes(path)
      )
        await shot((path.replace("/", "-") || "home") + width);
    }
    console.log("Проверка ширины", width);
    if (width === 390) {
      await click("Ещё");
      await page.locator("dialog").getByText("Тренажёр").click();
      await text("Распознай обман").waitFor();
      await page.locator("nav.mobile").getByText("Главная").click();
      await phone.fill("0001234567");
      await click("Проверить");
      await text("Много жалоб").waitFor();
      await btn("Поделиться историей").click();
      await shot("editor390");
      await btn("Закрыть").click();
    }
  }
  await page.setViewportSize({ width: 1280, height: 850 });
  await goto("feed");
  await click("Популярные");
  await page.getByLabel("Категория", { exact: true }).selectOption("2");
  assert.ok((await page.locator("main article").count()) > 0);
  assert.equal(await page.locator("main .tag").getByText("Банки").count(), 0);
  await btn("Ещё действия").click();
  await click("Пожаловаться");
  await click("Сохранить жалобу");
  assert.equal((await state()).reports.length, 1);
  await goto("lesson/0");
  await click("Начать тест");
  for (const [, , wrong] of lessons[0][4]) await click(wrong);
  await click("Узнать результат");
  assert.equal((await state()).quiz[0].best, 0);
  for (const [i, lesson] of lessons.entries()) {
    await goto("lesson/" + i);
    await click(i === 0 ? "Пройти ещё раз" : "Начать тест");
    for (const [, correct] of lesson[4]) await click(correct);
    await click("Узнать результат");
    assert.equal((await state()).quiz[i].best, 5);
  }
  for (let i = 0; i < 8; i++) {
    await goto("trainer/" + i);
    const choices = page.locator("main .choice");
    await choices.nth(i % 2 ? 0 : 1).click();
    await choices.nth(i % 2 ? 1 : 0).click();
    await page.getByText("Без ошибок · +30 XP").waitFor();
  }
  assert.ok((await state()).earned.includes("Все сценарии пройдены"));
  assert.ok((await state()).earned.includes("Академия завершена"));
  console.log(
    "Клавиатура, фильтры, жалоба, неудачный тест, все 60 вопросов и 8 ситуаций — успешно",
  );
  const phonePage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: "ru-RU",
  });
  phonePage.setDefaultTimeout(4000);
  phonePage.on("pageerror", (e) => errors.push(String(e)));
  phonePage.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) errors.push(m.text());
  });
  await phonePage.goto(base);
  await phonePage.locator("main .hero").waitFor();
  await phonePage.evaluate(() => document.fonts.ready);
  await phonePage.waitForTimeout(380);
  await phonePage.screenshot({ path: "output/playwright/home390.png" });
  await phonePage.getByTitle("Мне нужна помощь").tap();
  await phonePage.getByText("Я сообщил код из SMS").tap();
  await phonePage.locator("main .check").first().tap();
  assert.ok(await phonePage.locator("main input").first().isChecked());
  await phonePage.getByText("Ещё", { exact: true }).tap();
  await phonePage.locator("dialog").getByText("Тёмная тема").tap();
  await phonePage.locator("dialog").getByText("Тренажёр").tap();
  await phonePage.getByText("Подозрительная операция").tap();
  await phonePage.locator("main .receiver").first().tap();
  await phonePage
    .getByText("Завершить контакт и проверить операции в банке")
    .tap();
  await phonePage.getByText("Без ошибок · +30 XP").waitFor();
  await phonePage.close();
  console.log(
    "Сенсорный экран 390 × 844 — помощь, смена темы, звонок пройдены",
  );
  assert.deepEqual(errors, []);
  console.log("Все проверки завершены. Ошибок и предупреждений в консоли нет.");
} catch (e) {
  console.error(errors);
  await shot("failure");
  throw e;
} finally {
  await browser.close();
}
