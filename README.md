# SKZI

Пустой full stack проект со стеком как в aero:

- **frontend** — React 19 + TypeScript + Vite + Tailwind CSS 4 + Redux Toolkit (RTK Query) + React Router, раздаётся через Nginx
- **backend** — Node.js + Express + Prisma
- **БД** — PostgreSQL 15
- Docker Compose

## Порты

| Сервис | Порт на хосте |
|---|---|
| Frontend (nginx) | 8085 |
| Backend (Express) | 3004 |
| PostgreSQL | 5437 |

Меняются в `.env`.

## Запуск

```
copy .env.example .env
docker-compose up -d --build
```

- http://localhost:8085 — сайт
- http://localhost:3004/api/health — проверка backend и БД

npm в Docker собирает с выключенным strict-ssl и повторами загрузок (корпоративная TLS-инспекция).

**Если npm все равно не проходит:** `download-prebuilt.bat` — сайт берется готовым из `frontend/dist`, пакеты backend скачиваются из [релиза images](https://github.com/p1ndoska/skzi/releases/tag/images), сборка идет без сети. После изменений в коде (в облаке): `scripts/make-prebuilt.sh`, закоммитить `frontend/dist` и `prebuilt.txt`, новый архив загрузить в релиз `images`.

## Вход

При первом запуске создаётся администратор по умолчанию из `.env` (`INITIAL_ADMIN_EMAIL` / `INITIAL_ADMIN_PASSWORD`, по умолчанию `admin@skzi.local` / `admin123`). При первом входе система требует сменить пароль (минимум 12 символов, заглавная и строчная латинские буквы, цифра). Далее пароль необходимо менять не реже раза в 2 месяца (принудительно по истечении срока, по желанию — чаще через кнопку «Сменить пароль»). Авторизация на JWT + bcrypt.

Движки Prisma и корпоративные сертификаты — см. `backend/prisma-engines/README.txt` и `backend/certs/README.txt`.
