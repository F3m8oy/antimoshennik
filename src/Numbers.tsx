import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, ShieldQuestion } from "lucide-react";
import {
  useDB,
  change,
  uid,
  format,
  description,
  date,
  type Review,
} from "./store";
import { categories } from "./stories";
import {
  Checker,
  Save,
  Back,
  Modal,
  CategoryField,
  Spoof,
  Avatar,
  Author,
  Missing,
  warning,
} from "./ui";
const ratings = ["Подозрительно", "Нейтрально", "Положительно"];
function stats(list: Review[]) {
  const values = ratings.map(
    (_, i) => list.filter((r) => r.rating === i).length,
  );
  return {
    values,
    status:
      values[0] >= 3
        ? "Много жалоб"
        : values[0]
          ? "Есть подозрительные отзывы"
          : values[2]
            ? "Есть положительные отзывы"
            : "Недостаточно данных",
    tone:
      values[0] >= 3
        ? "danger"
        : values[0]
          ? "orange"
          : values[2]
            ? "green"
            : "muted",
  };
}
export function NumberLink({ n }: { n: string }) {
  const list = useDB().reviews[n] ?? [],
    { status, tone } = stats(list);
  return (
    <Link className="between entry" to={"/number/" + n}>
      <span>
        <b>{format(n)}</b>
        <small className={tone}>
          {status} · Отзывов {list.length}
        </small>
      </span>
      <ChevronRight />
    </Link>
  );
}
export function Numbers() {
  const db = useDB();
  return (
    <div className="stack">
      <Checker />
      <Spoof />
      <section className="card pad stack">
        <h2>Номера с отзывами</h2>
        <p className="muted">
          Учебные примеры используют код +7 (000). Чтобы добавить номер,
          проверьте его и оставьте отзыв.
        </p>
        <div className="grid gap-x-8 md:grid-cols-2">
          {Object.keys(db.reviews)
            .sort((a, b) => db.reviews[b][0].time - db.reviews[a][0].time)
            .map((n) => (
              <NumberLink key={n} n={n} />
            ))}
        </div>
      </section>
    </div>
  );
}
export function Result() {
  const { n = "" } = useParams();
  const db = useDB(),
    list = db.reviews[n] ?? [];
  const [open, show] = useState(false),
    [rating, set] = useState(-1),
    [cat, category] = useState(-1),
    [body, input] = useState(""),
    [error, err] = useState("");
  const isValid = /^\d{10}$/.test(n);
  useEffect(() => {
    if (isValid && !db.checked.includes(n))
      change(
        (d) => {
          d.checked.unshift(n);
        },
        !db.checked.length ? "Первая проверка · +10 XP" : "",
      );
  }, [n]);
  if (!isValid) return <Missing />;
  const { values, status, tone } = stats(list);
  return (
    <div className="narrow stack">
      <Back to="/numbers" />
      <section className="stack card pad">
        <div className="between">
          <h1>{format(n)}</h1>
          <Save id={"/number/" + n} />
        </div>
        <h3 className={"line " + tone}>
          <ShieldQuestion />
          {status}
        </h3>
        {list.length ? (
          <>
            <b>{categories[list[0].category]}</b>
            <p>{description(n) ?? list[0].body}</p>
            <small>Последний отзыв · {date(list[0].time)}</small>
            <div className="between">
              <b>
                Жалоб {values[0]} из {list.length}
              </b>
              <small>Оценки пользователей</small>
            </div>
            <div className="flex h-3 overflow-hidden rounded-xl">
              {values.map((v, i) => (
                <div
                  key={i}
                  style={{
                    width: (v / list.length) * 100 + "%",
                    background: ["#dc4545", "#acb4c0", "#16865b"][i],
                  }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              {ratings.map((r, i) => (
                <small key={i}>
                  <i
                    className="dot"
                    style={{ background: ["#dc4545", "#acb4c0", "#16865b"][i] }}
                  />
                  {r} · {values[i]}
                </small>
              ))}
            </div>
          </>
        ) : (
          <p>
            По этому номеру пока нет отзывов. Отсутствие жалоб не гарантирует
            безопасность.
          </p>
        )}
        <button className="btn self-start" onClick={() => show(true)}>
          {list.length ? "Оставить отзыв" : "Оставить первый отзыв"}
        </button>
      </section>
      <Spoof />
      {db.posts.some((p) => p.number === n) && (
        <div className="card pad stack">
          <h3>Истории о номере</h3>
          {db.posts
            .filter((p) => p.number === n)
            .map((p) => (
              <Link className="green" key={p.id} to={"/post/" + p.id}>
                {p.title}
              </Link>
            ))}
        </div>
      )}
      {!!list.length && (
        <div className="card pad">
          <h2>Отзывы · {list.length}</h2>
          {list.map((r) => (
            <div className="entry stack" key={r.id}>
              <div className="line">
                <Avatar
                  id={r.author}
                  anon={db.posts.find((p) => p.id === r.post)?.anon}
                />
                <div>
                  <Author
                    id={r.author}
                    anon={db.posts.find((p) => p.id === r.post)?.anon}
                  />
                  <small>
                    {date(r.time)} · {ratings[r.rating]}
                  </small>
                </div>
              </div>
              <p>{r.body}</p>
            </div>
          ))}
        </div>
      )}
      {open && (
        <Modal close={() => show(false)} title="Отзыв о номере">
          <b>{format(n)}</b>
          <p className="note">{warning}</p>
          <CategoryField value={cat} set={category} />
          <select
            aria-label="Оценка"
            value={rating}
            onChange={(e) => set(+e.target.value)}
          >
            <option disabled value={-1}>
              Ваша оценка
            </option>
            {ratings.map((r, i) => (
              <option key={i} value={i}>
                {r}
              </option>
            ))}
          </select>
          <textarea
            placeholder="Что произошло?"
            aria-label="Текст отзыва"
            value={body}
            onChange={(e) => input(e.target.value)}
            maxLength={1500}
          />
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button
            className="btn"
            onClick={() => {
              if (cat < 0 || rating < 0 || body.trim().length < 5)
                return err(
                  "Выберите категорию, оценку и напишите не менее 5 символов.",
                );
              change((d) => {
                (d.reviews[n] ??= []).unshift({
                  author: -1,
                  id: uid(),
                  time: Date.now(),
                  rating,
                  category: cat,
                  body: body.trim(),
                });
              }, "Отзыв сохранён");
              show(false);
              set(-1);
              category(-1);
              input("");
              err("");
            }}
          >
            Сохранить отзыв
          </button>
        </Modal>
      )}
    </div>
  );
}
