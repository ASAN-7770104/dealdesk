import mongoose from "mongoose";
import Activity, { ACTIVITY_TYPES } from "../models/Activity.js";
import Deal from "../models/Deal.js";
import { startOfToday } from "../utils/dates.js";
import { wantsJson } from "../utils/wantsJson.js";
import { safeReturnTo } from "../utils/safeRedirect.js";
import { escapeRegex, toDateInput, getValidationErrors, notFoundError } from "../utils/forms.js";

const PAGE_SIZE = 10;

const SORT_OPTIONS = {
  dueSoon: { label: "Due date: soonest", sort: { dueDate: 1 } },
  dueLate: { label: "Due date: latest", sort: { dueDate: -1 } },
  newest: { label: "Recently added", sort: { createdAt: -1 } },
};

const STATUS_OPTIONS = {
  all: "All",
  open: "Open",
  overdue: "Overdue",
  done: "Done",
};

// Activity -> its deal -> the deal's client. Nested populate gives us
// activity.deal.title and activity.deal.client.company in one query chain.
const DEAL_WITH_CLIENT = {
  path: "deal",
  select: "title client stage",
  populate: { path: "client", select: "company" },
};

function pickActivityData(body) {
  return {
    deal: body.deal,
    type: body.type,
    note: body.note,
    dueDate: body.dueDate,
    done: body.done === "on", // an unchecked checkbox is not sent at all
  };
}

// The deal id comes from a <select>, but anyone can send any value,
// so we check that it is a real id of an existing deal.
async function checkDeal(dealId) {
  if (!mongoose.isValidObjectId(dealId) || !(await Deal.exists({ _id: dealId }))) {
    return "Choose a deal from the list";
  }
  return null;
}

// Runs schema validation and the deal check together, so the user sees all errors at once.
// Returns {} when everything is valid.
async function validateActivity(data) {
  let errors = {};
  try {
    await new Activity(data).validate(); // checks the schema rules without saving
  } catch (err) {
    errors = getValidationErrors(err);
    if (!errors) throw err;
  }
  const dealError = await checkDeal(data.deal);
  if (dealError) errors.deal = dealError;
  return errors;
}

async function renderForm(res, { activity, errors = {}, returnTo, status = 200 }) {
  const isEdit = Boolean(activity._id);
  const deals = await Deal.find().populate("client", "company").sort({ title: 1 });
  res.status(status).render("pages/activities/form", {
    title: isEdit ? "Edit activity" : "New activity",
    activity: { ...activity, dueDate: toDateInput(activity.dueDate) },
    deals,
    errors,
    isEdit,
    returnTo,
    types: ACTIVITY_TYPES,
  });
}

// GET /activities?q=&type=&status=&sort=&page=
export async function listActivities(req, res) {
  const q = String(req.query.q || "").trim();
  const type = ACTIVITY_TYPES.includes(req.query.type) ? req.query.type : "";
  const status = STATUS_OPTIONS[req.query.status] ? req.query.status : "all";
  const sortKey = SORT_OPTIONS[req.query.sort] ? req.query.sort : "dueSoon";
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const filter = {};
  if (q) filter.note = new RegExp(escapeRegex(q), "i");
  if (type) filter.type = type;
  if (status === "open") filter.done = false;
  if (status === "done") filter.done = true;
  if (status === "overdue") {
    filter.done = false;
    filter.dueDate = { $lt: startOfToday() };
  }

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate(DEAL_WITH_CLIENT)
      .sort(SORT_OPTIONS[sortKey].sort)
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Activity.countDocuments(filter),
  ]);

  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const pageUrl = (pageNumber) =>
    `/activities?${new URLSearchParams({ q, type, status, sort: sortKey, page: pageNumber })}`;

  res.render("pages/activities/index", {
    title: "Activities",
    activities,
    total,
    page,
    totalPages,
    pageUrl,
    q,
    type,
    status,
    sortKey,
    types: ACTIVITY_TYPES,
    statusOptions: STATUS_OPTIONS,
    sortOptions: SORT_OPTIONS,
    returnTo: req.originalUrl,
  });
}

// GET /activities/new?deal=<id>  (the deal page can link here with its id)
export async function newActivityForm(req, res) {
  await renderForm(res, {
    activity: { deal: req.query.deal, type: "call", done: false },
    returnTo: safeReturnTo(req.query.returnTo, "/activities"),
  });
}

// POST /activities
export async function createActivity(req, res) {
  const data = pickActivityData(req.body);
  const returnTo = safeReturnTo(req.body.returnTo, "/activities");

  const errors = await validateActivity(data);

  if (Object.keys(errors).length > 0) {
    return renderForm(res, { activity: data, errors, returnTo, status: 400 });
  }

  await Activity.create(data);
  req.flash("success", "Activity created");
  res.redirect(returnTo);
}

// GET /activities/:id
export async function showActivity(req, res) {
  const activity = await Activity.findById(req.params.id).populate(DEAL_WITH_CLIENT);
  if (!activity) throw notFoundError("Activity");
  res.render("pages/activities/show", {
    title: "Activity",
    activity,
    returnTo: req.originalUrl,
  });
}

// GET /activities/:id/edit
export async function editActivityForm(req, res) {
  const activity = await Activity.findById(req.params.id).lean();
  if (!activity) throw notFoundError("Activity");
  await renderForm(res, {
    activity,
    returnTo: safeReturnTo(req.query.returnTo, `/activities/${activity._id}`),
  });
}

// PUT /activities/:id
export async function updateActivity(req, res) {
  const data = pickActivityData(req.body);
  const returnTo = safeReturnTo(req.body.returnTo, `/activities/${req.params.id}`);

  const errors = await validateActivity(data);

  if (Object.keys(errors).length > 0) {
    return renderForm(res, {
      activity: { ...data, _id: req.params.id },
      errors,
      returnTo,
      status: 400,
    });
  }

  const activity = await Activity.findByIdAndUpdate(req.params.id, data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!activity) throw notFoundError("Activity");
  req.flash("success", "Changes saved");
  res.redirect(returnTo);
}

// PATCH /activities/:id/toggle — quick "mark as done / reopen" button
export async function toggleActivity(req, res) {
  const activity = await Activity.findById(req.params.id);
  if (!activity) throw notFoundError("Activity");
  activity.done = !activity.done;
  await activity.save();
  // activities.js updates the item in place, without reloading the page
  if (wantsJson(req)) return res.json({ done: activity.done });
  res.redirect(safeReturnTo(req.body.returnTo, "/activities"));
}

// DELETE /activities/:id
export async function deleteActivity(req, res) {
  const activity = await Activity.findByIdAndDelete(req.params.id);
  if (!activity) throw notFoundError("Activity");
  req.flash("success", "Activity deleted");
  res.redirect(safeReturnTo(req.body.returnTo, "/activities"));
}
