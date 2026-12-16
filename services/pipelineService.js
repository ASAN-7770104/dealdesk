import Deal, { STAGES } from "../models/Deal.js";
import { getKztRates, convert } from "./currencyService.js";
import { money } from "../utils/viewHelpers.js";

// Number of deals and total amount for every stage. Used by the dashboard, by the board
// and by the answer to a drag and drop, so the numbers are the same everywhere.
export async function getPipeline() {
  const [groups, { rates, updatedAt, error }] = await Promise.all([
    // One row per stage + currency, for example { stage: "lead", currency: "USD", ... }
    Deal.aggregate([
      {
        $group: {
          _id: { stage: "$stage", currency: "$currency" },
          count: { $sum: 1 },
          amount: { $sum: "$amount" },
        },
      },
    ]),
    getKztRates(),
  ]);

  const stages = STAGES.map((stage) => {
    const rows = groups.filter((row) => row._id.stage === stage);
    const count = rows.reduce((sum, row) => sum + row.count, 0);
    const totalKZT = rates
      ? rows.reduce((sum, row) => sum + convert(row.amount, row._id.currency, "KZT", rates), 0)
      : null;
    // Without exchange rates currencies cannot be added up, so each one is shown separately
    const totalText = rates
      ? `${money(totalKZT)} ₸`
      : rows.map((row) => `${money(row.amount)} ${row._id.currency}`).join(" + ") || "0 ₸";
    return { stage, count, totalKZT, totalText };
  });

  return { stages, rates, ratesUpdatedAt: updatedAt, ratesError: error };
}
