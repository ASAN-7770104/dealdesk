import express from "express";
import {
  listClients,
  newClientForm,
  createClient,
  showClient,
  editClientForm,
  updateClient,
  deleteClient,
} from "../controllers/clientController.js";
import { requireRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/", listClients);
router.get("/new", newClientForm); // must be before "/:id", otherwise "new" is read as an id
router.post("/", createClient);
router.get("/:id", showClient);
router.get("/:id/edit", editClientForm);
router.put("/:id", updateClient);
// Deleting a client also deletes its deals, so only an admin may do it
router.delete("/:id", requireRole("admin"), deleteClient);

export default router;
