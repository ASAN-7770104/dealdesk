import Deal, { STAGES, CURRENCIES } from "../models/Deal.js";
import Client from "../models/Client.js";
import Activity from "../models/Activity.js";
import { getKztRates, convert } from "../services/currencyService.js";
import { getPipeline } from "../services/pipelineService.js";
import {
  SORT_OPTIONS,
  pickDealData,
  validateDeal,
  findDeals,
  deleteDealWithActivities,
} from "../services/dealService.js";
import { toDateInput, notFoundError } from "../utils/forms.js";
import { daysFromToday } from "../utils/dates.js";
import { wantsJson } from "../utils/wantsJson.js";

const DEFAULT_CLOSE_DAYS = 30;

async function renderForm(res, { deal, errors = {}, status = 200 }) {
  const isEdit = Boolean(deal._id);
  const clients = await Client.find().select("company").collation({ locale: "en" }).sort({ company: 1 });
  res.status(status).render("pages/deals/form", {
    title: isEdit ? "Edit deal" : "New deal",
    deal: { ...deal, closeDate: toDateInput(deal.closeDate) },
    clients,
    errors,
    isEdit,
    stages: STAGES,
    currencies: CURRENCIES,
  });
}

// GET /deals?q=&stage=&currency=&sort=&page=
export async function listDeals(req, res) {
  const [result, { rates }] = await Promise.all([findDeals(req.query), getKztRates()]);
  const { q, stage, currency, sortKey } = result;

  // Builds a link to another page and keeps the current search and sort
  const pageUrl = (pageNumber) =>
    `/deals?${new URLSearchParams({ q, stage, currency, sort: sortKey, page: pageNumber })}`;

  res.render("pages/deals/index", {
    ...result,
    title: "Deals",
    deals: result.deals.map((deal) => ({
      ...deal.toObject(),
      amountKZT: convert(deal.amount, deal.currency, "KZT", rates),
    })),
    pageUrl,
    stages: STAGES,
    currencies: CURRENCIES,
    sortOptions: SORT_OPTIONS,
  });
}

// GET /deals/board — one column per stage
export async function showBoard(req, res) {
  const [deals, openActivities, pipeline] = await Promise.all([
    Deal.find().populate("client", "company").populate("owner", "name").sort({ closeDate: 1 }),
    // Number of open activities per deal, counted in one query instead of one per card
    Activity.aggregate([{ $match: { done: false } }, { $group: { _id: "$deal", count: { $sum: 1 } } }]),
    getPipeline(),
  ]);
  const openCount = new Map(openActivities.map((row) => [String(row._id), row.count]));

  res.render("pages/deals/board", {
    title: "Sales pipeline",
    wide: true,
    columns: pipeline.stages.map((column) => ({
      ...column,
      deals: deals
        .filter((deal) => deal.stage === column.stage)
        .map((deal) => ({ ...deal.toObject(), openActivities: openCount.get(String(deal._id)) || 0 })),
    })),
    ratesError: pipeline.ratesError,
  });
}

// GET /deals/new?client=<id>&stage=<stage>
export async function newDealForm(req, res) {
  await renderForm(res, {
    deal: {
      client: req.query.client,
      stage: STAGES.includes(req.query.stage) ? req.query.stage : "lead",
      currency: "KZT",
      closeDate: daysFromToday(DEFAULT_CLOSE_DAYS),
    },
  });
}

// POST /deals
export async function createDeal(req, res) {
  const data = pickDealData(req.body);
  const errors = await validateDeal(data);
  if (Object.keys(errors).length > 0) {
    return renderForm(res, { deal: data, errors, status: 400 });
  }
  const deal = await Deal.create({ ...data, owner: req.user._id });
  req.flash("success", "Deal created");
  res.redirect(`/deals/${deal._id}`);
}

// GET /deals/:id
export async function showDeal(req, res) {
  const deal = await Deal.findById(req.params.id)
    .populate("client", "company contactName email")
    .populate("owner", "name");
  if (!deal) throw notFoundError("Deal");

  const [activities, { rates, error: ratesError }] = await Promise.all([
    Activity.find({ deal: deal._id }).sort({ done: 1, dueDate: 1 }), // open ones first
    getKztRates(),
  ]);

  res.render("pages/deals/show", {
    title: deal.title,
    deal,
    activities,
    stages: STAGES,
    // The same amount in the two other currencies
    converted: CURRENCIES.filter((currency) => currency !== deal.currency)
      .map((currency) => ({ currency, amount: convert(deal.amount, deal.currency, currency, rates) }))
      .filter((item) => item.amount !== null),
    ratesError,
    returnTo: req.originalUrl,
  });
}

// GET /deals/:id/edit
export async function editDealForm(req, res) {
  const deal = await Deal.findById(req.params.id).lean();
  if (!deal) throw notFoundError("Deal");
  await renderForm(res, { deal });
}

// PUT /deals/:id
export async function updateDeal(req, res) {
  const data = pickDealData(req.body);
  const errors = await validateDeal(data);
  if (Object.keys(errors).length > 0) {
    return renderForm(res, { deal: { ...data, _id: req.params.id }, errors, status: 400 });
  }
  // runValidators: update queries skip schema validation unless we ask for it
  const deal = await Deal.findByIdAndUpdate(req.params.id, data, { runValidators: true });
  if (!deal) throw notFoundError("Deal");
  req.flash("success", "Changes saved");
  res.redirect(`/deals/${deal._id}`);
}

// PATCH /deals/:id/stage — used by drag and drop on the board (JSON)
// and by the "Move" form on the deal page (normal form, also works on phones)
export async function moveDeal(req, res) {
  const { stage } = req.body;
  if (!STAGES.includes(stage)) {
    if (wantsJson(req)) return res.status(400).json({ error: "Unknown pipeline stage" });
    req.flash("error", "Unknown pipeline stage");
    return res.redirect(`/deals/${req.params.id}`);
  }

  const deal = await Deal.findByIdAndUpdate(req.params.id, { stage }, { runValidators: true });
  if (!deal) throw notFoundError("Deal");

  if (wantsJson(req)) {
    // The board updates its column totals from this answer
    const { stages } = await getPipeline();
    return res.json({ stage, stages });
  }
  req.flash("success", `Deal moved to ${stage}`);
  res.redirect(`/deals/${deal._id}`);
}

// DELETE /deals/:id
export async function deleteDeal(req, res) {
  const deal = await deleteDealWithActivities(req.params.id);
  if (!deal) throw notFoundError("Deal");
  req.flash("success", "Deal deleted");
  res.redirect("/deals/board");
}
