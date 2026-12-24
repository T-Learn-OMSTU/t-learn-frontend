import { useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  Award,
  BookMarked,
  ClipboardList,
  LogOut,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  Shield,
  Sun,
  Upload,
} from "lucide-react";
import { logout } from "@/features/auth/api/authApi";
import { useUiStore, type CardDirectionMode } from "@/shared/store/uiStore";

type Choice = {
  id: CardDirectionMode;
  title: string;
  description: string;
};

const directionChoices: Choice[] = [
  {
    id: "random",
    title: "Случайно (EN–RU и RU–EN)",
    description: "Двустороннее закрепление лексики",
  },
  {
    id: "en",
    title: "Только EN → RU",
    description: "Тренировка распознавания английских слов",
  },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const showDemoNotice = useUiStore((state) => state.showDemoNotice);
  const activeVocabularyName = useUiStore((state) => state.activeVocabularyName);
  const cardDirection = useUiStore((state) => state.cardDirectionMode);
  const setCardDirection = useUiStore((state) => state.setCardDirectionMode);
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  const [syncEnabled, setSyncEnabled] = useState(true);
  const [repeatLearnedWords, setRepeatLearnedWords] = useState(true);
  const [selectedFileName, setSelectedFileName] = useState("");

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);
    showDemoNotice();
  }

  async function handleLogout() {
    try {
      await logout();
    } catch {
      /* локальная сессия очищается в finally */
    }
    navigate("/login", { replace: true });
  }

  function handleResetProgress() {
    const confirmed = window.confirm("Сбросить демонстрационный прогресс?");
    if (confirmed) showDemoNotice();
  }

  return (
    <main className="page settings-page">
      <section className="profile-card surface">
        <div className="avatar">ИС</div>
        <div>
          <h2>
            Настройки <span>PRO</span>
          </h2>
          <p>ivan.smirnov@company.com</p>
        </div>
        <ClipboardList />
      </section>

      <h2 className="settings-section-title">
        <BookMarked /> УПРАВЛЕНИЕ СЛОВАРЯМИ
      </h2>
      <section className="settings-card surface">
        <small>Активный словарь</small>
        <h3>{activeVocabularyName}</h3>
        <p>240 слов в прогрессе</p>

        <button className="settings-action" onClick={showDemoNotice}>
          <ArrowLeftRight /> Сменить словарь
        </button>

        <label className="upload-action">
          <Upload /> Загрузить (XLS)
          <input type="file" accept=".xls,.xlsx" onChange={handleFileChange} />
        </label>
        {selectedFileName && <small>Выбран файл: {selectedFileName}</small>}

        <div className="setting-row">
          <div>
            <b>Автоматическая синхронизация прогресса</b>
            <small>Облачный бэкап при подключении к сети</small>
          </div>
          <button
            className={`switch ${syncEnabled ? "on" : ""}`}
            onClick={() => {
              setSyncEnabled((value) => !value);
              showDemoNotice();
            }}
            aria-label="Переключить синхронизацию"
            aria-pressed={syncEnabled}
          >
            <i />
          </button>
        </div>
      </section>

      <h2 className="settings-section-title">
        <Award /> РЕЖИМ ОБУЧЕНИЯ
      </h2>
      <section className="settings-card surface">
        <div className="setting-row">
          <div>
            <b>Повторение выученных слов</b>
            <small>Добавлять уже выученные слова в ротацию</small>
          </div>
          <button
            className={`switch ${repeatLearnedWords ? "on" : ""}`}
            onClick={() => setRepeatLearnedWords((value) => !value)}
            aria-label="Переключить повторение выученных слов"
            aria-pressed={repeatLearnedWords}
          >
            <i />
          </button>
        </div>

        <div className="setting-divider" />
        <b>Направление карточек</b>
        <div className="choice-list">
          {directionChoices.map((choice) => (
            <button
              className={`choice ${cardDirection === choice.id ? "selected" : ""}`}
              key={choice.id}
              onClick={() => setCardDirection(choice.id)}
            >
              <i />
              <span>
                <b>{choice.title}</b>
                <small>{choice.description}</small>
              </span>
            </button>
          ))}
        </div>
      </section>

      <h2 className="settings-section-title">
        <Palette /> ОФОРМЛЕНИЕ
      </h2>
      <section className="settings-card surface">
        <b>Тема интерфейса</b>
        <div className="theme-options">
          <button className={theme === "light" ? "selected" : ""} onClick={() => setTheme("light")}>
            <Sun /> Светлая
          </button>
          <button className={theme === "dark" ? "selected" : ""} onClick={() => setTheme("dark")}>
            <Moon /> Тёмная
          </button>
          <button
            className={theme === "system" ? "selected" : ""}
            onClick={() => setTheme("system")}
          >
            <Monitor /> Системная
          </button>
        </div>
      </section>

      <h2 className="settings-section-title danger-title">
        <Shield /> АККАУНТ И ДАННЫЕ
      </h2>
      <section className="settings-card surface">
        <button className="reset-action" onClick={handleResetProgress}>
          <RefreshCw /> Сбросить прогресс словаря
        </button>
        <button className="logout-action" onClick={handleLogout}>
          <LogOut /> Выйти из аккаунта
        </button>
      </section>

      <p className="version">T-English • Демонстрационная версия</p>
    </main>
  );
}
