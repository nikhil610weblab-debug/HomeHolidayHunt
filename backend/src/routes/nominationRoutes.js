const router = require("express").Router();
const { createNomination, listNominations } = require("../controllers/nominationController");
const { authenticate } = require("../middleware/auth");

router.get("/", listNominations);
router.post("/", authenticate, createNomination);

module.exports = router;
