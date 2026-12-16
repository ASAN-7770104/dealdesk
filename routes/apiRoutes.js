import express from "express";
import {
  apiListDeals,
  apiGetDeal,
  apiCreateDeal,
  apiUpdateDeal,
  apiDeleteDeal,
} from "../controllers/apiController.js";

const router = express.Router();

router.get("/deals", apiListDeals);
router.post("/deals", apiCreateDeal);
router.get("/deals/:id", apiGetDeal);
router.put("/deals/:id", apiUpdateDeal);
router.delete("/deals/:id", apiDeleteDeal);

export default router;
