# Деплой на Dokploy + домен `plazma-online-crm.betenya.dev`

Пошаговая инструкция: развернуть весь стек (Postgres + API + Web) на своём сервере через **Dokploy**
и привязать поддомен `plazma-online-crm.betenya.dev` с HTTPS (Let's Encrypt).

## Архитектура на проде

Наружу торчит только **web** (nginx). Он отдаёт SPA и проксирует `/api` на сервис **api** внутри
docker-сети. **api** и **db** снаружи недоступны. TLS и маршрутизацию по домену делает Traefik,
встроенный в Dokploy.

```
Интернет ──HTTPS──> Traefik (Dokploy) ──> web (nginx :80) ──/api──> api (:3000) ──> db (Postgres)
```

Конфигурация деплоя лежит в репозитории: **`docker-compose.dokploy.yml`** (инфраструктура как код).

---

## 0. Предусловия

- Сервер с установленным Dokploy, открытые порты **80** и **443** (нужны Traefik для ACME/HTTPS).
- Публичный IPv4 сервера — назовём его `SERVER_IP` (смотрите в панели хостинга или `curl ifconfig.me` на сервере).
- Доступ к DNS домена `betenya.dev` (ниже — вариант с Vercel).
- Репозиторий `kostyabet/plazma-online-crm` (Dokploy будет собирать образы прямо из него).

---

## 1. DNS: A-запись поддомена

Нужно направить `plazma-online-crm.betenya.dev` на `SERVER_IP`.

### Если DNS домена на Vercel

1. https://vercel.com → **Domains** → `betenya.dev` → вкладка **DNS Records**.
2. **Add Record**:
   - **Type:** `A`
   - **Name:** `plazma-online-crm`  ← только поддомен, без `.betenya.dev`
   - **Value:** `SERVER_IP`
   - **TTL:** `60` (можно оставить по умолчанию)
3. **Save**.

> Это не мешает основному домену/проекту на Vercel — поддомен ведёт на ваш сервер независимо.

### Если DNS в другом месте (Cloudflare / регистратор)

Добавьте такую же A-запись (`plazma-online-crm` → `SERVER_IP`) в их панели.
На **Cloudflare** для первичной выдачи сертификата проще поставить **DNS only** (серое облачко),
иначе HTTP-01 challenge может не пройти; потом при желании включите проксирование.

### Проверка

Через 1–5 минут:

```bash
dig +short plazma-online-crm.betenya.dev    # должен вернуть SERVER_IP
```

---

## 2. Dokploy: создать проект

1. Войдите в Dokploy (`https://<ваш-dokploy>`).
2. **Projects** → **Create Project** → имя, например `plazma-online-crm` → **Create**.

---

## 3. Dokploy: сервис Compose из Git

1. Внутри проекта → **Create Service** → **Compose**.
2. **Provider / Source:** **GitHub** (подключите GitHub-аккаунт, если ещё нет) →
   репозиторий `kostyabet/plazma-online-crm`, ветка `main`.
   - Нет GitHub-интеграции? Выберите **Git** и вставьте URL
     `https://github.com/kostyabet/plazma-online-crm.git`, ветка `main`.
3. **Compose Path / Compose File:** `docker-compose.dokploy.yml`  ← важно, не дефолтный.
4. Сохраните.

---

## 4. Переменные окружения

В сервисе Compose → вкладка **Environment** задайте (минимум — пароль БД):

```
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<придумайте_надёжный_пароль>
POSTGRES_DB=buyer_cabinet
SEED_ON_START=true
```

`SEED_ON_START=true` — при первом старте api применит миграции и засеет учебные заявки. Позже можно
поставить `false`, чтобы не пересеивать на каждом рестарте.

---

## 5. Домен и сертификат в Dokploy (UI)

Домен добавляется в интерфейсе Dokploy — так он сам пропишет Traefik-labels и выпустит сертификат под
вашу конфигурацию (ничего не угадываем).

1. Откройте сервис **Compose** → вкладка **Domains** → **Add Domain**.
2. Заполните:
   - **Host:** `plazma-online-crm.betenya.dev`
   - **Service Name:** `web` ← маршрутизируем на сервис web (nginx)
   - **Container Port / Port:** `80`
   - **Path:** `/`
   - **HTTPS:** включить
   - **Certificate / Provider:** **Let's Encrypt**
3. **Save**. Dokploy допишет роутинг и запросит сертификат (нужно, чтобы DNS из шага 1 уже указывал на
   сервер и порты 80/443 были открыты).

> В `docker-compose.dokploy.yml` специально **нет** routing-labels — чтобы не конфликтовать с тем, что
> добавит UI. Сервис `web` уже подключён к сети `dokploy-network`, этого достаточно для маршрутизации.

### Рядом другой проект на другом домене — не конфликтует

Traefik маршрутизирует **по Host-заголовку**: запрос на `plazma-online-crm.betenya.dev` уходит в наш
`web`, запрос на домен соседнего проекта — в его контейнер. Оба проекта делят порты 80/443 на сервере,
но живут независимо, пока домены разные. Ничего перенастраивать у соседа не нужно.

---

## 6. Deploy

Нажмите **Deploy**. Dokploy склонирует репозиторий, соберёт образы `api` и `web` по Dockerfile и
поднимет три контейнера. Первый билд — несколько минут (ставятся зависимости, собирается фронт).

Следите за логами во вкладке **Deployments / Logs**. Признак успеха в логах `api`:

```
[entrypoint] applying migrations...
[entrypoint] seeding demo data...
Seed завершён: создано заявок — 4
API запущен на http://localhost:3000/api
```

---

## 7. Проверка

Через ~1–2 минуты после деплоя (пока Traefik выпускает сертификат):

- https://plazma-online-crm.betenya.dev/orders/853933 — кабинет с заявкой, итог **131 786 ₽**.
- Кнопка **«Скачать счёт (PDF)»** — скачивает PDF.
- https://plazma-online-crm.betenya.dev/api/health → `{"status":"ok",...}`.

---

## 8. Обновления и версии

- **Авто-деплой при push в `main`:** в сервисе Compose включите **Auto Deploy** (webhook) — Dokploy будет
  пересобирать стек на каждый push. Либо жмите **Redeploy** вручную.
- **Фиксированная версия:** в проекте настроены релизы (`pnpm release:minor` → тег `vX.Y.Z` → GitHub
  Release + образы в GHCR). Если захотите деплоить готовые образы из GHCR вместо сборки из исходников —
  замените в compose `build:` на `image: ghcr.io/kostyabet/plazma-online-crm-<api|web>:<версия>` и
  сделайте пакеты GHCR публичными (или добавьте в Dokploy **Registry** с токеном).

---

## 9. Траблшутинг

- **Сертификат не выпускается / ошибка HTTPS.** Проверьте, что DNS уже указывает на `SERVER_IP`
  (`dig +short ...`), порты 80/443 открыты, а имя certresolver в labels совпадает с настроенным в
  Dokploy Traefik (обычно `letsencrypt`). Если не совпадает — поправьте
  `traefik.http.routers.plazma-web.tls.certresolver=<имя>` или выпустите домен через UI (**Domains**).
- **502 Bad Gateway.** web поднялся раньше api — подождите, пока api пройдёт миграции/seed; проверьте
  логи api. Убедитесь, что nginx проксирует на `http://api:3000` (так и есть в `apps/web/nginx.conf`).
- **api падает на старте.** Чаще всего неверный `DATABASE_URL` или не готова БД. db имеет healthcheck,
  api ждёт его; проверьте переменные окружения.
- **Нет данных / пустая заявка.** Проверьте, что `SEED_ON_START=true` на первом старте.
