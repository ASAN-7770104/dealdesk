import Client from "../models/Client.js";
import Deal from "../models/Deal.js";
import Activity from "../models/Activity.js";

// GET /  — home page with a few numbers about the data.
// TODO (Student 2): replace with the pipeline dashboard (sum of deals per stage).
export async function showHome(req, res) {
  const [clientCount, dealCount, openActivities] = await Promise.all([
    Client.countDocuments(),
    Deal.countDocuments(),
    Activity.countDocuments({ done: false }),
  ]);

  res.render("pages/home", {
    title: "Dashboard",
    clientCount,
    dealCount,
    openActivities,
  });
}
