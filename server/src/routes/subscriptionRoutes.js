import { Router } from "express";
import * as subscriptionController from "../controllers/subscriptionController.js";
import {
  validateCreateSubscription,
  validateObjectId,
  validateUpdateSubscription,
} from "../middleware/validateSubscription.js";

const router = Router();

router.get("/", subscriptionController.listSubscriptions);
router.get("/summary", subscriptionController.getSummary);
router.post("/", validateCreateSubscription, subscriptionController.createSubscription);

router.get("/:id", validateObjectId, subscriptionController.getSubscriptionById);
router.patch(
  "/:id",
  validateObjectId,
  validateUpdateSubscription,
  subscriptionController.updateSubscription
);
router.post("/:id/renew", validateObjectId, subscriptionController.renewSubscription);
router.delete("/:id", validateObjectId, subscriptionController.deleteSubscription);

export default router;
