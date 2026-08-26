const router = require("express").Router();
const {
  listHomes,
  getHome,
  getHomeBySlug,
  getMyHomes,
  createHome,
} = require("../controllers/homeController");
const { authenticate, authorize } = require("../middleware/auth");

// Specific routes must come before the `/:id` catch-all below.
router.get("/mine", authenticate, getMyHomes);
router.get("/slug/:slug", getHomeBySlug);

router.get("/", listHomes);
router.get("/:id", getHome);
router.post("/", authenticate, authorize("homeowner", "admin"), createHome);

module.exports = router;