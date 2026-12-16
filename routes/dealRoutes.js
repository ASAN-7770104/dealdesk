import express from "express";
import {
  listDeals,
  showBoard,
  newDealForm,
  createDeal,
  showDeal,
  editDealForm,
  updateDeal,
  moveDeal,
  deleteDeal,
} from "../controllers/dealController.js";

const router = express.Router();

router.get("/", listDeals);
router.get("/board", showBoard); // "board" and "new" must be before "/:id"
router.get("/new", newDealForm);
router.post("/", createDeal);
router.get("/:id", showDeal);
router.get("/:id/edit", editDealForm);
router.put("/:id", updateDeal);
router.patch("/:id/stage", moveDeal);
router.delete("/:id", deleteDeal);

export default router;
