import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, ChartNoAxesColumn, GraduationCap, SlidersHorizontal, UserRound } from "lucide-react";
import { useUiStore } from "@/shared/store/uiStore";

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const notice = useUiStore((state) => state.notice);
  const clearNotice = useUiStore((state) => state.clearNotice);

  const activePage = location.pathname;
  const pageTitle =
    activePage === "/statistics"
      ? "Статистика"
      : activePage === "/settings"
        ? "Настройки"
        : "Обучение";

  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => clearNotice(), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [notice, clearNotice]);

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
      <Outlet />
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
