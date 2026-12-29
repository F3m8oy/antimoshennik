import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowUpRight,
  Clock3,
  Flame,
  SlidersHorizontal,
  Ellipsis,
  ThumbsUp,
  Users,
  Heart,
  MessageCircle,
  Forward,
  Phone,
  Flag,
  Trash2,
  Pencil,
  Send,
  Copy,
} from "lucide-react";
import {
  useDB,
  ago,
  format,
  normalize,
  change,
  notify,
  uid,
  popularity,
  type DB,
  type Post,
  type Comment,
} from "./store";
import { types, categories } from "./stories";
import {
  Avatar,
  Author,
  Back,
  Category,
  CategoryField,
  Empty,
  Missing,
  Modal,
  PhoneInput,
  Save,
  warning,
  valid,
} from "./ui";
const reactions = ["Полезно", "Сталкивался", "Спасибо"];
function removeReview(d: DB, p: Post) {
  const list = d.reviews[p.number];
  if (!list) return;
  d.reviews[p.number] = list.filter((r) => r.post !== p.id);
  if (!d.reviews[p.number].length) delete d.reviews[p.number];
}
export function Editor({
  close,
  original,
}: {
  close: () => void;
  original?: Post;
}) {
  const nav = useNavigate();
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  const [p, set] = useState<Post>(() =>
    original
      ? { ...original, number: format(original.number) }
      : {
          id: uid(),
          title: "",
          body: "",
          day: today,
          number: "",
          category: -1,
          anon: false,
          kind: -1,
          comments: [],
          reaction: -1,
          votes: [0, 0, 0],
          time: Date.now(),
          author: -1,
        },
  );
  const update = (patch: Partial<Post>) => set({ ...p, ...patch });
  const [error, err] = useState(""),
    [preview, show] = useState(false);
  function next() {
    if (p.kind < 0) return err("Выберите тип публикации.");
    if (p.title.trim().length < 4 || p.body.trim().length < 10)
      return err("Введите заголовок от 4 символов и описание от 10 символов.");
    if (p.category < 0) return err("Укажите категорию.");
    if ((p.kind === 0 || p.number) && !valid(p.number))
      return err("Проверьте номер. После +7 должно быть 10 цифр.");
    if (!p.day || p.day > today || p.day < "1900-01-01")
      return err("Укажите дату происшествия не позже сегодняшнего дня.");
    err("");
    show(true);
  }
  function publish() {
    const item = {
      ...p,
      title: p.title.trim(),
      body: p.body.trim(),
      number: normalize(p.number),
      time: original?.time ?? Date.now(),
    };
    change(
      (d) => {
        if (original) {
          removeReview(d, original);
          d.posts[d.posts.findIndex((x) => x.id === p.id)] = item;
        } else d.posts.unshift(item);
        if (item.kind === 0)
          (d.reviews[item.number] ??= []).unshift({
            author: -1,
            category: item.category,
            rating: 0,
            id: uid(),
            time: Date.now(),
            body: item.body,
            post: item.id,
          });
      },
      original ? "История обновлена" : "История опубликована в демоверсии",
    );
    close();
    if (!original) {
      nav("/feed");
      window.scrollTo(0, 0);
    }
  }
  return (
    <Modal
      title={
        preview
          ? "Предпросмотр"
          : original
            ? "Изменить историю"
            : "Поделиться историей"
      }
      close={close}
    >
      {preview ? (
        <>
          <div className="card stack pad">
            <div className="line">
              <Avatar id={-1} anon={p.anon} />
              <Author id={-1} anon={p.anon} />
            </div>
            <small>
              {types[p.kind]} · {categories[p.category]}
            </small>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
            <small>
              {p.number && p.number + " · "}
              {p.day.split("-").reverse().join(".")}
            </small>
          </div>
          <div className="between">
            <button className="btn pale" onClick={() => show(false)}>
              Изменить
            </button>
            <button className="btn" onClick={publish}>
              {original ? "Сохранить" : "Опубликовать"}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            {types.map((s, i) => (
              <button
                key={i}
                className="choice"
                aria-pressed={p.kind === i}
                onClick={() => update({ kind: i })}
              >
                {s}
              </button>
            ))}
          </div>
          <small className="note">
            {warning} История останется в этом браузере.
          </small>
          <label>
            Заголовок
            <input
              maxLength={120}
              value={p.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </label>
          <label>
            Номер {p.kind === 0 ? "телефона" : "(необязательно)"}
            <PhoneInput value={p.number} set={(number) => update({ number })} />
          </label>
          <label>
            Категория
            <CategoryField
              value={p.category}
              set={(category) => update({ category })}
            />
          </label>
          <label>
            Подробное описание
            <textarea
              maxLength={4000}
              value={p.body}
              onChange={(e) => update({ body: e.target.value })}
            />
            <small>{p.body.length} / 4000</small>
          </label>
          <label>
            Дата происшествия
            <input
              type="date"
              lang="ru"
              max={today}
              value={p.day}
              onChange={(e) => update({ day: e.target.value })}
            />
          </label>
          <label className="line">
            <input
              type="checkbox"
              checked={p.anon}
              onChange={(e) => update({ anon: e.target.checked })}
            />
            Опубликовать анонимно
          </label>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="btn" onClick={next}>
            Предпросмотр
          </button>
        </>
      )}
    </Modal>
  );
}
export function PostCard({ p, full = false }: { p: Post; full?: boolean }) {
  const [modal, open] = useState("");
  const db = useDB(),
    nav = useNavigate(),
    path = "/post/" + p.id;
  const close = () => open("");
  return (
    <>
      <article
        className={"post card " + (full ? "" : "clickable")}
        onClick={(e) => {
          if (
            !full &&
            !(e.target as HTMLElement).closest("a,button") &&
            !window.getSelection()?.toString()
          )
            nav(path);
        }}
      >
        <div className="between">
          <div className="line">
            <Avatar id={p.author} anon={p.anon} />
            <div>
              <Author id={p.author} anon={p.anon} />
              <small>{ago(p.time)}</small>
            </div>
          </div>
          <div className="line">
            <Category index={p.category} />
            <button
              className="icon"
              title="Ещё действия"
              onClick={() => open("menu")}
            >
              <Ellipsis />
            </button>
          </div>
        </div>
        <h3>
          <Link to={path}>{p.title}</Link>
        </h3>
        <p>
          {full || p.body.length < 275
            ? p.body
            : p.body.slice(0, 270).trimEnd() + "…"}
        </p>
        {p.number && (
          <Link className="phoneLink line" to={"/number/" + p.number}>
            <Phone size={15} />
            {format(p.number)}
            <ArrowUpRight size={14} />
          </Link>
        )}
        {full && (
          <small className="mt-4">
            {types[p.kind]}{" "}
            {p.day && "· Случай " + p.day.split("-").reverse().join(".")}
          </small>
        )}
        <div className="actions">
          {[ThumbsUp, Users, Heart].map((Icon, i) => (
            <button
              title={reactions[i]}
              aria-label={reactions[i]}
              key={i}
              className="line"
              aria-pressed={p.reaction === i}
              onClick={() =>
                change(
                  (d) => {
                    d.posts.find((x) => x.id === p.id)!.reaction =
                      p.reaction === i ? -1 : i;
                  },
                  p.reaction === i ? "Реакция снята" : reactions[i],
                )
              }
            >
              <Icon />
              {p.votes[i] + Number(p.reaction === i)}
            </button>
          ))}
          <button
            title="Комментарии"
            className="line"
            onClick={() =>
              full
                ? document
                    .querySelector<HTMLTextAreaElement>("#comment")
                    ?.focus()
                : nav(path)
            }
          >
            <MessageCircle />
            {p.comments.length}
          </button>
          <button
            className="icon ml-auto"
            title="Поделиться"
            onClick={() => open("share")}
          >
            <Forward />
          </button>
          <Save id={path} />
        </div>
      </article>
      {modal === "edit" && <Editor original={p} close={close} />}
      {modal === "share" && (
        <Modal title="Поделиться историей" close={close}>
          <p>
            Скопируйте текст. Ссылка на локальную запись на другом устройстве не
            откроется.
          </p>
          <textarea readOnly value={p.title + "\n" + p.body} />
          <button
            className="btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(p.title + "\n" + p.body);
                close();
                notify("Текст скопирован");
              } catch {
                notify("Выделите текст и скопируйте вручную");
              }
            }}
          >
            <Copy />
            Скопировать
          </button>
        </Modal>
      )}
      {modal === "menu" && (
        <Modal title="Действия с историей" close={close}>
          {p.author === -1 ? (
            <>
              <button className="choice line" onClick={() => open("edit")}>
                <Pencil />
                Редактировать
              </button>
              <button
                className="choice line danger"
                onClick={() => open("delete")}
              >
                <Trash2 />
                Удалить
              </button>
            </>
          ) : db.reports.includes(p.id) ? (
            <p>Жалоба сохранена локально</p>
          ) : (
            <button className="choice line" onClick={() => open("report")}>
              <Flag />
              Пожаловаться
            </button>
          )}
        </Modal>
      )}
      {modal === "report" && (
        <Modal title="Пожаловаться на публикацию?" close={close}>
          <p>
            В демоверсии жалоба останется на устройстве. Модераторам она не
            отправится.
          </p>
          <button
            className="btn"
            onClick={() => {
              change((d) => d.reports.push(p.id), "Жалоба сохранена локально");
              close();
            }}
          >
            Сохранить жалобу
          </button>
        </Modal>
      )}
      {modal === "delete" && (
        <Modal title="Удалить историю?" close={close}>
          <p>Ответы и связанный с жалобой отзыв тоже будут удалены.</p>
          <button
            className="btn red"
            onClick={() => {
              change((d) => {
                removeReview(d, p);
                d.posts = d.posts.filter((x) => x.id !== p.id);
                d.saved = d.saved.filter((x) => x !== path);
              }, "История удалена");
              close();
              if (full) nav("/feed", { replace: true });
            }}
          >
            Подтвердить удаление
          </button>
        </Modal>
      )}
    </>
  );
}
export function matches(p: Post, q: string) {
  return (
    [p.title, p.body, categories[p.category], format(p.number)]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase().trim()) ||
    (!!normalize(q) && p.number.includes(normalize(q)))
  );
}
export function Feed({ home = false }: { home?: boolean }) {
  const db = useDB(),
    [params, update] = useSearchParams();
  const cat = Number(params.get("cat") ?? -1),
    q = params.get("q") ?? "",
    popular = params.has("popular");
  const [filter, show] = useState(false);
  const set = (key: string, value: string) => {
    const copy = new URLSearchParams(params);
    if (value) copy.set(key, value);
    else copy.delete(key);
    update(copy, { replace: true });
  };
  const posts = db.posts.filter(
    (p) => (cat < 0 || cat === p.category) && matches(p, q),
  );
  if (popular) posts.sort((a, b) => popularity(b) - popularity(a));
  return (
    <div className="feed stack">
      <div className="between feedTitle">
        <h2>Обсуждения</h2>
        <div className="line">
          <div className="tabs">
            <button aria-pressed={!popular} onClick={() => set("popular", "")}>
              <Clock3 />
              Свежие
            </button>
            <button aria-pressed={popular} onClick={() => set("popular", "1")}>
              <Flame />
              Популярные
            </button>
          </div>
          <button
            className="filter icon"
            aria-pressed={filter || cat >= 0}
            title="Фильтры"
            onClick={() => show(!filter)}
          >
            <SlidersHorizontal />
          </button>
        </div>
      </div>
      {(!home || filter || cat >= 0 || q) && (
        <div className="line flex-wrap">
          <input
            className="grow basis-48"
            placeholder="Поиск по историям"
            aria-label="Поиск по историям"
            value={q}
            onChange={(e) => set("q", e.target.value)}
          />
          <div className="grow basis-48 min-w-0">
            <CategoryField
              all
              value={cat}
              set={(i) => set("cat", i < 0 ? "" : String(i))}
            />
          </div>
          {(cat >= 0 || q) && (
            <button className="green" onClick={() => update({})}>
              Сбросить
            </button>
          )}
        </div>
      )}
      {posts.slice(0, home ? 6 : undefined).map((p) => (
        <PostCard p={p} key={p.id} />
      ))}
      {home && posts.length > 6 && (
        <Link className="btn pale morePosts" to={"/feed?" + params}>
          Все обсуждения · {posts.length}
        </Link>
      )}
      {!posts.length && (
        <Empty>
          Историй не найдено. Попробуйте другую категорию или запрос.
        </Empty>
      )}
    </div>
  );
}
export function Thread() {
  const { id } = useParams(),
    db = useDB(),
    p = db.posts.find((p) => p.id === id);
  const [parent, reply] = useState<Comment>(),
    [body, set] = useState("");
  if (!p) return <Missing />;
  function branch(pid?: string, depth = 0): React.ReactNode {
    return p!.comments
      .filter((c) => c.parent === pid)
      .map((c) => (
        <div
          key={c.id}
          className={"entry " + (depth && depth < 4 ? "child" : "")}
        >
          <div className="line">
            <Avatar id={c.author} size={32} anon={p!.anon && c.author === -1} />
            <Author id={c.author} anon={p!.anon && c.author === -1} />
            <small>{ago(c.time)}</small>
          </div>
          <p className="my-2">{c.body}</p>
          <button
            className="green text-sm"
            onClick={() => {
              reply(c);
              document.querySelector<HTMLTextAreaElement>("#comment")?.focus();
            }}
          >
            Ответить
          </button>
          {branch(c.id, depth + 1)}
        </div>
      ));
  }
  return (
    <div className="stack narrow">
      <Back to="/feed" />
      <PostCard p={p} full />
      <section className="card pad stack">
        <h2>Комментарии · {p.comments.length}</h2>
        {parent && (
          <div className="between">
            <span>
              Ответ для{" "}
              <Author
                id={parent.author}
                anon={p.anon && parent.author === -1}
              />
            </span>
            <button onClick={() => reply(undefined)}>Отмена</button>
          </div>
        )}
        <textarea
          id="comment"
          aria-label="Комментарий"
          placeholder="Напишите комментарий"
          maxLength={1500}
          value={body}
          onChange={(e) => set(e.target.value)}
        />
        <small>{warning}</small>
        <button
          disabled={!body.trim()}
          className="btn self-end"
          onClick={() => {
            change(
              (d) =>
                d.posts
                  .find((x) => x.id === id)!
                  .comments.push({
                    author: -1,
                    id: uid(),
                    body: body.trim(),
                    time: Date.now(),
                    parent: parent?.id,
                  }),
              parent ? "Ответ добавлен" : "Комментарий добавлен",
            );
            set("");
            reply(undefined);
          }}
        >
          <Send />
          Отправить
        </button>
        <div>
          {branch()}
          {!p.comments.length && <small>Начните обсуждение этой истории</small>}
        </div>
      </section>
    </div>
  );
}
