import { Link, useParams } from "react-router-dom";
import {
  Check,
  ChevronRight,
  Clock,
  BookOpen,
  PhoneCall,
  MessageSquareLock,
  KeyRound,
  CreditCard,
  Fish,
  Package,
  Gift,
  TrendingUp,
  AudioLines,
  Fingerprint,
  QrCode,
  LifeBuoy,
  MessagesSquare,
  Gamepad2,
  HeartHandshake,
  Headset,
  ShoppingBag,
  Banknote,
  Landmark,
  MonitorCheck,
  ShieldCheck,
} from "lucide-react";
import { lessons, modules } from "./course";
import { change, useDB, completed, xp, type DB } from "./store";
import { asset, Back, Missing, Progress, Save } from "./ui";
const icons = [
  PhoneCall,
  MessageSquareLock,
  KeyRound,
  CreditCard,
  Fish,
  Package,
  Gift,
  TrendingUp,
  AudioLines,
  Fingerprint,
  QrCode,
  LifeBuoy,
  MessagesSquare,
  Gamepad2,
  HeartHandshake,
  Headset,
  ShoppingBag,
  Banknote,
  Landmark,
  MonitorCheck,
  ShieldCheck,
];
export function Art({ index }: { index: number }) {
  const Icon = icons[index],
    [light, dark, tint] = [
      ["#60d7a4", "#087f5a", "#dbf7eb"],
      ["#83baff", "#3f6ac0", "#e4efff"],
      ["#ffc76e", "#d77521", "#fff0d6"],
      ["#fa9987", "#c84c55", "#ffe9e4"],
    ][index % 4];
  return (
    <svg viewBox="0 0 170 110" className="art" aria-hidden>
      <ellipse cx="85" cy="93" rx="45" ry="6" fill={tint} />
      <g transform="rotate(-12 85 55)">
        <rect x="44" y="13" width="79" height="79" rx="20" fill={dark} />
        <rect x="49" y="8" width="79" height="79" rx="20" fill={light} />
        <rect
          x="53"
          y="12"
          width="71"
          height="70"
          rx="17"
          stroke="white"
          strokeOpacity=".6"
          fill={dark}
          fillOpacity=".35"
        />
        <Icon
          x="64"
          y="22"
          width={48}
          height={48}
          stroke="white"
          strokeWidth="1.8"
        />
      </g>
      <path
        fill={light}
        d="M25 42q2 11 11 12-9 1-11 12-2-11-11-12 9-1 11-12M140 10q1 7 9 9-8 1-9 9-1-8-9-9 8-2 9-9"
      />
      <circle fill={dark} cx="144" cy="75" r="4" />
    </svg>
  );
}
export function nextLesson(db: DB) {
  const recent = db.recentLesson;
  return recent !== undefined && db.quiz[recent]?.best < 4
    ? recent
    : Math.max(
        0,
        lessons.findIndex((_, i) => !(db.quiz[i]?.best >= 4)),
      );
}
export function CourseProgress() {
  const db = useDB(),
    count = completed(db),
    total = lessons.length;
  return (
    <section className="card sidebox study">
      <div className="between">
        <div>
          <h3>Моё обучение</h3>
          <span className="muted">
            Пройдено {count} из {total} уроков
          </span>
        </div>
        <img src={asset("cap.svg")} alt="" width="78" />
      </div>
      <Progress value={(100 * count) / total} />
      <Link to={"/lesson/" + nextLesson(db)} className="btn pale">
        {count === total
          ? "Повторить курс"
          : Object.keys(db.quiz).length
            ? "Продолжить обучение"
            : "Начать обучение"}
        <ChevronRight size={17} />
      </Link>
    </section>
  );
}
export function Academy() {
  const db = useDB();
  return (
    <div className="stack">
      <div className="academy pad">
        <div>
          <h1>Академия</h1>
          <p>Цифровая безопасность · {xp(db)} XP</p>
          <p className="my-4">
            Пройдено уроков {completed(db)} из {lessons.length}
          </p>
          <Progress value={(100 * completed(db)) / lessons.length} />
          <Link className="btn mt-5" to={"/lesson/" + nextLesson(db)}>
            <BookOpen />
            {completed(db) === 12
              ? "Повторить курс"
              : Object.keys(db.quiz).length
                ? "Продолжить обучение"
                : "Начать обучение"}
          </Link>
        </div>
        <img src={asset("cap.svg")} alt="" />
      </div>
      {modules.map((m, i) => (
        <section className="stack mt-3" key={m}>
          <div>
            <small>Модуль {i + 1}</small>
            <h2>{m}</h2>
          </div>
          <div className="lessonGrid">
            {lessons.map(
              ([title], j) =>
                Math.floor(j / 4) === i && (
                  <Link key={j} className="card tile" to={"/lesson/" + j}>
                    <Art index={j} />
                    <b>{title}</b>
                    <small className="line">
                      {db.quiz[j]?.best >= 4 ? (
                        <>
                          <Check />
                          Пройдено · {db.quiz[j].best * 20}%
                        </>
                      ) : (
                        <>
                          <Clock />
                          {2 + (j % 4)} мин · 5 вопросов
                        </>
                      )}
                    </small>
                  </Link>
                ),
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
export function Lesson() {
  const i = Number(useParams().id),
    lesson = lessons[i],
    db = useDB();
  if (!lesson) return <Missing />;
  const [title, text, example, rules, questions] = lesson;
  const q = db.quiz[i],
    answered = q?.answers.length ?? 0,
    done = q?.finished,
    score = q?.answers.filter((a) => a === 0).length ?? 0;
  const k = Math.min(answered, 4),
    [question, correct, wrong] = questions[k];
  const start = () =>
    change((d) => {
      d.quiz[i] = {
        answers: [],
        best: q?.best ?? 0,
        last: q?.last,
        finished: false,
        order: questions.map(() => Math.random() < 0.5),
      };
      d.recentLesson = i;
    });
  const answer = (value: number) =>
    change((d) => {
      d.quiz[i].answers.push(value);
      d.recentLesson = i;
    });
  const finish = () =>
    change(
      (d) => {
        Object.assign(d.quiz[i], {
          best: Math.max(q.best, score),
          last: score,
          finished: true,
        });
      },
      score >= 4
        ? "Урок пройден" + (q.best < 4 ? " · +50 XP" : "")
        : "Попробуйте ещё раз",
    );
  return (
    <div className="stack narrow">
      <Back to="/academy" />
      <div className="card pad stack">
        <div className="between">
          <small>
            Урок {i + 1} · {2 + (i % 4)} мин
          </small>
          <Save id={"/lesson/" + i} />
        </div>
        <div className="between">
          <h1>{title}</h1>
          <Art index={i} />
        </div>
        <p>{text}</p>
        <div className="note">
          <b>Пример из жизни</b>
          <p>{example}</p>
        </div>
        <h3>Что запомнить</h3>
        {rules.map((r) => (
          <div className="line" key={r}>
            <ShieldCheck className="green shrink-0" />
            {r}
          </div>
        ))}
      </div>
      <div className="card pad stack">
        <h2>{done ? "Результат теста" : "Проверьте себя"}</h2>
        {!q ? (
          <>
            <p>
              Для зачёта нужно ответить верно хотя бы на 4 вопроса из 5. Первый
              успех принесёт 50 XP.
            </p>
            <button className="btn" onClick={start}>
              Начать тест
            </button>
          </>
        ) : done ? (
          <>
            <h2 className={score >= 4 ? "green" : "orange"}>
              {score * 20}% · {score} из 5
            </h2>
            <p>
              {score >= 4
                ? "Урок пройден."
                : "Для зачёта нужно 80%. Прочитайте разбор и попробуйте ещё раз."}{" "}
              Лучший результат — {q.best * 20}%.
            </p>
            {score >= 4 && (
              <Link
                className="btn"
                to={
                  completed(db) === 12
                    ? "/academy"
                    : "/lesson/" + nextLesson(db)
                }
              >
                {completed(db) === 12 ? "В академию" : "Следующий урок"}
              </Link>
            )}
            <button className="btn pale" onClick={start}>
              Пройти ещё раз
            </button>
          </>
        ) : (
          <>
            <Progress value={answered * 20} />
            {answered > 0 && (
              <div role="status" className="note">
                <b className={q.answers.at(-1) === 0 ? "green" : "danger"}>
                  {q.answers.at(-1) === 0
                    ? "Верно!"
                    : "Есть ошибка. Правильный ответ — " +
                      questions[answered - 1][1]}
                </b>
                <p>{questions[answered - 1][3]}</p>
              </div>
            )}
            {answered < 5 ? (
              <>
                <small>Вопрос {k + 1} из 5</small>
                <h3>{question}</h3>
                {(q.order?.[k] ? [1, 0] : [0, 1]).map((a) => (
                  <button
                    key={k + "-" + a}
                    className="choice"
                    onClick={() => answer(a)}
                  >
                    {a ? wrong : correct}
                  </button>
                ))}
              </>
            ) : (
              <button className="btn" onClick={finish}>
                Узнать результат
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
