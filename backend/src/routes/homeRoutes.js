const router = require("express").Router();
const { listHomes, getHome, createHome } = require("../controllers/homeController");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/", listHomes);
router.get("/:id", getHome);
router.post("/", authenticate, authorize("homeowner", "admin"), createHome);

module.exports = router;
