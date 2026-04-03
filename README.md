## NCEU test app (Tasks)

Приложение для управления задачами с mock-backend на **JSON Server**. Клиент на **Next.js (App Router)** и **React**; маршруты — `app/**/page.tsx`, навигация через `next/navigation` (без `react-router-dom`).

### Стек

- **Next.js** (App Router)
- **React** + **TypeScript**
- **MUI** (`@mui/material`, Emotion), `@mui/material-nextjs` для App Router
- **react-hook-form** + **zod** + `@hookform/resolvers`
- **Redux Toolkit** + **RTK Query** (`app/store/api.ts`)
- **json-server** — REST поверх `db.json`
- **Vitest** + **Testing Library** — тесты в `tests/`

### Переменные окружения

Скопируйте `.env.example` в `.env.local` и при необходимости измените URL API:

| Переменная | Назначение |
|------------|------------|
| `NEXT_PUBLIC_API_URL` | Базовый URL бэкенда (без завершающего `/`). По умолчанию `http://localhost:3001`. |

### Данные (`db.json`)

JSON Server читает `db.json` и отдаёт сущности `tasks` и `tags`.

#### `tasks`

```ts
{
  id: string;
  title: string;
  description?: string;
  status: "todo" | "inProgress" | "done";
  priority: "low" | "medium" | "high";
  deadline: string; // "YYYY-MM-DD"
  tags: string[];   // id тегов
  createdAt: string;
  updatedAt: string;
}
```

#### `tags`

```ts
{
  id: string;
  name: string;
}
```

### Запуск

Нужны **два процесса**: API (порт **3001**) и Next (порт **3000**).

1. Mock API:

```bash
npm run api
```

Сервер: `http://localhost:3001` (watch на изменения `db.json`).

2. Фронтенд:

```bash
npm run dev
```

Приложение: `http://localhost:3000`.

Сборка и прод:

```bash
npm run build
npm start
```

### Тесты

```bash
npm test        # один прогон
npm run test:watch  # watch-режим
```

Тесты лежат в `tests/` (хуки, утилиты, отдельные компоненты). Исходники импортируются через алиас `@/`.

### API списка задач (RTK Query → json-server)

Фронт формирует запрос к `/tasks` с параметрами пагинации (`_page`, `_limit`), сортировки (`_sort`, `_order`), фильтров по статусу/приоритету (`status`, `priority`), поиска по заголовку (`title_like`).

Фильтр по тегам: для каждого id тега добавляется параметр **`tags_like=<id>`** — так ведёт себя [json-server](https://github.com/typicode/json-server) для поля-массива (`tags` приводится к строке и проверяется регулярным выражением). Несколько `tags_like` в одном запросе дают **объединение по ИЛИ** (задача подходит, если совпадает любой из выбранных тегов). Для продакшен-API при замене json-server контракт запроса можно изменить на стороне бэкенда.

### Архитектура (кратко)

| Слой | Что |
|------|-----|
| **Роутинг** | Next.js App Router: `app/**/page.tsx`, `next/link`, `useRouter`, `useParams`. |
| **Состояние сервера** | RTK Query в [`app/store/api.ts`](app/store/api.ts): задачи (список с фильтрами/пагинацией, одна задача), теги, CRUD и PATCH статуса/приоритета. |
| **Redux** | [`app/store/store.ts`](app/store/store.ts) — reducer и middleware API. |
| **UI** | [`app/layout.tsx`](app/layout.tsx) — Redux, MUI, кэш MUI для Next, алерты. |
| **Обработка ошибок** | [`app/error.tsx`](app/error.tsx), [`app/not-found.tsx`](app/not-found.tsx), [`app/global-error.tsx`](app/global-error.tsx) — границы ошибок App Router. |
| **Страницы** | Список — [`app/page.tsx`](app/page.tsx). Детали — [`app/task/[id]/page.tsx`](app/task/[id]/page.tsx). Создание/редактирование — [`app/task/new/page.tsx`](app/task/new/page.tsx), [`app/task/[id]/edit/page.tsx`](app/task/[id]/edit/page.tsx) + [`app/task/task-form.tsx`](app/task/task-form.tsx). |
| **Компоненты** | [`app/components/`](app/components/) |
| **Общая логика** | [`app/shared/`](app/shared/) — константы, хуки (`lib/`, cookies, дедлайны). |
| **Типы** | [`app/entities/types.ts`](app/entities/types.ts) |

Эндпоинты RTK Query: `useGetTasksQuery`, `useGetTaskByIdQuery`, `useCreateTaskMutation`, `useUpdateTaskMutation`, `useDeleteTaskMutation`, `useUpdateTaskStatusMutation`, `useUpdateTaskPriorityMutation`, `useGetTagsQuery`, `useCreateTagMutation`.

### Соответствие тестовому заданию (функционально)

- CRUD задач, быстрые PATCH статуса и приоритета.
- Главная: карточки, просрочка, фильтры по статусу/приоритету/тегам, поиск, сортировка, пагинация; клик по тегу на карточке добавляет в фильтр.
- Страница задачи: детали, удаление с подтверждением, редактирование.
- Форма: `react-hook-form` + `zod`, поля по ТЗ; теги через Autocomplete с созданием новых.

### Отличия от формулировок PDF (согласованные)

**Роутинг**  
В ТЗ указан **React Router v6**. В проекте используется **Next.js App Router**; `react-router-dom` не подключён.
