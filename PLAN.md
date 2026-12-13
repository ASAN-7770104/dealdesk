# DealDesk — Project Plan (Week 15)

**Team:** Alim Aitmagambetov, _Student 2_
**Repository:** _link to the shared GitHub repo (add the instructor as a collaborator)_

## Description

DealDesk is a small CRM for small businesses and sales teams. A manager keeps a list of
client companies, tracks every deal through the sales pipeline
(Lead → Negotiation → Proposal → Won / Lost) and plans follow-up activities such as
calls, meetings and emails. The dashboard shows how much money sits in each stage
of the pipeline.

**Target users:** owners and sales managers of small companies (2–20 people) who
track clients in Excel or a notebook today.

**Stack:** EJS, Node.js + Express, MongoDB + Mongoose, dotenv, Axios.

## User stories

1. As a manager, I can add, view, edit and delete a client company with contacts and industry.
2. As a manager, I can search clients by company name and sort them by name or creation date.
3. As a manager, I can create a deal for a client with an amount, stage and expected close date.
4. As a manager, I can move a deal to another stage (for example from Negotiation to Won).
5. As a manager, I can search deals by title and sort them by amount or close date, 10 per page.
6. As a manager, I can open a client and see all of their deals.
7. As a manager, I can add activities (call, meeting, email) to a deal and mark them as done.
8. As a manager, I see a dashboard with the total amount of deals in each stage.
9. As a manager, I see the deal amount converted from KZT to USD/EUR (live exchange rates).
10. As an admin, I can log in and only admins can delete clients _(bonus: auth with roles)_.

## Data model

```mermaid
erDiagram
    USER ||--o{ DEAL : owns
    CLIENT ||--o{ DEAL : has
    DEAL ||--o{ ACTIVITY : has

    USER {
        ObjectId _id
        String name "required"
        String email "required, unique, match"
        String passwordHash "required"
        String role "enum: manager, admin"
    }
    CLIENT {
        ObjectId _id
        String company "required, 2-100 chars"
        String contactName "required"
        String email "required, unique, match"
        String phone "match"
        String industry "enum: retail, IT, services, manufacturing, other"
        Date createdAt "timestamps"
    }
    DEAL {
        ObjectId _id
        String title "required, 3-120 chars"
        ObjectId client "ref Client, required"
        ObjectId owner "ref User"
        Number amount "required, min 0"
        String currency "enum: KZT, USD, EUR"
        String stage "enum: lead, negotiation, proposal, won, lost"
        Date closeDate "required"
        Date createdAt "timestamps"
    }
    ACTIVITY {
        ObjectId _id
        ObjectId deal "ref Deal, required"
        String type "enum: call, meeting, email, task"
        String note "max 500 chars"
        Date dueDate "required"
        Boolean done "default false"
    }
```

Relationships read with `populate()`:
- `Deal.client → Client` (deal list and details show the company name)
- `Activity.deal → Deal` (activity list shows which deal it belongs to)
- `Deal.owner → User` (bonus, after auth is added)

## Pages (EJS)

| # | Page | Route |
|---|------|-------|
| 1 | Dashboard (pipeline totals) | `GET /` |
| 2 | Clients list (search, sort, pagination) | `GET /clients` |
| 3 | Client details + its deals | `GET /clients/:id` |
| 4 | Client form (new / edit) | `GET /clients/new`, `GET /clients/:id/edit` |
| 5 | Deals list (search, sort, stage filter, pagination) | `GET /deals` |
| 6 | Deal details + activities + currency conversion | `GET /deals/:id` |
| 7 | Deal form (new / edit) | `GET /deals/new`, `GET /deals/:id/edit` |
| 8 | Activity form | `GET /deals/:id/activities/new` |
| 9 | 404 and error page | — |
| 10 | Login / register _(bonus)_ | `GET /login`, `GET /register` |

## Split of work

Each member builds one model with its full CRUD flow, routes, controller and views.

| Alim Aitmagambetov | _Student 2_ |
|---|---|
| `Client` model, controller, routes, views (CRUD) | `Deal` model, controller, routes, views (CRUD) |
| Client search / sort / pagination | Deal search / sort / stage filter / pagination |
| `Activity` model + form on the deal page | Dashboard with pipeline totals |
| Axios currency conversion (exchange rate API) | `seed.js` (15+ clients, deals, activities) |
| Error middleware, 404 page | Layout, partials, responsive CSS |
| Auth + roles _(bonus)_ | REST JSON endpoints `/api/deals` _(bonus)_ |

Shared: `app.js`, `config/db.js`, README, AI_LOG.md (both members write their own entries).

## Timeline

| Date | Goal |
|------|------|
| Dec 13 | Plan, diagram, repo, registration sheet |
| Dec 14 | Project skeleton, models, seed |
| Dec 15 | Full CRUD for Client and Deal, search/sort/pagination |
| Dec 16 | Activities, dashboard, Axios, validation, README, screenshots |
| Dec 17 10:00 | Submit on Canvas, defense |
