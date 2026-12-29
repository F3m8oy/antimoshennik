import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Trophy,
  BookOpen,
  Phone,
  Eye,
  Star,
  HeartHandshake,
  Fish,
  ShieldCheck,
  GraduationCap,
  Settings,
  ChevronRight,
  Lock,
} from "lucide-react";
import {
  useDB,
  change,
  reset,
  badges,
  requirements,
  level,
  levels,
  xp,
  milestones,
  completed,
  format,
} from "./store";
import { lessons } from "./course";
import { schemes } from "./library";
import { PostCard } from "./Social";
import { Avatar, Tabs, Empty, Modal, Save, Progress } from "./ui";
const icons = [
  BookOpen,
  Phone,
  Eye,
  Star,
  HeartHandshake,
  Fish,
  ShieldCheck,
  GraduationCap,
];
export function Badge({ i, locked = false }: { i: number; locked?: boolean }) {
  const Icon = locked ? Lock : (icons[i] ?? Trophy);
  const colors = ["#169766", "#367ac1", "#da8133", "#bb535b"];
  return (
    <svg
      className={"badge " + (locked ? "locked" : "")}
      viewBox="0 0 78 88"
      aria-hidden
    >
      <path
        fill={colors[i % 4]}
        d="M16 48L4 84l16-6 10 10 10-34 10 34 10-10 15 6-14-36Z"
      />
      <path
        fill="#edab39"
        d="M39 0 54 6 69 11 75 28 77 44 66 60 51 71H27L12 60 1 44 3 28 9 11 24 6Z"
      />
      <circle
        cx="39"
        cy="36"
        r="31"
        stroke="#ffe59d"
        strokeWidth="5"
        fill={colors[i % 4]}
      />
      <Icon x="22" y="19" width="34" height="34" color="white" />
    </svg>
  );
}
export function Favorites() {
  const db = useDB();
  return (
    <div className="stack narrow">
      <h1>Избранное</h1>
      {!db.saved.length && (
        <Empty>
          Нажмите на закладку в истории, статье, уроке или на странице номера.
          <Link className="btn pale" to="/library">
            Посмотреть схемы
          </Link>
        </Empty>
      )}
      {db.saved
        .slice()
        .reverse()
        .map((path) => {
          const [, kind, id] = path.split("/"),
            post = db.posts.find((p) => p.id === id);
          if (kind === "post" && post) return <PostCard key={path} p={post} />;
          const [type, title] =
            kind === "scheme"
              ? ["Схема", schemes[+id][0]]
              : kind === "lesson"
                ? ["Урок", lessons[+id][0]]
                : ["Номер", format(id)];
          return (
            <div key={path} className="between card pad">
              <Link className="grow" to={path}>
                <small>{type}</small>
                <h3>{title}</h3>
              </Link>
              <Save id={path} />
            </div>
          );
        })}
    </div>
  );
}
export function Profile() {
  const db = useDB(),
    [tab, set] = useState(0),
    [modal, show] = useState(""),
    [name, input] = useState(db.name),
    [avatar, pick] = useState(db.avatar);
  const lvl = level(db),
    points = xp(db),
    posts = db.posts.filter((p) => p.author === -1),
    comments = db.posts.flatMap((p) =>
      p.comments.filter((c) => c.author === -1).map((c) => ({ ...c, post: p })),
    );
  const close = () => show("");
  return (
    <div className="stack">
      <div className="between">
        <h1>Мой профиль</h1>
        <button
          className="btn pale"
          onClick={() => {
            input(db.name);
            pick(db.avatar);
            show("settings");
          }}
        >
          <Settings />
          Настройки
        </button>
      </div>
      <div className="card pad stack">
        <div className="line">
          <Avatar id={-1} size={72} />
          <div>
            <h2>{db.name}</h2>
            <p>
              {levels[lvl]} · {points} XP
            </p>
          </div>
        </div>
        <Progress
          value={
            lvl === 4
              ? 100
              : (100 * (points - milestones[lvl])) /
                (milestones[lvl + 1] - milestones[lvl])
          }
        />
        <small>
          {lvl === 4
            ? "Высший уровень"
            : milestones[lvl + 1] -
              points +
              " XP до уровня «" +
              levels[lvl + 1] +
              "»"}
        </small>
        <div className="line flex-wrap">
          {levels.map((l, i) => (
            <small key={l} className={i <= lvl ? "green" : ""}>
              {l} · {milestones[i]}
            </small>
          ))}
        </div>
        <p>
          Уроков пройдено {completed(db)} из 12 · Ситуаций без ошибок{" "}
          {db.wins.length} из 8 · Номеров проверено {db.checked.length}
        </p>
        <Link className="green line" to="/favorites">
          Избранное · {db.saved.length}
          <ChevronRight />
        </Link>
      </div>
      <h2>
        Достижения · {db.earned.length} из {badges.length}
      </h2>
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        {badges.map((b, i) => (
          <div className="card tile text-center items-center" key={b}>
            <Badge i={i} locked={!db.earned.includes(b)} />
            <b>{b}</b>
            <small>{requirements[i]}</small>
          </div>
        ))}
      </div>
      <Tabs
        labels={["Мои истории", "Комментарии", "Тесты"]}
        index={tab}
        set={set}
      />
      {tab === 0 ? (
        posts.length ? (
          posts.map((p) => <PostCard p={p} key={p.id} />)
        ) : (
          <Empty>У вас ещё нет историй. Поделитесь своим опытом.</Empty>
        )
      ) : tab === 1 ? (
        comments.length ? (
          comments.map((c) => (
            <Link className="card pad" to={"/post/" + c.post.id} key={c.id}>
              <b>{c.post.title}</b>
              <p>{c.body}</p>
            </Link>
          ))
        ) : (
          <Empty>
            Ваши комментарии появятся здесь
            <Link className="green" to="/feed">
              К обсуждениям
            </Link>
          </Empty>
        )
      ) : (
        <div className="card pad">
          {lessons.map(([title], i) => {
            const q = db.quiz[i];
            return (
              <Link key={i} className="between entry" to={"/lesson/" + i}>
                {title}
                <small>
                  {q?.last !== undefined
                    ? "Последний " +
                      q.last * 20 +
                      "% · Лучший " +
                      q.best * 20 +
                      "%"
                    : q
                      ? "В процессе"
                      : "Не начат"}
                </small>
              </Link>
            );
          })}
        </div>
      )}
      {modal === "settings" && (
        <Modal close={close} title="Настройки профиля">
          <label>
            Псевдоним
            <input
              maxLength={24}
              value={name}
              onChange={(e) => input(e.target.value)}
            />
          </label>
          <b>Выберите аватар</b>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {Array.from({ length: 24 }, (_, i) => (
              <button
                key={i}
                aria-pressed={i === avatar}
                className="avatarPick"
                aria-label={"Аватар " + (i + 1)}
                onClick={() => pick(i)}
              >
                <Avatar id={i} size={50} />
              </button>
            ))}
          </div>
          <button
            className="btn"
            disabled={!name.trim()}
            onClick={() => {
              change((d) => {
                d.name = name.trim();
                d.avatar = avatar;
              }, "Профиль обновлён");
              close();
            }}
          >
            Сохранить
          </button>
          <button className="danger" onClick={() => show("reset")}>
            Сбросить демонстрационные данные
          </button>
        </Modal>
      )}
      {modal === "reset" && (
        <Modal close={close} title="Сбросить данные?">
          <p>
            Все ваши записи, профиль, настройки и прогресс в этом браузере будут
            удалены без возможности восстановления.
          </p>
          <button
            className="btn red"
            onClick={() => {
              reset();
              close();
              set(0);
            }}
          >
            Да, сбросить всё
          </button>
          <button onClick={close}>Отмена</button>
        </Modal>
      )}
    </div>
  );
}
