// JSON version of the deal pages. Errors thrown here are turned into JSON
// by the central error handler, because the address starts with /api/.
import Deal from "../models/Deal.js";
import { pickDealData, validateDeal, findDeals, deleteDealWithActivities } from "../services/dealService.js";
import { notFoundError } from "../utils/forms.js";

// GET /api/deals?q=&stage=&currency=&sort=&page=
export async function apiListDeals(req, res) {
  const { deals, total, page, totalPages } = await findDeals(req.query);
  res.json({ total, page, totalPages, deals });
}

// GET /api/deals/:id
export async function apiGetDeal(req, res) {
  const deal = await Deal.findById(req.params.id).populate("client", "company").populate("owner", "name");
  if (!deal) throw notFoundError("Deal");
  res.json(deal);
}

// POST /api/deals
export async function apiCreateDeal(req, res) {
  const data = pickDealData(req.body);
  const errors = await validateDeal(data);
  if (Object.keys(errors).length > 0) return res.status(400).json({ errors });
  const deal = await Deal.create({ ...data, owner: req.user._id });
  res.status(201).json(deal);
}

// PUT /api/deals/:id
export async function apiUpdateDeal(req, res) {
  const data = pickDealData(req.body);
  const errors = await validateDeal(data);
  if (Object.keys(errors).length > 0) return res.status(400).json({ errors });
  const deal = await Deal.findByIdAndUpdate(req.params.id, data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!deal) throw notFoundError("Deal");
  res.json(deal);
}

// DELETE /api/deals/:id
export async function apiDeleteDeal(req, res) {
  const deal = await deleteDealWithActivities(req.params.id);
  if (!deal) throw notFoundError("Deal");
  res.status(204).end(); // 204 = done, nothing to send back
}
