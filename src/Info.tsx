import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowUpRight, ChevronRight, LifeBuoy } from "lucide-react";
import { lessons } from "./course";
import { Art } from "./Academy";
import { schemes, sources } from "./library";
import { useDB, change, toggle } from "./store";
import { Back, Save, Missing, Empty } from "./ui";
function Sources() {
  return (
    <div className="card pad stack">
      <h3>Официальные источники</h3>
      {sources.map(([s, url]) => (
        <a
          target="_blank"
          rel="noopener noreferrer"
          key={url}
          className="line green"
          href={url}
        >
          {s}
          <ArrowUpRight className="shrink-0" size={16} />
        </a>
      ))}
    </div>
  );
}
export function Library() {
  const [params, set] = useSearchParams(),
    q = params.get("q") ?? "";
  const list = schemes.map(([title, index, , , text], i) =>
    [title, text].join(" ").toLowerCase().includes(q.trim().toLowerCase()) ? (
      <Link className="card tile" key={i} to={"/scheme/" + i}>
        <Art index={index} />
        <h3>{title}</h3>
        <span className="muted">{text}</span>
      </Link>
    ) : null,
  );
  return (
    <div className="stack">
      <h1>База схем</h1>
      <input
        placeholder="Найти схему"
        aria-label="Найти схему"
        value={q}
        onChange={(e) => set({ q: e.target.value }, { replace: true })}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list}</div>
      {!list.some(Boolean) && (
        <Empty>Таких схем пока нет. Попробуйте другое слово.</Empty>
      )}
    </div>
  );
}
export function Article() {
  const i = Number(useParams().id),
    db = useDB();
  if (!schemes[i]) return <Missing />;
  const [title, index, l, p, summary, ...rest] = schemes[i],
    post = db.posts.find((x) => x.id === String(p))!;
  return (
    <div className="narrow stack">
      <Back to="/library" />
      <article className="card pad stack">
        <div className="between">
          <small>База схем · Учебный материал</small>
          <Save id={"/scheme/" + i} />
        </div>
        <div className="between">
          <h1>{title}</h1>
          <Art index={index} />
        </div>
        <b>{summary}</b>
        {[
          "Пример ситуации",
          "Тревожные признаки",
          "Как проверить",
          "Безопасный порядок действий",
          "Если вы пострадали",
        ].map((h, j) => (
          <div className={j === 1 ? "note" : ""} key={h}>
            <h3>{h}</h3>
            <p className="mt-2">{rest[j]}</p>
          </div>
        ))}
        <Link className="green line" to="/help">
          <LifeBuoy />
          Мне нужна помощь
        </Link>
      </article>
      <div className="card pad stack">
        <h3>Обсуждения по теме</h3>
        {db.posts
          .filter((v) => v.id === post.id || v.category === post.category)
          .sort((a, b) => Number(b.id === post.id) - Number(a.id === post.id))
          .slice(0, 3)
          .map((v) => (
            <Link className="green" key={v.id} to={"/post/" + v.id}>
              {v.title}
            </Link>
          ))}
        <Link className="btn pale" to={"/lesson/" + l}>
          Урок «{lessons[l][0]}»
        </Link>
      </div>
      <Sources />
    </div>
  );
}
const bank =
  "Немедленно свяжитесь с банком через официальное приложение или по номеру с карты. Расскажите, что произошло, и попросите ограничить операции.";
const evidence =
  "Сохраните сообщения, время звонка, чеки и выписки. Не публикуйте их с личными данными.";
const account =
  "С доверенного устройства смените пароль на официальном сайте сервиса и завершите чужие сеансы.";
const police =
  "Обратитесь с заявлением в полицию. Приложите сохранённые доказательства.";
const plans = [
  [
    "Я сообщил код из SMS",
    "Прекратите разговор. Прочитайте в сообщении, для какого сервиса и действия предназначался код.",
    "Если код связан с деньгами, немедленно позвоните в банк по номеру с карты. В остальных случаях сразу обратитесь в поддержку указанного сервиса.",
    account,
    "Проверьте уведомления и подключите второй фактор. При списаниях подайте заявление в банк и полицию.",
  ],
  [
    "Я перевёл деньги",
    bank,
    "Спросите, можно ли остановить перевод. При списании без вашего согласия сразу подайте заявление о несогласии с операцией, в течение суток после уведомления.",
    evidence,
    police,
    "Не платите посредникам за обещание вернуть деньги. Возврат не гарантирован.",
  ],
  [
    "Я сообщил данные банковской карты",
    bank,
    "Заблокируйте карту и уточните у банка порядок перевыпуска. Проверьте последние списания.",
    "Сообщите банку о незнакомых операциях и сразу оформите заявление о несогласии.",
    evidence,
    police,
  ],
  [
    "Я перешёл по подозрительной ссылке",
    "Закройте страницу. Не открывайте загрузки и не подтверждайте запросы.",
    "Если вводили данные карты, немедленно обратитесь в банк. Если ввели пароль, смените его через официальный сервис с другого устройства.",
    "Проверьте загрузки и разрешения сайта, обновите систему и запустите проверку безопасности.",
    "Если установили программу, откройте план для подозрительного приложения.",
  ],
  [
    "Мой аккаунт взломали",
    account + " Если войти не удаётся, используйте официальное восстановление.",
    "Защитите привязанную почту, проверьте резервные контакты и правила пересылки. При риске для денег сразу свяжитесь с банком.",
    "Предупредите знакомых через другой канал, чтобы они не выполняли просьбы от вашего имени.",
    "Проверьте активные устройства и подключите двухэтапную проверку.",
  ],
  [
    "Я установил подозрительное приложение",
    "Отключите мобильную передачу данных и Wi-Fi на этом устройстве. Не открывайте банковские приложения.",
    "С другого телефона срочно свяжитесь с банком по официальному номеру и предупредите о возможном доступе.",
    account,
    "Обратитесь к доверенному специалисту для удаления программы и проверки устройства. Проверьте историю платежей.",
  ],
  [
    "Мне угрожают",
    "При непосредственной опасности перейдите в безопасное место и позвоните 112 в России.",
    "Свяжитесь с человеком, которому доверяете. Не встречайтесь с вымогателем, не переводите деньги.",
    evidence,
    police,
    "После сохранения доказательств заблокируйте контакт и сообщите площадке.",
  ],
  [
    "Я подозреваю, что меня пытаются обмануть",
    "Остановите разговор. Не переводите деньги, не открывайте ссылки, не называйте коды.",
    "Проверьте просьбу через известный контакт или официальное приложение. Если есть риск для счёта, срочно свяжитесь с банком.",
    evidence,
    "Обсудите ситуацию с близким человеком. При необходимости заблокируйте отправителя.",
  ],
];
export function Help() {
  const [params, set] = useSearchParams(),
    i = Number(params.get("plan") ?? -1),
    plan = plans[i],
    db = useDB();
  return (
    <div className="narrow stack">
      <h1>Что произошло?</h1>
      <p>
        Сделайте паузу. Здесь можно спокойно разобраться с ситуацией. Если вам
        нет 18 лет, позовите взрослого, которому доверяете.
      </p>
      {!plan ? (
        <div className="card pad">
          {plans.map(([s], i) => (
            <button
              key={i}
              className="between entry w-full text-left"
              onClick={() => set({ plan: String(i) })}
            >
              {s}
              <ChevronRight className="shrink-0" />
            </button>
          ))}
        </div>
      ) : (
        <section className="card pad stack">
          <button className="green self-start" onClick={() => set({})}>
            Выбрать другую ситуацию
          </button>
          <h2>{plan[0]}</h2>
          {plan.slice(1).map((text, j) => {
            const key = i + "-" + j;
            return (
              <div key={key}>
                {(j === 0 || j === 2) && (
                  <h3 className="mb-3">
                    {j === 0 ? "Сделайте сейчас" : "Затем"}
                  </h3>
                )}
                <label className="check">
                  <input
                    type="checkbox"
                    checked={db.help.includes(key)}
                    onChange={() => change((d) => toggle(d.help, key))}
                  />
                  {text}
                </label>
              </div>
            );
          })}
          <button
            className="green self-start"
            onClick={() =>
              change((d) => {
                d.help = d.help.filter((s) => !s.startsWith(i + "-"));
              }, "Отметки сняты")
            }
          >
            Снять отметки
          </button>
        </section>
      )}
      <Sources />
    </div>
  );
}
export function About() {
  return (
    <div className="narrow stack">
      <h1>О проекте</h1>
      <section className="card pad stack">
        <h2>АнтиМошенник</h2>
        <p>
          Это индивидуальный проект ученика 10 класса о профилактике
          телефонного и интернет-мошенничества.
        </p>
        <p>
          В тревожной ситуации легко растеряться. Здесь подростки, студенты и
          взрослые могут заранее потренироваться останавливать подозрительные
          разговоры, проверять просьбы и искать помощь.
        </p>
        <h3>Учебная демоверсия</h3>
        <p>
          Номера с кодом (000), псевдонимы, истории, реакции и отзывы придуманы
          для занятий. Это учебные примеры, а не новости. Публикации, жалобы,
          история проверок и прогресс хранятся только в этом браузере. Они не
          отправляются другим людям. Избегайте ввода реальных личных данных.
        </p>
        <p>
          Очистка данных сайта или сброс в профиле удалит ваши изменения. Для
          экстренной помощи обращайтесь в соответствующие службы.
        </p>
        <small>
          Аватары созданы с помощью DiceBear на основе Adventurer, Lisa
          Wischofsky. Изменены цвета и масштаб.{" "}
          <a
            className="green"
            href="https://creativecommons.org/licenses/by/4.0/"
          >
            Лицензия CC BY 4.0
          </a>
        </small>
      </section>
      <Sources />
    </div>
  );
}
