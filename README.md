## NCEU test app (Tasks)

Одностраничное приложение для управления задачами с mock-backend на JSON Server. Клиентская часть на **Next.js (App Router)** и **React**; навигация между экранами — через файловый роутинг Next (`app/**/page.tsx`) и `next/navigation`, без `react-router-dom`.

### Стек

- **Next.js**
- **React** + **TypeScript**
- **MUI** (`@mui/material`, Emotion)
- **react-hook-form** + **zod** + `@hookform/resolvers`
- **Redux Toolkit** + **RTK Query** (`app/store/api.ts`)
- **json-server** — REST API поверх `db.json`
- **react-redux** — провайдер store в `app/providers.tsx`

### Данные (`db.json`)

JSON Server читает `db.json` и отдаёт две сущности.

#### `tasks`

```ts
{
  id: string;
  title: string;
  description?: string;
  status: "todo" | "inProgress" | "done";
  // Числа 1–3: удобно сортировать по приоритету; в UI — High / Medium / Low (см. «Отличия от ТЗ»)
  priority: 1 | 2 | 3;
  deadline: string; // "YYYY-MM-DD"
  tags: string[]; // id тегов
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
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

Нужны **два процесса**: API (порт 3001) и Next (порт 3000).

1. Mock-backend:

```bash
npm run dev:api
```

Сервер: `http://localhost:3001`.

2. Фронтенд:

```bash
npm run dev
```

Приложение: `http://localhost:3000`.

Сборка продакшена:

```bash
npm run build
npm start
```

### Архитектура (кратко)

| Слой | Что |
|------|-----|
| **Роутинг** | Next.js App Router: маршруты = дерево `app/**/page.tsx`. Навигация: `next/link`, `useRouter()` из `next/navigation`. |
| **Состояние сервера** | RTK Query в [`app/store/api.ts`](app/store/api.ts): задачи (список с фильтрами/пагинацией, одна задача), теги, мутации CRUD и отдельные PATCH для status/priority. |
| **Redux** | [`app/store/store.ts`](app/store/store.ts) — подключение `api` reducer и middleware. |
| **UI** | [`app/layout.tsx`](app/layout.tsx) — провайдеры (Redux, MUI, кэш MUI для Next, алерты). |
| **Страницы** | Список задач — [`app/page.tsx`](app/page.tsx). Детали — [`app/task/[id]/page.tsx`](app/task/[id]/page.tsx). Создание/редактирование — [`app/task/new/page.tsx`](app/task/new/page.tsx), [`app/task/[id]/edit/page.tsx`](app/task/[id]/edit/page.tsx) + общая форма [`app/task/task-form.tsx`](app/task/task-form.tsx). |
| **Компоненты** | [`app/components/`](app/components/) — карточки, breadcrumbs, алерты и т.д. |
| **Типы** | [`app/entities/types.ts`](app/entities/types.ts) |

Эндпоинты RTK Query (основные): `useGetTasksQuery`, `useGetTaskByIdQuery`, `useCreateTaskMutation`, `useUpdateTaskMutation`, `useDeleteTaskMutation`, `useUpdateTaskStatusMutation`, `useUpdateTaskPriorityMutation`, `useGetTagsQuery`, `useCreateTagMutation`.

### Соответствие тестовому заданию (функционально)

- CRUD задач, отдельные PATCH для статуса (и приоритета в UI).
- Главная: карточки, просрочка, быстрый статус, переход на задачу, фильтр по клику на тег, фильтры/поиск/сортировка/пагинация.
- Страница задачи: детали, удаление с подтверждением, переход к редактированию.
- Форма: `react-hook-form` + `zod`, поля по ТЗ; теги через Autocomplete с созданием новых.

### Отличия от формулировок PDF (согласованные / зафиксированные)

1. **Роутинг**  
   В ТЗ указан **React Router v6**. В проекте используется **Next.js App Router** (`app/`, динамические сегменты `[id]`, `next/link`, `useRouter`, `useParams`). Пакет `react-router-dom` не используется.

2. **`priority` в модели данных**  
   В PDF — строки `'low' | 'medium' | 'high'`. В проекте приоритет хранится как **`1 | 2 | 3`**, чтобы **удобно сортировать по приоритету** (числовой порядок = порядок важности: 1 — High, 2 — Medium, 3 — Low). В UI подписи остаются текстовыми. При необходимости строгого совпадения с PDF можно заменить формат в данных и миграцией `db.json`.
