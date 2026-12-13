# Group Project — идеи

Стек обязателен: EJS + Express + MongoDB/Mongoose + dotenv, MVC.
Минимум: 3 модели (2 связаны `ref` + `populate()`), полный CRUD на 2 моделях
(по одной на каждого участника), поиск + сортировка по 2 полям + пагинация
(`skip`/`limit`) в MongoDB, 6+ EJS-страниц, seed на 15+ документов.
Бонус (до +5): auth с ролями (+2), Axios к публичному API (+1), REST JSON (+1),
deploy (+1), multer (+1).

Стиль кода как на лекциях: ES modules (`import express from "express"`),
`body-parser`, Axios с `try/catch` (Lecture 12–13), REST-роуты (Lecture 15–16).

---

## 1. AutoLog — журнал обслуживания авто ⭐ рекомендую

Владелец добавляет свои машины и ведёт историю ТО: замена масла, шины,
ремонт, стоимость, пробег. При добавлении машины VIN расшифровывается через
NHTSA vPIC (код уже есть в Individual Project — CarCheck).

- Модели: `User`, `Car` (vin unique + match, year min/max, fuel enum, owner → User),
  `ServiceRecord` (car → Car, type enum, cost min 0, mileage, date).
- Участник A: CRUD `Car`; участник B: CRUD `ServiceRecord`.
- Поиск по марке/модели/описанию работ; сортировка по дате, стоимости, пробегу.
- Бонус: Axios → NHTSA (без ключа), страница статистики «сколько потрачено на машину».

## 2. TripMate — планировщик поездок с погодой

Пользователь создаёт поездки по городам, добавляет активности по дням;
на странице поездки — прогноз через OpenWeatherMap (Lecture 13).

- Модели: `User`, `Trip` (city, dates, budget), `Activity` (trip → Trip, category enum, cost, time).
- A: CRUD `Trip`; B: CRUD `Activity`.
- Поиск по городу/названию; сортировка по дате начала, бюджету.
- Бонус: Axios → OpenWeatherMap (ключ в `.env`).

## 3. GameNight — клуб настольных игр и турниры

Каталог настольных игр клуба, турниры по ним и результаты матчей
с рейтингом игроков.

- Модели: `Player`, `BoardGame` (players min/max, duration, difficulty 1–5),
  `Match` (game → BoardGame, players → [Player], winner → Player, date).
- A: CRUD `BoardGame`; B: CRUD `Match`.
- Поиск по названию игры; сортировка по сложности, дате, числу партий.
- Бонус: Axios → BoardGameGeek XML API (обложки/описание).

## 4. StudySpace — бронирование аудиторий и коворкинга в университете

Студенты бронируют комнаты для учёбы на время; админ управляет комнатами.

- Модели: `User` (role enum student/admin), `Room` (capacity min/max, floor, equipment),
  `Booking` (room → Room, user → User, start/end, purpose).
- A: CRUD `Room`; B: CRUD `Booking` (проверка пересечения времени — хорошая тема для защиты).
- Поиск по названию/оборудованию; сортировка по вместимости, дате.
- Бонус: роли (+2) здесь естественны.

## 5. PlateBook — рецепты на MongoDB (перенос A3)

Платформа рецептов из Assignment 3, но на Mongoose и с отзывами.

- Модели: `User`, `Recipe` (cookTime min, difficulty enum), `Review` (recipe → Recipe, rating 1–5).
- A: CRUD `Recipe`; B: CRUD `Review`.
- Поиск по названию/ингредиенту; сортировка по рейтингу, времени готовки.
- Бонус: Axios → TheMealDB (импорт рецепта).
- Минус: тема частая, высок риск совпасть с другой командой.

---

# Бизнес-идеи

## B1. DealDesk — мини-CRM для малого бизнеса ⭐ рекомендую

Менеджер ведёт клиентов и сделки по воронке: лид → переговоры → оплата → закрыта/проиграна.
К каждой сделке — заметки и задачи (звонок, встреча). Главная страница — сумма сделок по этапам.

- Модели: `Client` (company, email unique + match, industry enum),
  `Deal` (client → Client, amount min 0, stage enum, closeDate), `Activity` (deal → Deal, type enum call/meeting/email, dueDate, done).
- A: CRUD `Client`; B: CRUD `Deal` (+ `Activity`).
- Поиск по компании/названию сделки; сортировка по сумме, дате закрытия; фильтр по этапу.
- Бонус: Axios → курсы валют (open.er-api.com, без ключа) — сумма сделки в KZT/USD; роли manager/admin.

## B2. StockKeeper — складской учёт магазина

Товары, поставщики и движение товара (приход/расход). Остаток пересчитывается
при каждом движении, товары ниже минимума подсвечиваются.

- Модели: `Supplier`, `Product` (sku unique + match, price min 0, quantity, minStock, supplier → Supplier),
  `StockMovement` (product → Product, type enum in/out, qty min 1, date).
- A: CRUD `Product`; B: CRUD `Supplier` + движения.
- Поиск по названию/SKU; сортировка по цене, остатку.
- Для защиты: нельзя списать больше, чем есть на складе (валидация в контроллере).

## B3. InvoiceFlow — счета для фрилансеров и ИП

Клиенты, услуги и счета со статусами draft/sent/paid/overdue; дашборд «сколько не оплачено».

- Модели: `Client`, `Service` (name, rate min 0, unit enum), `Invoice` (client → Client, items → [Service + qty], status enum, dueDate, total).
- A: CRUD `Client` + `Service`; B: CRUD `Invoice`.
- Поиск по номеру/клиенту; сортировка по сумме, сроку оплаты.
- Бонус: Axios → курсы валют; печатная страница счёта.

## B4. ShiftBoard — смены сотрудников кафе/магазина

Менеджер составляет график смен, считается зарплата по часам.

- Модели: `Employee` (position enum, hourlyRate min 0, phone match), `Location`, `Shift` (employee → Employee, location → Location, start, end).
- A: CRUD `Employee`; B: CRUD `Shift` (проверка пересечения смен у одного сотрудника).
- Поиск по имени/должности; сортировка по дате, часам, ставке.

## B5. PitchHub — стартапы и инвесторы

Каталог стартапов (стадия, отрасль, сколько ищут денег) и инвесторов; инвестор
отправляет «интерес» к стартапу.

- Модели: `Startup` (stage enum pre-seed/seed/A, fundingGoal min 0, industry), `Investor` (ticket min/max), `Interest` (startup → Startup, investor → Investor, amount, status enum).
- A: CRUD `Startup`; B: CRUD `Investor` + `Interest`.
- Поиск по названию/отрасли; сортировка по цели финансирования, дате.
- Бонус: multer — логотипы и pitch deck.
