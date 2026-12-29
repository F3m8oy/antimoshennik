import { build } from "vite";
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
// Зафиксированный список файлов из проекта. Данные посетителя сюда не попадают.
const assets = Object.fromEntries(
  [
    "box.svg",
    "call.svg",
    "logo.svg",
    "cap.svg",
    ...readdirSync("public/avatars")
      .filter((s) => s.endsWith(".svg"))
      .map((f) => "avatars/" + f),
  ].map((f) => [
    f,
    "data:image/svg+xml;base64," +
      readFileSync("public/" + f).toString("base64"),
  ]),
);
const result = await build({
  build: {
    write: false,
    assetsInlineLimit: 100000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const files = (Array.isArray(result) ? result[0] : result).output;
const js = files.find((f) => f.type === "chunk").code;
const css = files.find((f) => f.fileName.endsWith(".css")).source;
const html = readFileSync("index.html", "utf-8")
  .replace("./logo.svg", assets["logo.svg"])
  .replace("./call.svg", assets["call.svg"])
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script type="module" src="\/src\/main.tsx"><\/script>/,
    () =>
      "<script>window.antiAssets=" +
      JSON.stringify(assets) +
      '</script><script type="module">' +
      js.replaceAll("</script", "<\\/script") +
      "</script>",
  );
writeFileSync("АнтиМошенник.html", html);
mkdirSync("docs", { recursive: true });
writeFileSync("docs/index.html", html);
writeFileSync("docs/.nojekyll", "");
const libraries = [
  "react",
  "react-dom",
  "scheduler",
  "react-router",
  "react-router-dom",
  "cookie",
  "set-cookie-parser",
  "zustand",
  "lucide-react",
  "tailwindcss",
  "@fontsource-variable/onest",
  "@dicebear/adventurer",
];
const notices = libraries.map((name) => {
  const file = name.startsWith("react-router") ? "LICENSE.md" : "LICENSE";
  return (
    name +
    "\n\n" +
    readFileSync("node_modules/" + name + "/" + file, "utf8").trim()
  );
});
writeFileSync(
  "docs/THIRD_PARTY_NOTICES.txt",
  notices.join("\n\n====================\n\n") + "\n",
);
