import { useState } from "react";
import {
  ArrowLeftRight,
  Bookmark,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  CloudOff,
  Eye,
  EyeOff,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { sampleWord, ruEnWord } from "../../data/mockData";
import { GlossarySheet } from "../vocabulary/GlossarySheet";
import type { PageContext } from "../layout/AppLayout";

type Props = {
  onComplete: () => void;
  showDemoNotice: PageContext["showDemoNotice"];
};

export function LearningPageContent({ onComplete, showDemoNotice }: Props) {
  const [isReverseDirection, setIsReverseDirection] = useState(false);
  const [isTranslationVisible, setIsTranslationVisible] = useState(true);
  const [isOfflineDemo, setIsOfflineDemo] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [activeVocabularyId, setActiveVocabularyId] = useState("it");
  const [activeVocabularyName, setActiveVocabularyName] = useState("IT & Engineering");
  const [isWordSaved, setIsWordSaved] = useState(false);
  const [cardNumber, setCardNumber] = useState(13);

  function showNextCard() {
    if (cardNumber >= 20) {
      onComplete();
      return;
    }

    setCardNumber((currentNumber) => currentNumber + 1);
    setIsTranslationVisible(!isReverseDirection);
  }

  function changeDirection() {
    setIsReverseDirection((currentDirection) => !currentDirection);
    setIsTranslationVisible(false);
  }

  function selectVocabulary(id: string, name: string) {
    setActiveVocabularyId(id);
    setActiveVocabularyName(name);
  }

  return (
    <main className="page learning-page">
      <div className="learning-topline">
        <button className="vocab-chip" onClick={() => setIsGlossaryOpen(true)}>
          <span>▣</span>
          <b>{activeVocabularyName}</b>
          <ChevronDown size={18} />
        </button>
        <button className="streak-chip">♨ 14</button>
      </div>

      {isOfflineDemo && (
        <div className="offline-banner">
          <CloudOff />
          <div>
            <b>Демонстрационный офлайн-режим</b>
            <span>Так будет выглядеть экран без подключения к сети</span>
          </div>
          <strong>Демо</strong>
        </div>
      )}

      <div className="learning-progress-row">
        <div className="progress-track">
          <span style={{ width: `${(cardNumber / 20) * 100}%` }} />
        </div>
        <b>{isReverseDirection ? "14 из 25 слов" : `${cardNumber} / 20`}</b>
        <button className="direction-chip" onClick={changeDirection}>
          <ArrowLeftRight size={19} />
          {isReverseDirection ? "RU → EN" : "EN ⇄ RU"}
        </button>
      </div>

      {!isReverseDirection ? (
        <section className="word-card">
          <div className="word-card-head">
            <span className="word-type">ПРИЛАГАТЕЛЬНОЕ</span>
            <button className="hide-button" onClick={() => setIsTranslationVisible((visible) => !visible)}>
              {isTranslationVisible ? <EyeOff /> : <Eye />}
              {isTranslationVisible ? "Скрыть" : "Показать"}
            </button>
          </div>

          <div className="word-title-row">
            <h1>{sampleWord.word}</h1>
            <button className="audio-button" aria-label="Воспроизвести произношение" onClick={showDemoNotice}>
              <Volume2 />
            </button>
          </div>
          <p className="transcription">{sampleWord.transcription} <i>•</i> US / UK</p>

          {isTranslationVisible && (
            <>
              <div className="meaning-block">
                <h3>ОСНОВНОЕ ЗНАЧЕНИЕ</h3>
                <p>{sampleWord.translation}</p>
              </div>
              <div className="context-block">
                <h3>▣ КОНТЕКСТ ИСПОЛЬЗОВАНИЯ</h3>
                <p>A <mark>resilient</mark> network architecture handles failures seamlessly.</p>
                <em>«{sampleWord.exampleTranslation}»</em>
              </div>
              <div className="word-category">▣ {sampleWord.category} • {sampleWord.topic}</div>
            </>
          )}
        </section>
      ) : (
        <section className="reverse-card">
          <div className="reverse-card-head">
            <span>文A&nbsp; ПЕРЕВОД НА АНГЛИЙСКИЙ • СУЩЕСТВИТЕЛЬНОЕ</span>
            <button onClick={() => setIsWordSaved((saved) => !saved)} aria-label="Сохранить слово">
              <Bookmark fill={isWordSaved ? "currentColor" : "none"} />
            </button>
          </div>
          <h3>ЗНАЧЕНИЕ НА РУССКОМ</h3>
          <h1>{ruEnWord.translation}</h1>
          <p className="reverse-description">{ruEnWord.description}</p>
          <p className="self-check-hint">
            Вспомните английский термин и нажмите кнопку для самопроверки
          </p>

          {isTranslationVisible ? (
            <div className="revealed-word">
              <b>{ruEnWord.word}</b>
              <span>{ruEnWord.transcription}</span>
            </div>
          ) : (
            <button className="reveal-word" onClick={() => setIsTranslationVisible(true)}>
              <Eye /> Показать английское слово и транскрипцию
            </button>
          )}
        </section>
      )}

      <div className="learning-actions">
        {isReverseDirection && (
          <button className="known-word" onClick={showNextCard}>
            <CheckCircle2 /> Я уже знаю это слово (убрать из ротации)
          </button>
        )}
        <button className="action-forgot" onClick={showNextCard}>
          <RotateCcw />
          <span>Не запомнил</span>
          <small>в ротацию 5 мин</small>
        </button>
        <button className="action-remembered" onClick={showNextCard}>
          <CheckCircle2 />
          <span>Запомнил</span>
          <small>следующий этап</small>
        </button>
      </div>

      {isReverseDirection && (
        <>
          <section className="tip-card">
            <div><Lightbulb /></div>
            <article>
              <h2>Совет по интервальному повторению</h2>
              <p>
                Обратные карточки (RU → EN) развивают активный словарный запас и
                помогают вспоминать слова в разговоре.
              </p>
            </article>
          </section>
          <div className="sync-status">
            <RefreshCw />
            <div>
              <b>Пример статуса синхронизации</b>
              <span>Реальное сохранение появится после подключения Backend</span>
            </div>
            <CheckCheck />
          </div>
        </>
      )}

      <button className="offline-toggle" onClick={() => setIsOfflineDemo((value) => !value)}>
        {isOfflineDemo ? "Показать онлайн-режим" : "Демо: включить офлайн-режим"}
      </button>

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
