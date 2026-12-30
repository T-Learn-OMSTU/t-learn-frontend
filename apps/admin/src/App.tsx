import { Link, Route, Routes } from "react-router-dom";

function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-6 py-10">
      <header className="flex items-center justify-between">
        <p className="text-sm font-semibold tracking-wide text-slate-500">T-PRACTICUM</p>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
          Admin Panel
        </span>
      </header>
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold tracking-widest text-slate-500">
          ПОДГОТОВИТЕЛЬНЫЙ КАРКАС
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Панель администрирования</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Здесь будут управление словарями, просмотр пользователей и статистики.
        </p>
        <nav className="mt-6 flex flex-wrap gap-3">
          <Link
            className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium"
            to="/vocabularies"
          >
            Словари
          </Link>
          <Link
            className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium"
            to="/users"
          >
            Пользователи
          </Link>
          <Link
            className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium"
            to="/statistics"
          >
            Статистика
          </Link>
        </nav>
      </section>
    </main>
  );
}
function Placeholder({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <Link to="/">← На главную</Link>
      <h1 className="mt-6 text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-slate-600">
        Экран-заготовка. Реализация будет добавлена отдельной задачей.
      </p>
    </main>
  );
}
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/vocabularies" element={<Placeholder title="Словари" />} />
      <Route path="/users" element={<Placeholder title="Пользователи" />} />
      <Route path="/statistics" element={<Placeholder title="Статистика" />} />
      <Route path="*" element={<Placeholder title="Страница не найдена" />} />
    </Routes>
  );
}
