# DealDesk

A mini-CRM for small businesses: keep client companies, track deals through the sales
pipeline (lead → negotiation → proposal → won / lost) and plan follow-up activities.

**Team:** Alim Aitmagambetov, _Student 2_ — Web Development II group project.

## Technologies

Node.js, Express 5, EJS, MongoDB + Mongoose, dotenv, body-parser, method-override, Axios,
bcrypt, express-session + connect-mongo, express-rate-limit.

## Setup

```bash
npm install
cp .env.example .env      # then set MONGODB_URI
node seed.js              # loads sample clients, deals and activities
npm start                 # http://localhost:3000
```

`.env` variables:

| Variable | Example |
|----------|---------|
| `PORT` | `3000` |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/dealdesk` |
| `SESSION_SECRET` | any long random string |
| `RATES_API_URL` (optional) | `https://open.er-api.com/v6` |
| `API_TIMEOUT_MS` (optional) | `5000` |

## Test accounts

Created by `node seed.js`:

| Role | Email | Password | Can do |
|------|-------|----------|--------|
| admin | `admin@dealdesk.test` | `Admin12345` | everything, including deleting clients |
| manager | `manager@dealdesk.test` | `Manager12345` | everything except deleting clients |

New accounts from the Register page always get the **manager** role.

## Project structure

```
app.js              Express setup, middleware, routes
config/db.js        MongoDB connection
models/             Client, Deal, Activity (Mongoose schemas)
controllers/        request handling
routes/             Express routers
services/           logic shared by controllers: deals, pipeline totals, exchange rates
middleware/         login and roles, one-time messages, 404 and central error handler
utils/              small helpers: forms, dates, safe redirects
views/partials/     header, nav, footer
views/pages/        pages
public/css/         styles
public/js/          board drag and drop, delete dialog, messages
seed.js             sample data
```

## Features

- **Clients:** create, view, edit and delete; search by company, contact or email; filter by industry; sort; 10 per page
- **Deals:** create, view, edit and delete; search by title or company; filter by stage and currency; sort by close date, amount or title; 10 per page
- **Board:** deals as cards in five stages; drag a card to change its stage, or use the "Move to" form on the deal page (phone and keyboard)
- **Activities:** calls, meetings, emails and tasks linked to a deal; mark as done without a page reload; overdue ones are highlighted
- **Dashboard:** total of every stage in KZT, share of won deals, next activities and deals closing soon
- **Validation:** rules in the Mongoose schemas, messages next to the fields, typed values are kept
- **Errors:** custom 404 and 403 pages, one central error handler, a question before every delete

Bonus:

- **Login with roles:** bcrypt, sessions in MongoDB, only an admin can delete clients
- **Public API through Axios:** exchange rates from open.er-api.com; the pages also work when it is unavailable
- **JSON API** for deals (log in first; errors are also JSON):

| Method | Address | Action |
|--------|---------|--------|
| GET | `/api/deals?q=&stage=&currency=&sort=&page=` | list |
| GET | `/api/deals/:id` | one deal |
| POST | `/api/deals` | create |
| PUT | `/api/deals/:id` | update |
| DELETE | `/api/deals/:id` | delete with its activities |

## Database diagram

Source: `dealdesk-db.drawio`

![Database diagram](docs/database-diagram.png)

## Work split

| Alim Aitmagambetov | _Student 2_ |
|---|---|
| `Client` and `Activity`: models, controllers, routes, views | `Deal`: controller, routes, views, board with drag and drop |
| Login, registration and roles | Dashboard with pipeline totals |
| Exchange rates with Axios | JSON API `/api/deals` |
| Project skeleton, `Deal` and `User` models, seed data, error handler | Visual design, messages, delete dialog |

## Screenshots

Taken on seed data (`node seed.js`), logged in as the admin test user.

| | |
|---|---|
| **Login** ![Login](docs/screenshots/01-login.png) | **Dashboard** — pipeline totals per stage, converted to KZT ![Dashboard](docs/screenshots/02-dashboard.png) |
| **Deals board** — drag a card to change its stage ![Deals board](docs/screenshots/03-deals-board.png) | **Deals table** — search, filters, sort, pagination ![Deals table](docs/screenshots/04-deals-table.png) |
| **Deal page** — amount in other currencies, activities ![Deal page](docs/screenshots/05-deal-details.png) | **Clients list** ![Clients](docs/screenshots/06-clients.png) |
| **Client page** — deals and totals ![Client page](docs/screenshots/07-client-details.png) | **Activities** — overdue ones highlighted ![Activities](docs/screenshots/08-activities.png) |
| **Server-side validation** — errors shown, values kept ![Validation](docs/screenshots/09-validation-errors.png) | **Custom 404 page** ![404](docs/screenshots/10-not-found.png) |

**Mobile (390 px)**

<p>
  <img src="docs/screenshots/11-mobile-board.png" alt="Board on mobile" width="260">
  <img src="docs/screenshots/12-mobile-dashboard.png" alt="Dashboard on mobile" width="260">
</p>

## AI declaration

_Draft. Each member checks their part, corrects it and signs._

- **Tools:** Claude Code (Claude Opus 5.5), used by both members.
- **Share of AI output:** Student 2's part (deals, board, dashboard, JSON API, design) was written by Claude Code
  from Student 2's requests. Alim's part: _Alim fills this in_.
- **Written mainly by hand:** _each member fills this in_.
- **Understanding:** _each member confirms that they understand all the code, only after it is true_.

Signed: _Alim Aitmagambetov, date_ · _Student 2, date_
