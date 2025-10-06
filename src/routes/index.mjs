import { Router } from "express";
import User from "./users/index.mjs";
const router = Router();
router.use(User)

export default router;
