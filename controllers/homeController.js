import Client from "../models/Client.js";
import Deal from "../models/Deal.js";
import Activity from "../models/Activity.js";
import { getPipeline } from "../services/pipelineService.js";
import { convert } from "../services/currencyService.js";
import { startOfToday } from "../utils/dates.js";

const LIST_SIZE = 5;
const CLOSED_STAGES = ["won", "lost"];

// GET / — how much money is in each stage and what to do next
export async function showHome(req, res) {
  const [pipeline, clientCount, openActivities, overdueActivities, nextActivities, closingSoon] =
    await Promise.all([
      getPipeline(),
      Client.countDocuments(),
      Activity.countDocuments({ done: false }),
      Activity.countDocuments({ done: false, dueDate: { $lt: startOfToday() } }),
      Activity.find({ done: false })
        .populate({ path: "deal", select: "title client", populate: { path: "client", select: "company" } })
        .sort({ dueDate: 1 })
        .limit(LIST_SIZE),
      Deal.find({ stage: { $nin: CLOSED_STAGES } })
        .populate("client", "company")
        .sort({ closeDate: 1 })
        .limit(LIST_SIZE),
    ]);

  const { stages, rates } = pipeline;
  const openStages = stages.filter((item) => !CLOSED_STAGES.includes(item.stage));
  const won = stages.find((item) => item.stage === "won");
  const lost = stages.find((item) => item.stage === "lost");
  const closedCount = won.count + lost.count;
  const openKZT = rates ? openStages.reduce((sum, item) => sum + item.totalKZT, 0) : null;

  // The longest bar is 100%, the others are drawn relative to it. Without rates
  // the sums cannot be compared, so the bars show the number of deals instead.
  const barValue = (item) => (rates ? item.totalKZT : item.count);
  const maxValue = Math.max(...stages.map(barValue), 1);

  res.render("pages/home", {
    title: "Dashboard",
    stages: stages.map((item) => ({ ...item, percent: Math.round((barValue(item) / maxValue) * 100) })),
    openCount: openStages.reduce((sum, item) => sum + item.count, 0),
    openKZT,
    openUSD: convert(openKZT, "KZT", "USD", rates),
    won,
    // Share of won deals among closed ones; null when nothing is closed yet
    winRate: closedCount > 0 ? Math.round((won.count / closedCount) * 100) : null,
    clientCount,
    openActivities,
    overdueActivities,
    nextActivities,
    closingSoon,
    ratesUpdatedAt: pipeline.ratesUpdatedAt,
    ratesError: pipeline.ratesError,
    returnTo: "/",
  });
}
