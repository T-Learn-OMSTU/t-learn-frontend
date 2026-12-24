import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { GlossarySheet } from "../vocabulary/GlossarySheet";
import type { PageContext } from "../layout/AppLayout";
import {
  applyCardAnswer,
  getNextLearningCard,
  initialLearningCards,
  type CardDirection,
  type LearningCard,
} from "../../data/learningCards";

type Props = { onComplete: () => void; showDemoNotice: PageContext["showDemoNotice"] };

const typeLabels: Record<LearningCard["type"], string> = {
  NOUN: "СУЩЕСТВИТЕЛЬНОЕ",
  ADJECTIVE: "ПРИЛАГАТЕЛЬНОЕ",
  VERB: "ГЛАГОЛ",
  PRONOUN: "МЕСТОИМЕНИЕ",
  ADVERB: "НАРЕЧИЕ",
};

export function LearningPageContent({ onComplete, showDemoNotice }: Props) {
  const [cards, setCards] = useState(initialLearningCards);
  const [currentCardId, setCurrentCardId] = useState<number | null>(
    () => getNextLearningCard(initialLearningCards)?.id ?? null,
  );
  const [direction, setDirection] = useState<CardDirection>("EN_RU");
  const [isTranslationVisible, setIsTranslationVisible] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [activeVocabularyId, setActiveVocabularyId] = useState("it");
  const [activeVocabularyName, setActiveVocabularyName] = useState("IT & Engineering");
  const [isWordSaved, setIsWordSaved] = useState(false);

  const currentCard = useMemo(
    () => cards.find((card) => card.id === currentCardId) ?? null,
    [cards, currentCardId],
  );
  const learnedCount = cards.filter((card) => card.status === "LEARNED").length;
  const completedCount = cards.filter((card) => card.status !== "NEW").length;
  const rotationCount = cards.filter((card) => card.status === "ROTATION").length;

  function selectNextCard(updatedCards: LearningCard[]) {
    const nextCard = getNextLearningCard(updatedCards);
    if (!nextCard) {
      setCurrentCardId(null);
      onComplete();
      return;
    }
    setCurrentCardId(nextCard.id);
    // Новые карточки всегда EN → RU. Направление повторения выбирается случайно.
    setDirection(nextCard.status === "NEW" ? "EN_RU" : Math.random() < 0.5 ? "EN_RU" : "RU_EN");
    setIsTranslationVisible(false);
    setIsWordSaved(false);
  }

  function answer(action: "KNOW" | "UNKNOWN" | "REMEMBERED" | "FORGOT") {
    if (!currentCard) return;
    const updatedCards = applyCardAnswer(cards, currentCard.id, action);
    setCards(updatedCards);
    selectNextCard(updatedCards);
  }

  function selectVocabulary(id: string, name: string) {
    setActiveVocabularyId(id);
    setActiveVocabularyName(name);
  }

  if (!currentCard)
    return (
      <main className="page">
        <h2>На сегодня карточек больше нет</h2>
        <p>Все доступные слова обработаны. Карточки повторения появятся, когда наступит время.</p>
      </main>
    );

  const isNewCard = currentCard.status === "NEW";
  const isEnglishToRussian = direction === "EN_RU";
  const primaryText = isNewCard ? "Я уже знаю это слово" : "Запомнил";
  const secondaryText = isNewCard ? "Я не знал этого слова" : "Не запомнил";

  return (
    <main className="page learning-page">
      <div className="learning-topline">
        <button className="vocab-chip" onClick={() => setIsGlossaryOpen(true)}>
          <span>▣</span>
          <b>{activeVocabularyName}</b>
          <ChevronDown size={18} />
        </button>
        <span className="streak-chip">Выучено: {learnedCount}</span>
      </div>

      <div className="learning-progress-row">
        <div className="progress-track">
          <span style={{ width: `${(completedCount / cards.length) * 100}%` }} />
        </div>
        <b>
          {completedCount} / {cards.length}
        </b>
        <button
          className="direction-chip"
          onClick={() => setDirection(isEnglishToRussian ? "RU_EN" : "EN_RU")}
          disabled={isNewCard}
          title={isNewCard ? "Новые карточки всегда EN → RU" : "Изменить направление"}
        >
          <ArrowLeftRight size={19} />
          {isEnglishToRussian ? "EN → RU" : "RU → EN"}
        </button>
      </div>

      <section className={isEnglishToRussian ? "word-card" : "reverse-card"}>
        <div className={isEnglishToRussian ? "word-card-head" : "reverse-card-head"}>
          <span className="word-type">
            {typeLabels[currentCard.type]}
            {!isNewCard && ` • ЭТАП ${currentCard.stage}/8`}
          </span>
          <button
            className="hide-button"
            onClick={() => setIsTranslationVisible((value) => !value)}
          >
            {isTranslationVisible ? <EyeOff /> : <Eye />}
            {isTranslationVisible ? "Скрыть" : "Показать"}
          </button>
        </div>

        {isEnglishToRussian ? (
          <>
            <div className="word-title-row">
              <h1>{currentCard.word}</h1>
              <button
                className="audio-button"
                aria-label="Воспроизвести произношение"
                onClick={showDemoNotice}
              >
                <Volume2 />
              </button>
            </div>
            <p className="transcription">
              {currentCard.transcription} <i>•</i> US / UK
            </p>
            {isTranslationVisible && (
              <div className="meaning-block">
                <h3>ПЕРЕВОД</h3>
                <p>{currentCard.translation}</p>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="reverse-card-head">
              <span>ПЕРЕВОД НА АНГЛИЙСКИЙ</span>
              <button
                onClick={() => setIsWordSaved((value) => !value)}
                aria-label="Сохранить слово"
              >
                <Bookmark fill={isWordSaved ? "currentColor" : "none"} />
              </button>
            </div>
            <h3>ЗНАЧЕНИЕ НА РУССКОМ</h3>
            <h1>{currentCard.translation}</h1>
            {isTranslationVisible ? (
              <div className="revealed-word">
                <b>{currentCard.word}</b>
                <span>{currentCard.transcription}</span>
              </div>
            ) : (
              <button className="reveal-word" onClick={() => setIsTranslationVisible(true)}>
                <Eye /> Показать английское слово
              </button>
            )}
          </>
        )}

        {isTranslationVisible && (
          <div className="context-block">
            <h3>ПРИМЕР</h3>
            <p>{currentCard.example}</p>
            <em>«{currentCard.exampleTranslation}»</em>
          </div>
        )}
        <div className="word-category">
          ▣ {activeVocabularyName} • {currentCard.topic}
        </div>
        <div className="card-edge-actions" aria-label="Быстрый ответ по карточке">
          <button
            type="button"
            onClick={() => answer(isNewCard ? "UNKNOWN" : "FORGOT")}
            aria-label={isNewCard ? "Не знал это слово" : "Не запомнил слово"}
            title={isNewCard ? "Не знал" : "Не запомнил"}
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => answer(isNewCard ? "KNOW" : "REMEMBERED")}
            aria-label={isNewCard ? "Уже знаю это слово" : "Запомнил слово"}
            title={isNewCard ? "Уже знаю" : "Запомнил"}
          >
            →
          </button>
        </div>
      </section>

      <div className="learning-actions">
        {isNewCard ? (
          <>
            <button className="action-remembered" onClick={() => answer("KNOW")}>
              <CheckCircle2 />
              {primaryText}
            </button>
            <button className="action-forgot" onClick={() => answer("UNKNOWN")}>
              <RotateCcw />
              <span>{secondaryText}</span>
              <small>добавить в повторение</small>
            </button>
          </>
        ) : (
          <>
            <button className="action-forgot" onClick={() => answer("FORGOT")}>
              <RotateCcw />
              <span>{secondaryText}</span>
              <small>повтор через 5 мин. / 1 час</small>
            </button>
            <button className="action-remembered" onClick={() => answer("REMEMBERED")}>
              <CheckCircle2 />
              <span>{primaryText}</span>
              <small>следующий этап</small>
            </button>
          </>
        )}
      </div>

      {!isNewCard && (
        <section className="tip-card">
          <div>
            <Lightbulb />
          </div>
          <article>
            <h2>Интервальное повторение</h2>
            <p>
              В ротации сейчас {rotationCount} слов. Если слово не вспомнили, оно вернётся в очередь
              через короткий интервал.
            </p>
          </article>
        </section>
      )}

      <GlossarySheet
        open={isGlossaryOpen}
        activeId={activeVocabularyId}
        onClose={() => setIsGlossaryOpen(false)}
        onSelect={selectVocabulary}
        onDemoAction={showDemoNotice}
      />
    </main>
  );
}
