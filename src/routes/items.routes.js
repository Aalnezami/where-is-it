import { Router } from "express";
import { list, mine, get, first3, create, update, remove, matches } from "../controllers/items.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { uploadPhoto } from "../middleware/upload.js";

const router = Router();

function handlePhotoUpload(req, res, next) {
  uploadPhoto.single("photo")(req, res, err => {
    if (err) {
      return res.status(400).json({ error: err.message || "Erreur lors de l'envoi de la photo" });
    }
    next();
  });
}

router.get("/", list);
router.get("/first3", first3);
router.get("/mine", requireAuth, mine);
router.get("/:id/matches", requireAuth, matches);
router.get("/:id", get);
router.post("/", requireAuth, handlePhotoUpload, create);
router.put("/:id", requireAuth, update);
router.delete("/:id", requireAuth, remove);

export default router;