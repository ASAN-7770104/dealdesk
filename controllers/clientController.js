import Client, { INDUSTRIES } from "../models/Client.js";
import Deal from "../models/Deal.js";
import Activity from "../models/Activity.js";
import { getKztRates, convert } from "../services/currencyService.js";
import { escapeRegex, getValidationErrors, notFoundError } from "../utils/forms.js";

const PAGE_SIZE = 10;

// Allowed sort options. The key comes from the URL (?sort=...), so we only
// accept keys from this list and never pass user input straight to .sort().
const SORT_OPTIONS = {
  company: { label: "Company A–Z", sort: { company: 1 } },
  "-company": { label: "Company Z–A", sort: { company: -1 } },
  newest: { label: "Newest first", sort: { createdAt: -1 } },
  oldest: { label: "Oldest first", sort: { createdAt: 1 } },
};

// Only the fields the form is allowed to change (protects against extra fields in req.body)
function pickClientData(body) {
  return {
    company: body.company,
    contactName: body.contactName,
    email: body.email,
    phone: body.phone,
    industry: body.industry,
  };
}

// Turns a Mongoose error into { fieldName: "message" } for the form.
// Returns null if the error is not a validation problem (then it is a real server error).
function getFormErrors(err) {
  const errors = getValidationErrors(err);
  if (errors) return errors;
  // 11000 = MongoDB duplicate key error from the unique index on email
  if (err.code === 11000) {
    return { email: "A client with this email already exists" };
  }
  return null;
}

function renderForm(res, { client, errors = {}, status = 200 }) {
  const isEdit = Boolean(client._id);
  res.status(status).render("pages/clients/form", {
    title: isEdit ? "Edit client" : "New client",
    client,
    errors,
    isEdit,
    industries: INDUSTRIES,
  });
}

// GET /clients?q=&industry=&sort=&page=
export async function listClients(req, res) {
  const q = String(req.query.q || "").trim();
  const industry = INDUSTRIES.includes(req.query.industry) ? req.query.industry : "";
  const sortKey = SORT_OPTIONS[req.query.sort] ? req.query.sort : "newest";
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  // Search, filter and sort are done by MongoDB, not in the browser
  const filter = {};
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ company: regex }, { contactName: regex }, { email: regex }];
  }
  if (industry) {
    filter.industry = industry;
  }

  const [clients, total] = await Promise.all([
    Client.find(filter)
      .collation({ locale: "en" }) // case-insensitive A–Z sorting
      .sort(SORT_OPTIONS[sortKey].sort)
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Client.countDocuments(filter),
  ]);

  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);

  // Builds a link to another page and keeps the current search and sort
  const pageUrl = (pageNumber) => {
    const params = new URLSearchParams({ q, industry, sort: sortKey, page: pageNumber });
    return `/clients?${params}`;
  };

  res.render("pages/clients/index", {
    title: "Clients",
    clients,
    total,
    page,
    totalPages,
    pageUrl,
    q,
    industry,
    sortKey,
    sortOptions: SORT_OPTIONS,
    industries: INDUSTRIES,
  });
}

// GET /clients/new
export function newClientForm(req, res) {
  renderForm(res, { client: { industry: "other" } });
}

// POST /clients
export async function createClient(req, res) {
  const data = pickClientData(req.body);
  try {
    const client = await Client.create(data);
    req.flash("success", "Client created");
    res.redirect(`/clients/${client._id}`);
  } catch (err) {
    const errors = getFormErrors(err);
    if (!errors) throw err;
    // Show the form again with the messages and the values the user typed
    renderForm(res, { client: data, errors, status: 400 });
  }
}

// GET /clients/:id
export async function showClient(req, res) {
  const client = await Client.findById(req.params.id);
  if (!client) throw notFoundError("Client");

  const [deals, { rates, updatedAt, error: ratesError }] = await Promise.all([
    Deal.find({ client: client._id }).sort({ closeDate: 1 }),
    getKztRates(),
  ]);

  // Deals can be in different currencies, so to add them up we first
  // convert every amount to one currency using live exchange rates.
  const sumIn = (list, currency) =>
    list.reduce((sum, deal) => sum + convert(deal.amount, deal.currency, currency, rates), 0);

  let totals = null;
  if (rates) {
    const openDeals = deals.filter((deal) => !["won", "lost"].includes(deal.stage));
    const wonDeals = deals.filter((deal) => deal.stage === "won");
    totals = {
      openKZT: sumIn(openDeals, "KZT"),
      openUSD: sumIn(openDeals, "USD"),
      wonKZT: sumIn(wonDeals, "KZT"),
      wonUSD: sumIn(wonDeals, "USD"),
    };
  }

  res.render("pages/clients/show", {
    title: client.company,
    client,
    // Each deal also gets its amount in KZT (null if rates are unavailable)
    deals: deals.map((deal) => ({
      ...deal.toObject(),
      amountKZT: convert(deal.amount, deal.currency, "KZT", rates),
    })),
    totals,
    ratesUpdatedAt: updatedAt,
    ratesError,
  });
}

// GET /clients/:id/edit
export async function editClientForm(req, res) {
  const client = await Client.findById(req.params.id);
  if (!client) throw notFoundError("Client");
  renderForm(res, { client });
}

// PUT /clients/:id
export async function updateClient(req, res) {
  const data = pickClientData(req.body);
  try {
    // runValidators: update queries skip schema validation unless we ask for it
    const client = await Client.findByIdAndUpdate(req.params.id, data, {
      returnDocument: "after", // return the updated document, not the old one
      runValidators: true,
    });
    if (!client) throw notFoundError("Client");
    req.flash("success", "Changes saved");
    res.redirect(`/clients/${client._id}`);
  } catch (err) {
    const errors = getFormErrors(err);
    if (!errors) throw err;
    renderForm(res, { client: { ...data, _id: req.params.id }, errors, status: 400 });
  }
}

// DELETE /clients/:id
// Deleting a client also deletes its deals and their activities,
// otherwise they would point to a client that no longer exists.
export async function deleteClient(req, res) {
  const client = await Client.findById(req.params.id);
  if (!client) throw notFoundError("Client");

  const dealIds = await Deal.find({ client: client._id }).distinct("_id");
  await Activity.deleteMany({ deal: { $in: dealIds } });
  await Deal.deleteMany({ client: client._id });
  await client.deleteOne();

  req.flash("success", "Client deleted");
  res.redirect("/clients");
}
