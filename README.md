# T-Practicum — frontend starter

Стартовая структура для двух frontend-приложений проекта: пользовательского Web App и Admin Panel.
Это подготовительный каркас, а не реализация бизнес-функциональности и не готовый API-клиент.

## Состав

- `apps/web` — пользовательское приложение.
- `apps/admin` — административная панель.
- `packages/shared` — общие типы и утилиты.
- pnpm workspaces — управление монорепозиторием.
- React + TypeScript + Vite.
- Tailwind CSS v4 через Vite plugin.
- React Router, TanStack Query, Zustand, React Hook Form, Zod.
- Recharts и SheetJS (`xlsx`) подключены там, где нужны.

## Требования

- Node.js 20.19+ или 22.12+.
- pnpm 10+.
- VS Code (рекомендуются расширения ESLint, Prettier, Tailwind CSS IntelliSense).

## Запуск в VS Code

Открой папку `t-practicum-frontend-starter` в VS Code: **File → Open Folder**.

В терминале VS Code выполни:

```bash
pnpm install
pnpm dev:web
```

Web App откроется на `http://localhost:5173`.

Для админки во втором терминале:

```bash
pnpm dev:admin
```

Admin Panel откроется на `http://localhost:5174`.

Проверка:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Переменные окружения

В каждой app-папке есть `.env.example`. Скопируй его в `.env.local` при появлении адреса backend API.
Пока API URL не предоставлен, приложения работают без сетевых запросов.

## Что пока намеренно не реализовано

- реальные API endpoints и авторизация — нужны контракт backend/OpenAPI и согласование;
- алгоритм интервального повторения — требования содержат расхождение: заявлено 8 подтверждений, но перечислено 6 интервалов;
- хранение токена и синхронизация прогресса;
- бизнес-логика словарей и статистики;
- точное воспроизведение SVG-макетов;
- shadcn/ui components — Tailwind подключён; базовую конфигурацию shadcn/ui следует инициализировать после подтверждения версии/путей и токенов дизайна командой.

Не добавляй реальные секреты в `.env` и не коммить `.env.local`.
