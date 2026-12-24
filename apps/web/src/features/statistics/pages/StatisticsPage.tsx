import { useNavigate } from "react-router-dom";
import { CalendarDays, CheckCircle2 } from "lucide-react";
import { useUiStore } from "@/shared/store/uiStore";

const bars = [12, 14, 8, 15, 18, 10, 18];

export function StatisticsPage() {
  const navigate = useNavigate();
  const activeVocabularyName = useUiStore((state) => state.activeVocabularyName);

  return (
    <main className="page stats-page">
      <h2 className="page-heading">
        Ваш прогресс <span className="level-pill">✹ B2 Proficiency</span>
      </h2>
      <p className="demo-data-note">
        Демонстрационные данные — статистика Backend пока не подключена
      </p>
      <section className="active-vocab">
        <small>Активный набор</small>
        <div>
          <b>Словарь: {activeVocabularyName}</b>
          <button onClick={() => navigate("/learn")}>Сменить⌄</button>
        </div>
      </section>
      <section className="progress-summary surface">
        <div className="donut">
          <b>70%</b>
          <small>освоено</small>
        </div>
        <h3>168 из 240 слов освоено</h3>
        <p>Отличный темп! До перехода в статус Advanced осталось 72 термина.</p>
        <div className="segmented-progress">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="summary-foot">
          <b>Прогресс модуля</b>
          <b>Цель: 100% к пятнице</b>
        </div>
      </section>
      <div className="stats-title">
        <h2>Выучено слов по дням (Пн–Вс)</h2>
        <span>
          <CalendarDays /> Последние 7 дней
        </span>
      </div>
      <p className="average">
        <i /> Средний темп: <b>14 сл./день</b>
      </p>
      <section className="bar-chart">
        {bars.map((v, i) => (
          <div className="bar-col" key={i}>
            <b>{v}</b>
            <div style={{ height: `${v * 7}px` }} />
            <small>{["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"][i]}</small>
          </div>
        ))}
      </section>
      <div className="weekly-total">
        <b>Всего за 7 дней: 95 слов</b>
        <span>
          <CheckCircle2 /> Цель недели выполнена
        </span>
      </div>
      <section className="status-card surface">
        <h2>Статусы слов набора</h2>
        <p>Структура освоения: всего 240 слов</p>
        <div className="segmented-progress">
          <i />
          <i />
          <i />
          <i />
        </div>
        {[
          ["Выучено до конца", "Memorized • Готово к долгосрочной памяти", "168", "70%"],
          ["В активной ротации", "SRS interval cards • Интервальные повторы", "42", "17.5%"],
          ["Уже знал / Не в ротации", "Already known • Исключено из тренировок", "20", "8.3%"],
          ["Осталось изучить", "Remaining • В очереди на первое прохождение", "10", "4.2%"],
        ].map((r, i) => (
          <div className="status-row" key={r[0]}>
            <i className={`dot d${i}`} />
            <div>
              <b>{r[0]}</b>
              <small>{r[1]}</small>
            </div>
            <strong>
              {r[2]}
              <small>{r[3]}</small>
            </strong>
          </div>
        ))}
      </section>
      <section className="rotation-cta">
        <div>
          <b>Закрепить 42 слова в ротации</b>
          <small>Сессия займёт около 4 минут</small>
        </div>
        <button onClick={() => navigate("/learn")}>Начать</button>
      </section>
    </main>
  );
}
