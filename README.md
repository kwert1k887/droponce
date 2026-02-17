# droponce

файлообменник без регистрации, без базы данных, без логов. залил файл — получил ссылку — ссылка сработала один раз и всё, файла больше нет нигде.

делал для себя, устал от того что все файлообменники либо хранят файлы вечно либо требуют аккаунт.

---

## стек

- **bun + hono** — бэкенд
- **vite + vue 3 + typescript** — фронтенд
- **pinia** — стейт
- никакой базы данных, всё в Map в памяти процесса

---

## как запустить

нужен [bun](https://bun.sh) и node.js

```bash
# бэкенд
cd backend
bun install
bun run dev       # localhost:3001

# фронтенд (другой терминал)
cd frontend
npm install
npm run dev       # localhost:5173
```

создай `backend/.env`:
```
PORT=3001
FRONTEND_URL=http://localhost:5173
```

на проде через докер:
```bash
docker compose up -d --build
```

---

## структура

```
droponce/
├── backend/
│   └── src/
│       ├── index.ts              # точка входа, hono app, cors, middleware
│       ├── routes/
│       │   ├── upload.ts         # POST /api/upload
│       │   └── file.ts           # GET /api/file/:token и /api/file/download/:token
│       ├── services/
│       │   ├── store.ts          # Map<token, FileRecord> — всё хранилище
│       │   └── fileService.ts    # запись/чтение/удаление файлов с диска
│       └── jobs/
│           └── cleanup.ts        # каждую минуту удаляет просроченные файлы
│
└── frontend/
    └── src/
        ├── views/
        │   ├── UploadView.vue    # главная, drag&drop, выбор режима
        │   ├── DownloadView.vue  # страница скачивания с таймером
        │   └── NotFoundView.vue  # если файл уже скачали или истёк
        ├── stores/
        │   └── upload.ts         # pinia, прогресс загрузки, результат
        ├── api/
        │   └── index.ts          # axios клиент, типы, formatBytes
        └── router/
            └── index.ts
```

---

## api

```
POST /api/upload
  multipart/form-data: { file, mode: "once"|"timed", ttl?: number (минуты) }
  ← { token, url, mode, expiresAt, filename, size }

GET /api/file/:token
  ← { filename, size, mimetype, mode, expiresAt, secondsLeft }
  ← 404 если уже скачан или истёк

GET /api/file/download/:token
  ← бинарный файл (после отдачи — удаляется с диска)
  ← 404 если недоступен

GET /api/health
  ← { ok: true }
```

---

## как удаляются файлы

два режима при загрузке:

- **once** — как только кто-то скачал, файл удаляется сразу. в map делается `delete(token)` до первого await, так что если два человека одновременно нажмут скачать — второй получит 404. js однопоточный, race condition невозможен.

- **timed** — живёт N минут. cron раз в минуту проверяет просроченные записи и удаляет файл с диска + запись из map.

при рестарте сервера map очищается сам собой (память), а `cleanupOrphansOnStart()` при старте удаляет всё что осталось в папке uploads. так что никаких потеряшек.

---

## переменные окружения (backend)

| переменная | дефолт | что делает |
|---|---|---|
| PORT | 3001 | порт сервера |
| FRONTEND_URL | http://localhost:5173 | cors origin и базовый url для ссылок |
| NODE_ENV | development | режим |