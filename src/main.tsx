import { createRoot } from "react-dom/client";
import { useEffect, useLayoutEffect, useState, lazy, Suspense } from "react";
import {
  HashRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import {
  House,
  Phone,
  MessagesSquare,
  BookOpen,
  GraduationCap,
  Gamepad2,
  Bookmark,
  UserRound,
  LifeBuoy,
  Moon,
  Sun,
  ChevronRight,
  Search,
  Bell,
  Plus,
  Menu,
  Info,
  ArrowRight,
  Lightbulb,
  ShieldCheck,
  Flame,
} from "lucide-react";
import "@fontsource-variable/onest";
import "./style.css";
import "./details.css";
import { shortCats } from "./stories";
import {
  useStore,
  useDB,
  change,
  level,
  levels,
  xp,
  normalize,
  format,
  badges,
  notify,
} from "./store";
import { asset, Checker, Modal, Avatar, Empty, Missing, valid } from "./ui";
import { Numbers, Result } from "./Numbers";
import { Feed, Editor, Thread, matches } from "./Social";
import { schemes } from "./library";
import { lessons } from "./course";
import { CourseProgress, Lesson, Academy, Art } from "./Academy";
import { About, Help, Library, Article } from "./Info";
import { Favorites, Profile, Badge } from "./Profile";
const Trainer = lazy(() =>
  import("./Trainer").then((m) => ({ default: m.Trainer })),
);
const Scene = lazy(() =>
  import("./Trainer").then((m) => ({ default: m.Scene })),
);
const navItems = [
  ["/", "Главная", House],
  ["/numbers", "Проверить номер", Phone],
  ["/feed", "Обсуждения", MessagesSquare],
  ["/library", "База схем", BookOpen],
  ["/academy", "Академия", GraduationCap],
  ["/trainer", "Тренажёр", Gamepad2],
  ["/favorites", "Избранное", Bookmark],
  ["/profile", "Мой профиль", UserRound],
] as const;
function Brand() {
  return (
    <Link
      className="brand line"
      to="/"
      title="АнтиМошенник · Учебная демоверсия"
    >
      <img src={asset("logo.svg")} width="36" alt="" />
      АнтиМошенник
    </Link>
  );
}
function MenuItems() {
  const db = useDB(),
    path = useLocation().pathname;
  return (
    <>
      <nav className="links">
        {navItems.map(([to, label, Icon], i) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              "line " +
              (isActive ||
              [null, "number", "post", "scheme", "lesson"][i] ===
                path.split("/")[1]
                ? "active"
                : "")
            }
          >
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
      <Link to="/help" className="assist line">
        <LifeBuoy />
        Мне нужна помощь
      </Link>
      <div className="bottom">
        <button
          className="theme line"
          onClick={() =>
            change((d) => {
              d.dark = !d.dark;
            })
          }
        >
          {db.dark ? <Sun /> : <Moon />}Тёмная тема
          <span
            role="switch"
            aria-label="Тёмная тема"
            aria-checked={db.dark}
            className="switch"
          />
        </button>
        <Link to="/profile" className="mini line">
          <Avatar id={-1} size={42} />
          <span>
            <b>{db.name}</b>
            <small>
              {levels[level(db)]} · {xp(db)} XP
            </small>
          </span>
          <ChevronRight size={17} className="ml-auto" />
        </Link>
        <Link
          to="/about"
          title="О проекте · Данные хранятся в этом браузере"
          className="demo line"
        >
          <Info size={15} />
          Учебная демоверсия
        </Link>
      </div>
    </>
  );
}
function SearchBox({ close }: { close: () => void }) {
  const db = useDB(),
    nav = useNavigate(),
    [q, input] = useState("");
  const s = q.trim().toLowerCase();
  const items: [string, string, string][] = [];
  const digits = normalize(q);
  if (s) {
    if (valid(s))
      items.push(["/number/" + digits, format(digits), "Проверить номер"]);
    else if (digits)
      Object.keys(db.reviews)
        .filter((n) => n.includes(digits))
        .forEach((n) => items.push(["/number/" + n, format(n), "Номер"]));
    navItems.forEach(([path, t]) => {
      if (t.toLowerCase().includes(s)) items.push([path, t, "Раздел"]);
    });
    schemes.forEach(([t, , , , ...texts], i) => {
      if ((t + " " + texts.join(" ")).toLowerCase().includes(s))
        items.push(["/scheme/" + i, t, "Схема"]);
    });
    lessons.forEach(([t, text], i) => {
      if ((t + text).toLowerCase().includes(s))
        items.push(["/lesson/" + i, t, "Урок"]);
    });
    db.posts
      .filter((p) => matches(p, s))
      .forEach((p) => items.push(["/post/" + p.id, p.title, "История"]));
  }
  return (
    <Modal title="Поиск по сайту" close={close}>
      <input
        autoFocus
        aria-label="Поиск"
        placeholder="Номер, история, схема или урок"
        value={q}
        onChange={(e) => input(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && items.length) {
            close();
            nav(items[0][0]);
          }
        }}
      />
      {!s ? (
        <>
          <small>Быстрый доступ</small>
          <Link className="green" onClick={close} to="/help">
            Мне нужна помощь
          </Link>
          <Link className="green" onClick={close} to="/about">
            О проекте
          </Link>
        </>
      ) : items.length ? (
        items.map(([path, t, kind]) => (
          <Link className="between entry" key={path} to={path} onClick={close}>
            {t}
            <small>{kind}</small>
          </Link>
        ))
      ) : (
        <Empty>Ничего не найдено. Проверьте запрос.</Empty>
      )}
    </Modal>
  );
}
function Side() {
  const db = useDB();
  const popular = shortCats
    .map((name, i) => ({
      name,
      i,
      count: db.posts.filter((p) => p.category === i).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const day = Math.floor(
    (Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000,
  );
  const index =
    (day +
      2 -
      Math.floor(Date.UTC(2026, 11, 29) / 86400000) +
      schemes.length * 10000) %
    schemes.length;
  const [title, art] = schemes[index];
  return (
    <aside className="widgets stack">
      <CourseProgress />
      <Link to={"/scheme/" + index} className="sidebox card daily">
        <div className="line">
          <Flame size={19} />
          Схема дня
        </div>
        <h3>{title}</h3>
        <span className="line">
          Подробнее <ArrowRight size={17} />
        </span>
        {index === 2 ? (
          <img alt="" src={asset("box.svg")} />
        ) : (
          <Art index={art} />
        )}
      </Link>
      <section className="sidebox card">
        <h3>Популярные категории</h3>
        {popular.map(({ name, i, count }) => (
          <Link className="between topic" key={i} to={"/feed?cat=" + i}>
            <span className="line">
              <i className={"dot cat" + i} />
              {name}
            </span>
            <small>{count}</small>
          </Link>
        ))}
      </section>
      <section className="sidebox card stack">
        <h3 className="line">
          <Lightbulb className="orange" />
          Совет по безопасности
        </h3>
        <p>
          Если вас торопят, завершите разговор. Позвоните в банк сами по номеру
          с карты.
        </p>
        <Link className="green line" to="/help">
          <LifeBuoy />
          Мне нужна помощь
        </Link>
      </section>
      <Link className="muted text-sm" to="/about">
        О проекте · Данные хранятся в этом браузере
      </Link>
    </aside>
  );
}
function Home() {
  return (
    <>
      <Checker />
      <div className="columns">
        <Feed home />
        <Side />
      </div>
    </>
  );
}
function App() {
  const { db, toast, award, failed } = useStore(),
    [modal, open] = useState(""),
    loc = useLocation(),
    action = useNavigationType();
  const close = () => open("");
  useEffect(() => {
    const date = setInterval(
      () => useStore.setState((s) => ({ db: { ...s.db } })),
      60000,
    );
    return () => clearInterval(date);
  }, []);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", db.dark);
  }, [db.dark]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
        e.preventDefault();
        open("search");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useLayoutEffect(() => {
    close();
    if (action !== "POP") window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <>
      <a
        href="#main"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        К содержанию
      </a>
      <aside className="rail">
        <Brand />
        <MenuItems />
      </aside>
      <div className="workspace">
        <header>
          <div className="bar">
            <Brand />
            <button
              className="search line"
              aria-label="Поиск по сайту"
              onClick={() => open("search")}
            >
              <Search />
              <span>Поиск по сайту</span>
              <kbd>Ctrl K</kbd>
            </button>
            <Link
              to="/help"
              className="quickHelp icon"
              title="Мне нужна помощь"
            >
              <LifeBuoy />
            </Link>
            <button
              className="bell icon"
              title="Уведомления"
              onClick={() => {
                open("bell");
                change((d) => {
                  d.seen = true;
                });
              }}
            >
              <Bell />
              {!db.seen && <i />}
            </button>
            <button
              className="btn share"
              aria-label="Поделиться историей"
              onClick={() => open("editor")}
            >
              <Plus />
              <span>Поделиться историей</span>
            </button>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          {failed && (
            <p role="alert" className="note mb-4">
              Хранилище недоступно или повреждено. Изменения могут исчезнуть при
              обновлении. Проверьте настройки браузера и свободное место.
            </p>
          )}
          <Suspense fallback={<p>Загрузка…</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/numbers" element={<Numbers />} />
              <Route
                path="/number/:n"
                element={<Result key={loc.pathname} />}
              />
              <Route path="/feed" element={<Feed />} />
              <Route path="/post/:id" element={<Thread key={loc.pathname} />} />
              <Route path="/library" element={<Library />} />
              <Route path="/scheme/:id" element={<Article />} />
              <Route path="/academy" element={<Academy />} />
              <Route path="/lesson/:id" element={<Lesson />} />
              <Route path="/trainer" element={<Trainer />} />
              <Route
                path="/trainer/:id"
                element={<Scene key={loc.pathname} />}
              />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/about" element={<About />} />
              <Route path="/help" element={<Help />} />
              <Route path="*" element={<Missing />} />
            </Routes>
          </Suspense>
        </main>
      </div>
      <nav className="mobile">
        {navItems
          .filter((_, i) => [0, 1, 2, 4].includes(i))
          .map(([to, t, Icon], i) => (
            <NavLink key={to} to={to}>
              <Icon />
              {i === 1 ? "Номер" : t}
            </NavLink>
          ))}
        <button aria-expanded={modal === "menu"} onClick={() => open("menu")}>
          <Menu />
          Ещё
        </button>
      </nav>
      {modal === "menu" && (
        <Modal close={close} title="Меню">
          <div
            className="stack mobileMenu"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) close();
            }}
          >
            <MenuItems />
          </div>
        </Modal>
      )}
      {modal === "editor" && <Editor close={close} />}
      {modal === "search" && <SearchBox close={close} />}
      {modal === "bell" && (
        <Modal close={close} title="Уведомления">
          {db.earned
            .slice()
            .reverse()
            .map((b) => (
              <Link className="line" key={b} to="/profile" onClick={close}>
                <Badge i={badges.indexOf(b)} />
                <b>Награда «{b}»</b>
              </Link>
            ))}
          <Link to="/about" onClick={close} className="entry line">
            <Info className="shrink-0" />
            Учебная демоверсия. Все изменения сохраняются только в вашем
            браузере.
          </Link>
        </Modal>
      )}
      {(toast || award) && (
        <div className="toast line" role="status" onClick={() => notify("")}>
          {award ? (
            <Badge i={badges.indexOf(award.split(", ")[0])} />
          ) : (
            <ShieldCheck />
          )}
          <div>
            {award && <b className="block">Награда «{award}»</b>}
            {toast}
          </div>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
