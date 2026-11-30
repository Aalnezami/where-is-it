import { Router } from "express";
import { register, login, logout, me } from "../controllers/users.controller.js";

const router = Router();

router.post("/", register);      // POST /api/users : créer un compte
router.post("/login", login); // POST /api/users/login : authentifier
router.post("/logout", logout);
router.get("/me", me);

export default router;