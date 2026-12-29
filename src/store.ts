import { create } from "zustand";
import { stories } from "./stories";
export const examples = ["0001234567", "0005550102", "0007778899"];
export const numberAt = (i: number) =>
  examples[i] ?? "000" + String(2456120 + i * 137);
export const format = (s: string) =>
  s
    ? "+7 (" +
      s.slice(0, 3) +
      (s.length > 3 ? ") " + s.slice(3, 6) : "") +
      (s.length > 6 ? "-" + s.slice(6, 8) : "") +
      (s.length > 8 ? "-" + s.slice(8) : "")
    : "";
export function normalize(value: string) {
  const d = value.replace(/\D/g, "");
  return (d.length === 11 && /^[78]/.test(d)) || /^\s*\+7/.test(value)
    ? d.slice(1)
    : d;
}
export const uid = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
export function ago(timestamp: number) {
  const min = Math.floor((Date.now() - timestamp) / 60000);
  return min < 1
    ? "только что"
    : min < 60
      ? min + " мин назад"
      : min < 1440
        ? Math.floor(min / 60) + " ч назад"
        : date(timestamp);
}
export const date = (n: number) =>
  new Date(n).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export type Message = {
  id: string;
  author: number;
  time: number;
  body: string;
};
export type Comment = Message & { parent?: string };
export type Review = Message & {
  rating: number;
  category: number;
  post?: string;
};
export type Post = Message & {
  title: string;
  number: string;
  category: number;
  kind: number;
  anon: boolean;
  day: string;
  comments: Comment[];
  votes: number[];
  reaction: number;
};
export type Quiz = {
  answers: number[];
  best: number;
  last?: number;
  finished: boolean;
  order?: boolean[];
};
export type DB = {
  posts: Post[];
  reviews: Record<string, Review[]>;
  saved: string[];
  name: string;
  avatar: number;
  dark: boolean;
  seen: boolean;
  reports: string[];
  checked: string[];
  quiz: Record<number, Quiz>;
  wins: number[];
  spot: boolean;
  help: string[];
  earned: string[];
  recentLesson?: number;
};
function seed(): DB {
  const now = Date.now();
  const reviews: DB["reviews"] = {};
  const posts = stories.map(([category, title, body, comments, , texts], i) => {
    const time = now - 60000 * ([12, 36, 55][i] ?? (i - 2) * 164);
    const number = numberAt(i);
    reviews[number] = texts.map((body, j) => ({
      body,
      id: number + j,
      author: (i + j) % 16,
      time: time - j * 84200000,
      category,
      rating:
        i >= 25 && i <= 27
          ? 2
          : texts.length === 1 && i !== 13
            ? 1
            : j === 1 && i % 2 === 0 && i !== 0
              ? 1
              : 0,
    }));
    return {
      id: String(i),
      time,
      title,
      body,
      category,
      kind: 3,
      day: "",
      anon: false,
      number: [2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 16, 20, 21, 23].includes(i)
        ? ""
        : number,
      author: i % 16,
      reaction: -1,
      votes: [24 + ((i * 7) % 31), 8 + ((i * 5) % 16), 5 + ((i * 4) % 12)],
      comments: comments.map((body, k) => ({
        id: i + "c" + k,
        body,
        time: time + (k + 1) * 98000,
        author:
          k === 1 && [0, 10, 14, 20].includes(i) ? i % 16 : (i + 5 + k) % 16,
        parent: k === 1 ? i + "c0" : undefined,
      })),
    };
  });
  return {
    posts,
    reviews,
    saved: [],
    name: "Алексей",
    avatar: 16,
    dark: false,
    seen: false,
    reports: [],
    checked: [],
    quiz: {},
    wins: [],
    spot: false,
    help: [],
    earned: [],
  };
}
const key = "antimoshennik:1";
// Старый ключ нужен только для переноса прогресса при первом запуске обновления.
const legacyKey = "bditelno:1";
const storage = {
  read() {
    const current = localStorage.getItem(key);
    const s = current ?? localStorage.getItem(legacyKey);
    if (s) {
      const db = JSON.parse(s);
      if (!Array.isArray(db.posts) || !db.quiz || !db.earned) throw Error();
      if (current === null) {
        localStorage.setItem(key, s);
        localStorage.removeItem(legacyKey);
      }
      return db as DB;
    }
    return seed();
  },
  write(db: DB) {
    localStorage.setItem(key, JSON.stringify(db));
  },
};
export const completed = (db: DB) =>
  Object.values(db.quiz).filter((q) => q.best >= 4).length;
export const xp = (db: DB) =>
  completed(db) * 50 +
  db.wins.length * 30 +
  Number(db.spot) * 20 +
  Number(!!db.checked.length) * 10;
export const levels = [
  "Новичок",
  "Наблюдатель",
  "Детектив",
  "Эксперт",
  "Мастер безопасности",
];
export const milestones = [0, 50, 180, 400, 700];
export const level = (db: DB) =>
  milestones.filter((v) => v <= xp(db)).length - 1;
export const badges = [
  "Первый урок",
  "Первый проверенный номер",
  "Зоркий глаз",
  "Пять уроков без ошибок",
  "Полезный участник",
  "Эксперт по фишингу",
  "Все сценарии пройдены",
  "Академия завершена",
];
export const requirements = [
  "Сдайте один тест",
  "Проверьте номер",
  "Найдите все признаки обмана",
  "Сдайте пять разных тестов на 100%",
  "Поделитесь историей или комментарием",
  "Пройдите урок о фишинге без ошибок",
  "Завершите 8 ситуаций без ошибок",
  "Сдайте все 12 тестов",
];
function reward(d: DB) {
  const tests = completed(d);
  const met = [
    tests > 0,
    d.checked.length,
    d.spot,
    Object.values(d.quiz).filter((q) => q.best === 5).length >= 5,
    d.posts.some(
      (p) => p.author === -1 || p.comments.some((c) => c.author === -1),
    ),
    d.quiz[4]?.best === 5,
    d.wins.length >= 8,
    tests === 12,
  ];
  const fresh = badges.filter((b, i) => met[i] && !d.earned.includes(b));
  d.earned.push(...fresh);
  return fresh.join(", ");
}
let failed = false;
function load() {
  try {
    const db = storage.read();
    storage.write(db);
    return db;
  } catch {
    failed = true;
    return seed();
  }
}
const initial = load();
type State = {
  db: DB;
  failed: boolean;
  toast: string;
  award: string;
  change: (fn: (db: DB) => void, msg?: string) => void;
};
let timer: number;
export const useStore = create<State>((set, get) => ({
  db: initial,
  failed,
  toast: "",
  award: "",
  change(fn, msg) {
    const db = structuredClone(get().db);
    fn(db);
    const award = reward(db);
    if (award) db.seen = false;
    try {
      if (!failed) storage.write(db);
    } catch {
      failed = true;
    }
    set({ db, failed });
    if (msg || award) notify(msg ?? "", award);
  },
}));
export function notify(toast: string, award = "") {
  clearTimeout(timer);
  useStore.setState({ toast, award });
  timer = window.setTimeout(
    () => useStore.setState({ toast: "", award: "" }),
    award ? 4400 : 2700,
  );
}
export const useDB = () => useStore((s) => s.db);
export const change = useStore.getState().change;
export function toggle(a: string[], s: string) {
  const i = a.indexOf(s);
  if (i < 0) a.push(s);
  else a.splice(i, 1);
}
export function reset() {
  const db = seed();
  try {
    storage.write(db);
    failed = false;
  } catch {
    failed = true;
  }
  useStore.setState({ db, failed });
  notify("Демоверсия восстановлена");
}
export const popularity = (p: Post) =>
  p.comments.length +
  p.votes.reduce((a, b) => a + b, 0) +
  Number(p.reaction >= 0);
export const description = (n: string) =>
  stories.find((_, i) => numberAt(i) === n)?.[4];
