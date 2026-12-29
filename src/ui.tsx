import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  X,
  Inbox,
  Phone,
  UserRound,
  ShieldAlert,
  Search,
} from "lucide-react";
import { names, categories, shortCats } from "./stories";
import { change, useDB, format, normalize, toggle, examples } from "./store";
// В автономной сборке локальные SVG встроены в HTML.
export const asset = (name: string) =>
  (window as Window & { antiAssets?: Record<string, string> }).antiAssets?.[
    name
  ] ?? "./" + name;
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="stack pad">
        <div className="between">
          <h2>{title}</h2>
          <button className="icon" aria-label="Закрыть" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Back({ to = "/" }: { to?: string }) {
  const nav = useNavigate();
  return (
    <button
      className="line muted self-start"
      onClick={() => (history.state?.idx > 0 ? nav(-1) : nav(to))}
    >
      <ArrowLeft size={17} />
      Назад
    </button>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="card pad stack items-center text-center">
      <Inbox className="muted" />
      {children}
    </div>
  );
}
export function Missing() {
  return (
    <Empty>
      Не удалось найти материал
      <Link to="/" className="btn">
        На главную
      </Link>
    </Empty>
  );
}
export function Avatar({
  id,
  anon = false,
  size = 40,
}: {
  id: number;
  anon?: boolean;
  size?: number;
}) {
  const db = useDB();
  const index = id < 0 ? db.avatar : id;
  return anon ? (
    <span className="anonymous">
      <UserRound />
    </span>
  ) : (
    <img
      width={size}
      height={size}
      className="rounded-full shrink-0"
      alt=""
      src={asset("avatars/" + index + ".svg")}
    />
  );
}
export function Author({ id, anon = false }: { id: number; anon?: boolean }) {
  const db = useDB();
  return <b>{anon ? "Анонимно" : id < 0 ? db.name : names[id]}</b>;
}
export function Save({ id }: { id: string }) {
  const active = useDB().saved.includes(id);
  return (
    <button
      aria-pressed={active}
      title={active ? "Убрать из избранного" : "В избранное"}
      className={"icon " + (active ? "green" : "")}
      onClick={() =>
        change(
          (d) => toggle(d.saved, id),
          active ? "Удалено из избранного" : "Добавлено в избранное",
        )
      }
    >
      <Bookmark fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function Category({ index }: { index: number }) {
  return (
    <Link
      to={"/feed?cat=" + index}
      className={"tag cat" + index}
      title={categories[index]}
    >
      {shortCats[index]}
    </Link>
  );
}
export function CategoryField({
  value,
  set,
  all = false,
}: {
  value: number;
  set: (n: number) => void;
  all?: boolean;
}) {
  return (
    <select
      aria-label="Категория"
      value={value}
      onChange={(e) => set(+e.target.value)}
    >
      <option value="-1" disabled={!all}>
        {all ? "Все категории" : "Выберите категорию"}
      </option>
      {categories.map((s, i) => (
        <option value={i} key={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
export const warning =
  "Не указывайте пароли, банковские реквизиты, коды подтверждения, паспортные данные и чужую личную информацию.";
export function PhoneInput({
  value,
  set,
  id,
}: {
  value: string;
  set: (s: string) => void;
  id?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="phoneField">
      <Phone size={20} />
      <input
        id={id}
        ref={ref}
        aria-label="Номер телефона"
        inputMode="tel"
        placeholder="+7 (999) 999-99-99"
        value={value}
        onChange={(e) => {
          const raw = e.target.value;
          const d = normalize(raw);
          if (
            !raw ||
            raw === "+7 (" ||
            raw === "+7 " ||
            (raw === "+" && value)
          ) {
            set("");
            return;
          }
          if (
            /[^+\d\s()\-]/.test(raw) ||
            d.length > 10 ||
            (raw.includes("+") && !/^\+7[^+]*$/.test(raw))
          ) {
            set(raw);
            return;
          }
          const cursor = e.target.selectionStart ?? raw.length;
          const count = normalize(raw.slice(0, cursor)).length;
          let s = format(d);
          if (/^(?:[78]|\+7)$/.test(raw)) s = "+7 (";
          set(s);
          if (cursor < raw.length)
            requestAnimationFrame(() => {
              const p = format(d.slice(0, count)).length;
              ref.current?.setSelectionRange(p, p);
            });
        }}
        onPaste={(e) => {
          const s = e.clipboardData.getData("text").trim();
          if (/^[78]\d{10}$/.test(s.replace(/[\s()-]/g, "")) || valid(s)) {
            e.preventDefault();
            set(format(normalize(s)));
          }
        }}
      />
    </div>
  );
}
export const valid = (s: string) =>
  /^((\+7|7|8)[\s()-]*)?[\d\s()-]+$/.test(s) &&
  normalize(s).length === 10 &&
  (!s.startsWith("+") || s.startsWith("+7"));
export function Checker() {
  const [s, set] = useState(""),
    [err, error] = useState(false);
  const nav = useNavigate();
  return (
    <section className="hero" data-enter>
      <img src={asset("call.svg")} alt="" className="heroArt" />
      <div className="heroContent">
        <h1>
          <label htmlFor="phoneSearch" className="phoneTitle">
            Кто вам звонил?
          </label>
        </h1>
        <p>Проверьте номер и узнайте, что о нём рассказывают другие</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid(s)) return error(true);
            nav("/number/" + normalize(s));
          }}
        >
          <PhoneInput
            id="phoneSearch"
            value={s}
            set={(v) => {
              error(false);
              set(v);
            }}
          />
          <button className="btn">
            <Search size={19} />
            Проверить
          </button>
        </form>
        {err && (
          <div role="alert" className="error">
            Введите 10 цифр после +7, например {format(examples[0])}
          </div>
        )}
        <div className="samples">
          Примеры
          {examples.map((n) => (
            <Link key={n} to={"/number/" + n}>
              {format(n)}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Spoof() {
  return (
    <div className="note line items-start">
      <ShieldAlert className="shrink-0" />
      Номер на экране можно подменить. Отзывы описывают звонки и не доказывают
      вину владельца номера. Свяжитесь с организацией по официальным контактам.
    </div>
  );
}
export function Progress({ value }: { value: number }) {
  return (
    <div
      className="track"
      role="progressbar"
      aria-label="Прогресс"
      aria-valuenow={Math.round(value)}
    >
      <i style={{ width: value + "%" }} />
    </div>
  );
}
export function Tabs({
  labels,
  index,
  set,
}: {
  labels: string[];
  index: number;
  set: (n: number) => void;
}) {
  return (
    <div className="tabs">
      {labels.map((t, i) => (
        <button key={i} aria-pressed={index === i} onClick={() => set(i)}>
          {t}
        </button>
      ))}
    </div>
  );
}
