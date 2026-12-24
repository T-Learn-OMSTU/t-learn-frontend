import { ArrowRight, CheckCircle2, Info, RefreshCw, Target, Timer, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUiStore } from "@/shared/store/uiStore";

export function LearningComplete({ onBack }: { onBack: () => void }) {
  const navigate = useNavigate();
  const activeVocabularyName = useUiStore((state) => state.activeVocabularyName);

  return (
    <main className="page complete-page">
      <div className="learning-topline">
        <span className="vocab-chip">▣ {activeVocabularyName}</span>
        <span className="streak-chip">ϟ Стрик 12 дн.</span>
      </div>
      <section className="completion-hero">
        <div className="completion-orb">
          <CheckCircle2 size={76} />
          <span>✦</span>
        </div>
        <h1>На сегодня всё!</h1>
        <p>
          Вы отлично позанимались. Все карточки текущей сессии повторены, долговременная память
          активирована.
        </p>
      </section>
      <div className="completion-metrics">
        <article>
          <CheckCircle2 />
          <b>24</b>
          <span>слов закрыто</span>
        </article>
        <article>
          <Target />
          <b>96%</b>
          <span>точность SRS</span>
        </article>
      </div>
      <section className="next-review-card">
        <div className="next-review-top">
          <Timer />
          <div>
            <small>ИНТЕРВАЛЫ SUPERMEMO-2</small>
            <h2>Следующее: через 48 минут</h2>
          </div>
          <time>14:15</time>
        </div>
        <div className="progress-track">
          <span style={{ width: "72%" }} />
        </div>
        <p>
          <Info /> В ротации 42 слова • Новые появятся после закрепления
        </p>
      </section>
      <div className="complete-actions">
        <button className="primary wide" onClick={() => navigate("/statistics")}>
          <Zap /> Перейти к статистике
        </button>
        <button className="secondary wide" onClick={onBack}>
          <ArrowRight /> Продолжить обучение
        </button>
        <button className="repeat-link">
          <RefreshCw /> Повторить уже выученные слова (вне зачёта)
        </button>
      </div>
    </main>
  );
}
