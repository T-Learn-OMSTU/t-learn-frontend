import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, UserRound, GraduationCap, ChartNoAxesColumn, SlidersHorizontal } from "lucide-react";

export type PageContext = {
  showDemoNotice: () => void;
};

const DEMO_NOTICE = "Демонстрационная функция — Backend пока не подключён";

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");
  const activePage = location.pathname;
  const pageTitle =
    activePage === "/statistics"
      ? "Статистика"
      : activePage === "/settings"
        ? "Настройки"
        : "Обучение";

  function showDemoNotice() {
    setNotice(DEMO_NOTICE);
  }

  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  return (
    <div className="app-shell">
      {notice && (
        <div className="demo-notice" role="status">
          {notice}
        </div>
      )}
      <header className="app-header">
        <div className="brand-mark">T</div>
        <h1>{pageTitle}</h1>
        <button className="icon-button" aria-label="Уведомления">
          <Bell size={25} />
        </button>
        <button className="profile-button" aria-label="Профиль">
          <UserRound size={25} />
        </button>
      </header>
      <Outlet context={{ showDemoNotice } satisfies PageContext} />
      <nav className="bottom-nav" aria-label="Основная навигация">
        <button
          className={activePage === "/learn" ? "nav-item active" : "nav-item"}
          onClick={() => navigate("/learn")}
        >
          <GraduationCap />
          <span>Обучение</span>
        </button>
        <button
          className={activePage === "/statistics" ? "nav-item active" : "nav-item"}
          onClick={() => navigate("/statistics")}
        >
          <ChartNoAxesColumn />
          <span>Статистика</span>
        </button>
        <button
          className={activePage === "/settings" ? "nav-item active" : "nav-item"}
          onClick={() => navigate("/settings")}
        >
          <SlidersHorizontal />
          <span>Настройки</span>
        </button>
      </nav>
    </div>
  );
}
