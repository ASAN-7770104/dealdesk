// Deal logic used by both the pages (dealController) and the JSON API (apiController).
import mongoose from "mongoose";
import Deal, { STAGES, CURRENCIES } from "../models/Deal.js";
import Client from "../models/Client.js";
import Activity from "../models/Activity.js";
import { escapeRegex, getValidationErrors } from "../utils/forms.js";

export const PAGE_SIZE = 10;

// Amounts are stored in different currencies, and 20,000 USD is more than 450,000 KZT.
// Sorting by the number alone would be wrong, so deals are grouped by currency first.
export const SORT_OPTIONS = {
  closeSoon: { label: "Close date: soonest", sort: { closeDate: 1 } },
  closeLate: { label: "Close date: latest", sort: { closeDate: -1 } },
  amountHigh: { label: "Amount: high to low, by currency", sort: { currency: 1, amount: -1 } },
  amountLow: { label: "Amount: low to high, by currency", sort: { currency: 1, amount: 1 } },
  title: { label: "Title A–Z", sort: { title: 1 } },
};

// Only the fields a user may change. "owner" is missing on purpose:
// it comes from the session, so nobody can create a deal for someone else.
export function pickDealData(body) {
  return {
    title: body.title,
    client: body.client,
    amount: body.amount,
    currency: body.currency,
    stage: body.stage,
    closeDate: body.closeDate,
  };
}

// Runs the schema rules and checks that the client exists, so all errors are shown at once.
// Returns {} when everything is valid.
export async function validateDeal(data) {
  let errors = {};
  try {
    await new Deal(data).validate();
  } catch (err) {
    errors = getValidationErrors(err);
    if (!errors) throw err;
  }
  // ref does not check that the document exists, so we do it here
  const clientExists =
    data.client && mongoose.isValidObjectId(data.client) && (await Client.exists({ _id: data.client }));
  if (!clientExists) errors.client = "Choose a client from the list";
  return errors;
}

// Search, filter, sort and pagination, all done by MongoDB.
export async function findDeals(query) {
  const q = String(query.q || "").trim();
  const stage = STAGES.includes(query.stage) ? query.stage : "";
  const currency = CURRENCIES.includes(query.currency) ? query.currency : "";
  const sortKey = Object.hasOwn(SORT_OPTIONS, query.sort) ? query.sort : "closeSoon";
  const page = Math.max(parseInt(query.page, 10) || 1, 1);

  const filter = {};
  if (stage) filter.stage = stage;
  if (currency) filter.currency = currency;
  if (q) {
    // The company name is in another collection: find matching clients first,
    // then look for deals with this title OR one of these clients.
    const regex = new RegExp(escapeRegex(q), "i");
    const clientIds = await Client.find({ company: regex }).distinct("_id");
    filter.$or = [{ title: regex }, { client: { $in: clientIds } }];
  }

  const [deals, total] = await Promise.all([
    Deal.find(filter)
      .populate("client", "company")
      .populate("owner", "name")
      .collation({ locale: "en" }) // case-insensitive A–Z sorting
      // _id makes the order stable, so equal deals do not jump between pages
      .sort({ ...SORT_OPTIONS[sortKey].sort, _id: 1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Deal.countDocuments(filter),
  ]);

  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  return { deals, total, page, totalPages, q, stage, currency, sortKey };
}

// Deletes the deal and its activities, otherwise they would point to nothing.
// Returns null when the deal does not exist.
export async function deleteDealWithActivities(id) {
  const deal = await Deal.findByIdAndDelete(id);
  if (deal) await Activity.deleteMany({ deal: deal._id });
  return deal;
}
