const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const { uploadEvidence, getUserEvidences } = require("../controllers/evidenceController");
const verifyToken = require('../middleware/authMiddleware');


router.post("/upload", verifyToken, upload.single("file"), uploadEvidence);
router.get("/evidencias/:idReto/:idUsuario", getUserEvidences);

module.exports = router;
