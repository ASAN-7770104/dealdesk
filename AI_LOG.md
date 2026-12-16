# AI Log — DealDesk

Tool used by Alim: **Claude Code** (model Claude Opus 5.5) working as a coding agent inside the
project folder. It wrote code, ran the app against a temporary local MongoDB and checked pages
with `curl` and a browser. Prompts below are the real prompts (most were written in Russian; the
original text is quoted, with a short English translation).

Entries marked **AI error** describe output that was wrong, insecure or poor and how it was fixed.

---

## Alim Aitmagambetov

### Entry 1 — 2026-12-13 — Alim
- Tool: Claude Code
- Goal: choose a project idea that fits the requirements PDF
- Prompt: "отдельно папку сделай для группового проекта (в web-2), задание в документе. Твоя задача сейчас предложить идею проекта…" and then "Предложи идеи связанные с бизнесом" (make a folder, read the PDF, suggest project ideas; then: business-related ideas)
- Output used: `IDEAS.md` (5 general + 5 business ideas), chosen idea: DealDesk mini-CRM
- How it was checked: each idea was compared with the minimum requirements (3 models, 2 linked with `ref`, CRUD on 2 models, search/sort/pagination)
- Changes made: none, the idea was chosen as proposed

### Entry 2 — 2026-12-13 — Alim
- Tool: Claude Code
- Goal: Week 15 plan: description, user stories, database diagram, work split
- Prompt: "DealDesk (CRM)"
- Output used: `PLAN.md`, `dealdesk-db.drawio`
- How it was checked: the diagram fields were compared with the planned validation rules (required, min/max, enum, match, unique)
- Changes made: none at this step; the `owner → User` field was added to the model later (entry 10)

### Entry 3 — 2026-12-13 — Alim
- Tool: Claude Code
- Goal: MVC skeleton: `app.js`, `config/db.js`, models, partials, 404/error pages, `seed.js`
- Prompt: "Да, делай каркас" (yes, build the skeleton)
- Output used: `app.js`, `config/db.js`, `models/*.js`, `views/partials/*`, `middleware/errorHandler.js`, `seed.js`
- How it was checked: started a temporary MongoDB, ran `node seed.js` (15 clients, 20 deals, 20 activities), opened `/` (200) and an unknown URL (404)
- Changes made: none needed at this step

### Entry 4 — 2026-12-13 — Alim — **AI error**
- Tool: Claude Code
- Goal: full CRUD for clients with search, filter, sorting and pagination
- Prompt: "Да, CRUD клиентов" (yes, client CRUD)
- Output used: `controllers/clientController.js`, `routes/clientRoutes.js`, `views/pages/clients/*`
- How it was checked: page 1 = 10 rows, page 2 = 5; search "coffee" = 1; search with `(*` does not crash; empty form shows 5 errors with status 400; duplicate email shows a clear message; update and delete work
- Problem found: the update used `findByIdAndUpdate(..., { new: true })`. Mongoose 9 printed a warning that the `new` option is deprecated.
- Changes made: replaced with `returnDocument: "after"`; kept `runValidators: true`, because update queries skip schema validation without it
- Lesson: validators run on `save()` but not on update queries unless `runValidators` is set

### Entry 5 — 2026-12-13 — Alim — **AI error**
- Tool: Claude Code
- Goal: CRUD for activities (calls, meetings, tasks) linked to deals, with nested `populate()`
- Prompt: "Да, Activity"
- Output used: `controllers/activityController.js`, `routes/activityRoutes.js`, `views/pages/activities/*`, `views/partials/activityList.ejs`
- How it was checked: deleting an activity from its own page (a delete form without input fields)
- Problem found: the server answered **500**: `Cannot read properties of undefined (reading 'returnTo')`. In Express 5 `req.body` is `undefined` when the request has no form fields.
- Changes made: added a middleware in `app.js` that sets `req.body ??= {}`, so every controller can read `req.body` safely; delete then answered 302 and a second delete answered 404

### Entry 6 — 2026-12-13 — Alim — **AI error**
- Tool: Claude Code
- Goal: validate the activity form (schema rules + check that the chosen deal exists)
- Prompt: same as entry 5
- Problem found: the first version used `new Activity(data).validateSync()`, which Mongoose 9 marks as deprecated ("will be removed in Mongoose 10")
- Changes made: replaced with `await new Activity(data).validate()` inside `try/catch` (helper `validateActivity`)
- How it was checked: invalid deal id, unknown type and empty date show three errors at once; a broken date shows "Invalid dueDate"

### Entry 7 — 2026-12-13 — Alim — **AI error (poor output)**
- Tool: Claude Code
- Goal: sample data that shows every feature in the demo
- Problem found: in the seed every past activity was already done, so the "Overdue" filter was always empty and could not be shown in the demo
- Changes made: one activity in `seed.js` now has a due date 4 days ago and is not done; the filter shows 1 result

### Entry 8 — 2026-12-13 — Alim
- Tool: Claude Code
- Goal: public API through Axios: convert deal amounts between KZT, USD and EUR
- Prompt: "Да, Axios"
- Output used: `services/currencyService.js` (open.er-api.com, no key), totals on the client page
- How it was checked: correct total by hand (1,500,000 KZT + 20,000 USD = 10,907,338 KZT); no connection, a 404 answer and a timeout (server that never answers, 1 s timeout) all show a warning and the page still answers 200
- Changes made: none; rates are cached for one hour because the API updates once per day

### Entry 9 — 2026-12-13 — Alim — **AI error**
- Tool: Claude Code
- Goal: registration and login with bcrypt, sessions in MongoDB and roles (admin, manager)
- Prompt: "Сделай авторизацию с ролями" (add authorization with roles)
- Output used: `models/User.js`, `middleware/auth.js`, `controllers/authController.js`, `routes/authRoutes.js`
- How it was checked: guest is redirected to login; wrong password gives 401; manager gets 403 on client delete; `role=admin` added to the register form is ignored; password stored only as a bcrypt hash; session survives a server restart; `next=//evil.com` redirects to `/`
- Problem found: the login rate limiter (10 attempts / 15 min) also counted **successful** logins, so logging in a few times during the demo could block us
- Changes made: added `skipSuccessfulRequests: true`; 12 correct logins now pass, the 11th wrong one gets 429

### Entry 10 — 2026-12-13 — Alim
- Tool: Claude Code
- Goal: CRUD for deals (title, client, amount, currency, stage, close date, owner)
- Prompt: "Да, сделай CRUD сделок" (yes, make deal CRUD)
- Output used: `controllers/dealController.js`, `routes/dealRoutes.js`, `views/pages/deals/*`; the same helpers that were copied in three controllers were moved to `utils/forms.js`
- How it was checked: 20 deals = 2 pages; stage, currency and title filters; "abc" as amount shows "Invalid amount"; owner comes from the session even if the form sends another `owner`; deleting a deal also deletes its activities
- Changes made: added `owner` (ref User) to the Deal model and to the seed

### Entry 11 — 2026-12-13 — Alim
- Tool: Claude Code
- Goal: dashboard with the sum of deals per pipeline stage
- Prompt: "делай" (go ahead, after the dashboard was proposed)
- Output used: `controllers/homeController.js` (`Deal.aggregate` with `$group` by stage and currency), `views/pages/home.ejs`
- How it was checked: sums per stage compared with an independent calculation in `mongosh` with the same rates — all five stages matched; without rates each currency is shown separately instead of a wrong total
- Changes made: none

### Entry 12 — 2026-12-13 — Alim — **AI error (security)**
- Tool: Claude Code (with Mobbin screens of a kanban app for design reference)
- Goal: kanban board of deals by stage with drag and drop, new visual style
- Prompt: "возьми коннектор Mobbin, возьми дизайн Trello и примени его на этом проекте. Я еще хочу видеть стадии как board" (use Mobbin, take Trello-like design, show stages as a board)
- Output used: `views/pages/deals/board.ejs`, `public/js/board.js`, `PATCH /deals/:id/stage`, new `style.css`
- Problem found: when the session had expired, `requireLogin` answered the board's `fetch()` with a redirect to `/login`. `fetch` follows redirects, got the login page with status 200, and the card looked moved although nothing was saved.
- Changes made: `requireLogin` answers JSON requests with **401**; `board.js` also treats `response.redirected` as an error and moves the card back
- How it was checked: guest PATCH returns 401; a real drag from Lead to Negotiation was saved in the database and the column total updated correctly

### Entry 13 — 2026-12-13 — Alim — **AI error**
- Tool: Claude Code
- Goal: remove shadows and borders, use the blue background on every page
- Prompt: "убери тени и бордеры/линии, а также фон одинаковый везде (синий как в deals)" (remove shadows and borders/lines, same blue background everywhere)
- Problem found: the CSS selector for white text on the blue background (`main > section > .muted`) also matched the note inside the white pipeline card on the dashboard — white text on a white card. A grey industry label on the client page was also almost invisible on blue.
- Changes made: removed that selector; labels in the page heading get a white background; activities became separate white cards instead of a grey list with visible gaps
- How it was checked: screenshots of dashboard, board, deals table, activities, client page and deal form

---

## Student 2

Tool used: **Claude Code** (model Claude Opus 5.5). It read the repository and the requirements,
wrote the code and tested it on a local MongoDB. The prompts are real, quoted in Russian with a
translation. All of this work was done on 16 December.

### Entry 14 — 2026-12-16 — Student 2
- Tool: Claude Code
- Goal: find out what is missing before the submission
- Prompt: the repository link + "просмотри", then the requirements PDF + "просмотри что можно придумать и как лучше доработать или и так 100 баллов?" (look through it; what can be improved, or is it already 100 points?)
- Output used: a list of gaps: no deal pages (links led to 404), a dashboard with only three counters, an unfinished README
- How it was checked: file list and Git history compared with every point of the PDF

### Entry 15 — 2026-12-16 — Student 2 — **AI error**
- Tool: Claude Code
- Goal: deal CRUD, board with drag and drop, dashboard, JSON API
- Prompt: "Предложи уже полностью готовый вариант" (make a completely finished version)
- Output used: `controllers/dealController.js`, `controllers/apiController.js`, `services/dealService.js`, `services/pipelineService.js`, `views/pages/deals/*`, `public/js/board.js`
- How it was checked: 61 automatic requests against the running app: create, edit, move, delete, six errors in one form, wrong ids, unknown sort keys, broken JSON, guest and manager rights
- Problem found: in a real mouse test a card dropped near the bottom of a short column was not moved, because columns were only as tall as their cards
- Changes made: all columns have the same height (`align-items: stretch`); the same drop then worked and was saved

### Entry 16 — 2026-12-16 — Student 2 — **AI error (security)**
- Tool: Claude Code
- Goal: review of the code written earlier with AI
- Problem found: `safeReturnTo()` blocked `//evil.com` but not `/\evil.com`, which browsers read the same way. The old version answered a login with `Location: /\evil.com`.
- Changes made: the address is parsed with `new URL()` and its origin is compared with our own
- How it was checked: the same login request on the old and the new version; the new one redirects to `/`

### Entry 17 — 2026-12-16 — Student 2 — **AI error**
- Tool: Claude Code
- Goal: error page for a broken request
- Problem found: an error that happened before the session was loaded (for example a form larger than 100 KB) crashed the error page itself: `currentUser is not defined`, and the user saw a technical stack trace
- Changes made: the values every view needs are set in the first middleware in `app.js`; broken requests get their own message
- How it was checked: a 150 KB form on the old version showed the stack trace, a 200 KB form on the new one shows our error page with status 413

### Entry 18 — 2026-12-16 — Student 2 — **AI error**
- Tool: Claude Code
- Goal: correct "overdue" mark
- Problem found: a date from the form is saved as midnight, and the old code compared it with the current time, so an activity due today was already overdue
- Changes made: `utils/dates.js` compares with the start of today; used in the filter, the lists and the dashboard
- How it was checked: an activity with today's date is shown as open

### Entry 19 — 2026-12-16 — Student 2
- Tool: Claude Code
- Goal: new visual style and smooth transitions
- Prompt: "Что можно улучшить по дизайну и сделать так чтобы было плавно" (what can be improved in the design, make it smooth), then a link to a site of my own project as a style reference
- Output used: `public/css/style.css`, `public/js/ui.js`, `public/js/confirm.js`, `public/js/activities.js`, `public/js/dashboard.js`
- How it was checked: screenshots on a computer and at 375 px width; no page scrolls sideways; animations are off when the system asks for reduced motion
- Changes made: the thick scrollbars inside board columns were replaced with thin ones

### Entry 20 — 2026-12-16 — Student 2 — **AI error (poor output)**
- Tool: Claude Code
- Goal: logo
- Prompt: "Пусть это будет лого" (let this be the logo) with an advertising picture of a hand holding a phone handset
- Output used: `public/img/logo.svg`, `public/img/logo-small.svg`
- Problem found: the picture belongs to another company, so it could not be used. The first drawing made instead looked like a bean, not like a phone.
- Changes made: an own vector drawing of the same idea; the handset got two clear cups, a white outline and a full fist; a version without dots is used for small sizes
- How it was checked: rendered at 420, 200, 34 and 16 pixels
