import { Link, Route, Routes } from 'react-router-dom';

function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-6 px-5 py-10">
      <header className="flex items-center justify-between">
        <p className="text-sm font-semibold tracking-wide text-slate-500">T-PRACTICUM</p>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">Web App</span>
      </header>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold tracking-widest text-slate-500">ПОДГОТОВИТЕЛЬНЫЙ КАРКАС</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Обучение английскому</h1>
        <p className="mt-3 text-slate-600">Здесь будет основной экран обучения со словами и карточками повторения.</p>
        <div className="mt-6 flex gap-3">
          <Link className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white" to="/login">Авторизация</Link>
          <Link className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium" to="/settings">Настройки</Link>
        </div>
      </section>
      <p className="text-xs text-slate-500">Реальные данные появятся после согласования API-контракта с backend.</p>
    </main>
  );
}
function Placeholder({ title }: { title: string }) {
  return <main className="mx-auto max-w-xl p-8"><Link to="/">← На главную</Link><h1 className="mt-6 text-2xl font-semibold">{title}</h1><p className="mt-2 text-slate-600">Экран-заготовка. Бизнес-логика ещё не подключена.</p></main>;
}
export default function App() {
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Placeholder title="Вход по рабочей почте" />} />
    <Route path="/verify" element={<Placeholder title="Подтверждение кода" />} />
    <Route path="/statistics" element={<Placeholder title="Статистика" />} />
    <Route path="/settings" element={<Placeholder title="Настройки" />} />
    <Route path="*" element={<Placeholder title="Страница не найдена" />} />
  </Routes>;
}
