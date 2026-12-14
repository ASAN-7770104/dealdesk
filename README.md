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
middleware/         404 and central error handler
views/partials/     header, nav, footer
views/pages/        pages
public/css/         styles
seed.js             sample data
```

## Features

_TODO: fill in when done._

## Work split

See `PLAN.md`.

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

_TODO: written and signed by both members at the end of the project (see AI_LOG.md)._
