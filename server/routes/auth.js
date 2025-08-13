import express from "express";
import {
    getUser, 
    google_authenticate,
    google_callback,
} from "../controllers/auth.js";

const router = express.Router();

router.get("/google", google_authenticate );
router.get("/google/callback", google_callback );
router.get("/me", getUser);

export default router;
