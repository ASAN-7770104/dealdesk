import express from "express";
import {
  listActivities,
  newActivityForm,
  createActivity,
  showActivity,
  editActivityForm,
  updateActivity,
  toggleActivity,
  deleteActivity,
} from "../controllers/activityController.js";

const router = express.Router();

router.get("/", listActivities);
router.get("/new", newActivityForm); // before "/:id"
router.post("/", createActivity);
router.get("/:id", showActivity);
router.get("/:id/edit", editActivityForm);
router.put("/:id", updateActivity);
router.patch("/:id/toggle", toggleActivity);
router.delete("/:id", deleteActivity);

export default router;
