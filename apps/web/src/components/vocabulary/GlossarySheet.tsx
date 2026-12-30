import { Check, X, Cloud, Download } from "lucide-react";
import { vocabularies } from "../../data/mockData";

type Props = {
  open: boolean;
  activeId: string;
  onClose: () => void;
  onSelect: (id: string, name: string) => void;
  onDemoAction: () => void;
};
export function GlossarySheet({ open, activeId, onClose, onSelect, onDemoAction }: Props) {
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onMouseDown={onClose}>
      <section
        className="glossary-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Выбор словаря"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="sheet-handle" />
        <div className="sheet-heading">
          <div>
            <h2>Словари</h2>
            <p>Выберите активный глоссарий для тренировок</p>
          </div>
          <button className="close-button" onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="glossary-list">
          {vocabularies.map((v) => {
            const active = v.id === activeId;
            const isDownloaded = v.downloaded;
            const pct = Math.round((v.learned / v.words) * 100);
            return (
              <article className={`glossary-card ${active ? "selected" : ""}`} key={v.id}>
                <div className="glossary-card-top">
                  <span className={active ? "glossary-check" : "glossary-empty"}>
                    {active ? <Check /> : null}
                  </span>
                  <div className="glossary-info">
                    <div className="glossary-name-row">
                      <h3>{v.name}</h3>
                      {isDownloaded && (
                        <span className="download-size">
                          <Cloud size={18} />
                          {v.size}
                        </span>
                      )}
                    </div>
                    <span className={active ? "current-tag" : "word-tag"}>
                      {active ? `Текущий • ${v.words} слов` : `${v.words} слов`}
                    </span>
                    {!isDownloaded && <span className="not-downloaded">Не скачан • {v.size}</span>}
                  </div>
                </div>
                {isDownloaded ? (
                  <>
                    <div className="glossary-progress-label">
                      <span>
                        {v.learned} из {v.words} слов
                      </span>
                      <b>{pct}%</b>
                    </div>
                    <div className="progress-track">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                    {!active && (
                      <button
                        className="select-glossary"
                        onClick={() => {
                          onSelect(v.id, v.name);
                          onClose();
                        }}
                      >
                        Выбрать словарь
                      </button>
                    )}
                  </>
                ) : (
                  <button className="download-glossary" onClick={onDemoAction}>
                    <Download size={19} /> Скачать офлайн
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
