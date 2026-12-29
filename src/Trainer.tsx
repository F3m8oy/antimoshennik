import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import {
  Phone,
  Mail,
  MessageSquare,
  MessagesSquare,
  Package,
  Gamepad2,
  Signal,
  Wifi,
  BatteryFull,
  Check,
  ScanSearch,
} from "lucide-react";
import { Back, Missing } from "./ui";
import { change, useDB } from "./store";
const modes = [
  "Переписка",
  "Входящий звонок",
  "SMS",
  "Письмо",
  "Доставка",
  "Онлайн-игра",
];
const icons = [MessagesSquare, Phone, MessageSquare, Mail, Package, Gamepad2];
// Название, интерфейс, отправитель, первая реплика, действия, продолжение, вторая развилка, сигналы
const scenes: [
  string,
  number,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
][] = [
  [
    "Просьба друга",
    0,
    "Дима",
    "Привет! У меня срочная проблема, можешь перевести 3000 рублей до вечера?",
    "Перезвонить Диме по старому номеру",
    "Спросить, куда переводить",
    "Дима ответил, что не писал вам. Кто-то завладел его аккаунтом.",
    "Только быстро! Карта у меня сейчас чужая, не звони.",
    "Предупредить общих друзей другим способом",
    "Перевести небольшую сумму",
    "Неожиданная срочность и финансовая просьба. Аккаунт может контролировать другой человек.",
  ],
  [
    "Подозрительная операция",
    1,
    "+7 (000) 555-12-34",
    "Служба безопасности. Прямо сейчас оформляют кредит на ваше имя!",
    "Положить трубку и связаться с банком",
    "Остаться на линии с оператором",
    "В официальном чате банка подтвердили, что запроса не было. Снова звонит тот же номер.",
    "Не кладите трубку. Сейчас переведём деньги на защищённый счёт.",
    "Завершить контакт и проверить операции в банке",
    "Согласиться на перевод",
    "Страх потерять деньги и требование действовать по телефону. Номер на экране может быть подменён.",
  ],
  [
    "Срок действия пароля",
    2,
    "Уведомления",
    "Доступ истекает через 10 минут. Срочно обновите пароль по ссылке из SMS.",
    "Открыть сервис самостоятельно",
    "Перейти из сообщения",
    "В настройках нет предупреждений. Пришло второе SMS со ссылкой.",
    "На странице просят прежний пароль и код из SMS.",
    "Закрыть сообщение и проверить активные сеансы",
    "Подтвердить запрос на смену пароля",
    "Очень короткий срок и попытка направить вас на неизвестную страницу.",
  ],
  [
    "Письмо из школы",
    3,
    "Учебный отдел",
    "Тема — Итоги четверти.\nСкачайте архив с оценками и запустите программу просмотра.",
    "Уточнить у классного руководителя",
    "Скачать архив",
    "Учитель ничего не отправлял. Ещё несколько учеников получили такое письмо.",
    "Файл загружен. На экране предупреждение о неизвестном издателе.",
    "Не запускать файл и сообщить о письме",
    "Переслать архив в классный чат",
    "Неожиданная программа вместо электронного дневника. Перед запуском нужно проверить отправителя.",
  ],
  [
    "Неожиданная посылка",
    4,
    "Статус заказа",
    "Вам подарок! Курьер ждёт подтверждения. Сообщите ему код из сообщения.",
    "Проверить заказы в приложении",
    "Начать диктовать код",
    "Активных заказов нет. Вам звонит человек, который представляется курьером.",
    "Сообщение на экране гласит «Код входа в аккаунт». Курьер торопит.",
    "Отказаться от разговора и проверить доступ к аккаунту",
    "Назвать оставшиеся цифры",
    "Подарок без заказа и просьба сообщить код входа. Прочитайте, что именно подтверждаете.",
  ],
  [
    "Редкая награда",
    5,
    "Игрок • Лунный кот",
    "Забирай легендарный скин! Дай временный доступ к аккаунту до конца матча.",
    "Проверить новости игры",
    "Попросить условия обмена",
    "В игре нет такой акции. Игрок снова предлагает подарок.",
    "Отправь пароль, я всё сделаю сам. У тебя минута!",
    "Отказаться и пожаловаться модератору",
    "Разрешить доступ на минуту",
    "Редкая награда в обмен на контроль над профилем. Доступ можно потерять мгновенно.",
  ],
  [
    "Подработка после уроков",
    0,
    "Менеджер вакансий",
    "Платим за лайки без собеседования. Первый заработок уже ждёт вас!",
    "Проверить работодателя независимо",
    "Согласиться на пробное задание",
    "В компании не знают такого менеджера. В чате пишут снова.",
    "Вот ваш первый бонус. Для следующего задания нужен залог.",
    "Отказаться от взноса и прекратить общение",
    "Внести залог",
    "Обещание лёгких денег и отсутствие проверки кандидата. Первая выплата не исключает обмана.",
  ],
  [
    "Срочная проверка",
    1,
    "Технический отдел",
    "Мы заметили сбой телефона. Откройте настройки, поможем исправить.",
    "Завершить звонок и открыть официальную поддержку",
    "Спросить, что установить",
    "Поддержка не видит заявки. Снова поступает просьба включить показ экрана.",
    "Установите помощник и покажите экран с банковским приложением.",
    "Отказать в доступе и прекратить разговор",
    "Показать экран специалисту",
    "Неожиданный контакт и попытка получить управление устройством. Банковские данные могут стать видны посторонним.",
  ],
];
const fragments = [
  "Здравствуйте!",
  "Ваша карта заблокирована.",
  "Осталось 5 минут!",
  "Назовите код из SMS",
  "и никому не говорите о звонке.",
  "Всего доброго.",
];
const clues = [2, 3, 4];
function Spot() {
  const db = useDB(),
    [selected, set] = useState<number[]>([]),
    [done, finish] = useState(false),
    [bonus, points] = useState(0);
  const good =
    selected.length === 3 && clues.every((i) => selected.includes(i));
  return (
    <div className="narrow stack">
      <Back to="/trainer" />
      <h1>Найди признаки обмана</h1>
      <p>
        Отметьте три фрагмента, где вас торопят, просят раскрыть секрет или
        мешают проверить информацию.
      </p>
      <div className="card pad stack">
        <div className="fragments">
          {fragments.map((s, i) => (
            <button
              key={i}
              disabled={done}
              aria-pressed={selected.includes(i)}
              className={
                done
                  ? clues.includes(i)
                    ? "yes"
                    : selected.includes(i)
                      ? "no"
                      : ""
                  : ""
              }
              onClick={() =>
                set(
                  selected.includes(i)
                    ? selected.filter((v) => v !== i)
                    : [...selected, i],
                )
              }
            >
              {s}
            </button>
          ))}
        </div>
        {done ? (
          <>
            <h3>
              {good ? "Все признаки найдены" : "Посмотрите на выделенные фразы"}{" "}
              · +{bonus} XP
            </h3>
            <p>
              Пять минут создают давление. Код подтверждает действие, его нельзя
              сообщать. Запрет на обсуждение мешает позвонить в банк. Завершите
              разговор и сами свяжитесь с банком.
            </p>
            <button
              className="btn pale"
              onClick={() => {
                set([]);
                finish(false);
                points(0);
              }}
            >
              Попробовать снова
            </button>
          </>
        ) : (
          <button
            className="btn"
            disabled={selected.length !== 3}
            onClick={() => {
              finish(true);
              if (good && !db.spot) {
                points(20);
                change((d) => {
                  d.spot = true;
                });
              }
            }}
          >
            Проверить · {selected.length} из 3
          </button>
        )}
      </div>
    </div>
  );
}
export function Trainer() {
  const db = useDB();
  return (
    <div className="stack">
      <h1>Распознай обман</h1>
      <p>
        Безопасные учебные ситуации. Выберите, как поступить. За первое
        прохождение без ошибок вы получите 30 XP.
      </p>
      <Link className="card pad between spot" to="/trainer/spot">
        <div className="line">
          <ScanSearch size={38} />
          <div>
            <h3>Найди признаки обмана</h3>
            <span>
              {db.spot ? "Выполнено" : "Отметьте подозрительные фразы · 20 XP"}
            </span>
          </div>
        </div>
        <Chevron />
      </Link>
      <h2>Ситуации · {db.wins.length} из 8</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {scenes.map(([s, m], i) => {
          const Icon = icons[m];
          return (
            <Link className="card pad line" key={s} to={"/trainer/" + i}>
              <span className="square">
                <Icon />
              </span>
              <div>
                <small>{modes[m]}</small>
                <h3>{s}</h3>
              </div>
              {db.wins.includes(i) ? (
                <Check className="green ml-auto" />
              ) : (
                <Chevron />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
function Chevron() {
  return <span className="ml-auto text-2xl">›</span>;
}
export function Scene() {
  const { id } = useParams(),
    i = Number(id),
    db = useDB(),
    [answers, set] = useState<number[]>([]),
    [bonus, points] = useState(0);
  if (id === "spot") return <Spot />;
  if (!scenes[i]) return <Missing />;
  const [title, m, name, text, a, b, c, d, e, f, signs] = scenes[i],
    Icon = icons[m];
  const step = answers.length,
    second = answers[0] === 0 ? c : d,
    options = step ? [e, f] : [a, b];
  function choose(v: number) {
    const result = [...answers, v];
    set(result);
    if (result.length === 2 && !result.includes(1) && !db.wins.includes(i)) {
      points(30);
      change((db) => db.wins.push(i), "Ситуация пройдена · +30 XP");
    }
  }
  return (
    <div className="stack">
      <Back to="/trainer" />
      <h1>{title}</h1>
      <div className="scene">
        <div className={"device mode" + m}>
          <div className="line status">
            9:41
            <Signal className="ml-auto" />
            <Wifi />
            <BatteryFull />
          </div>
          <div className="deviceHead">
            <Icon />
            <small>{modes[m]}</small>
            <b>{name}</b>
          </div>
          <div className="bubble">{text}</div>
          {step > 0 && (
            <>
              <div className="bubble own">{answers[0] ? b : a}</div>
              <div className="bubble">{second}</div>
            </>
          )}
          {m === 1 && step === 0 && (
            <div className="flex justify-around mt-6">
              <button aria-label={a} title={a} onClick={() => choose(0)}>
                <Phone className="receiver" />
              </button>
              <button aria-label={b} title={b} onClick={() => choose(1)}>
                <Phone className="receiver pick" />
              </button>
            </div>
          )}
        </div>
        <div className="stack self-center">
          <small>Учебная симуляция · {modes[m]}</small>
          {step < 2 ? (
            <>
              <h2>Как поступите?</h2>
              {((i + step) % 2 ? [0, 1] : [1, 0]).map((v) => (
                <button
                  key={v + step * 3}
                  className="choice"
                  onClick={() => choose(v)}
                >
                  {options[v]}
                </button>
              ))}
              <small>Шаг {step + 1} из 2</small>
            </>
          ) : (
            <>
              <h2>
                {answers.includes(1) ? "Был риск" : "Без ошибок"} · +{bonus} XP
              </h2>
              {answers.includes(1) && (
                <div className="note">
                  Рискованные действия —{" "}
                  {[answers[0] ? b : "", answers[1] ? f : ""]
                    .filter(Boolean)
                    .join(", ")
                    .toLowerCase()}
                  .
                </div>
              )}
              <h3>Что должно насторожить</h3>
              <p>{signs}</p>
              <h3>Как действовать</h3>
              <ol className="list-decimal pl-5">
                <li>{a}</li>
                <li>{e}</li>
              </ol>
              <button
                className="btn pale"
                onClick={() => {
                  points(0);
                  set([]);
                }}
              >
                Пройти ещё раз
              </button>
              <Link className="btn" to="/trainer">
                К списку ситуаций
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
