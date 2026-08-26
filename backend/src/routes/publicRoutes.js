const router = require("express").Router();
const { Sponsor, Alert } = require("../models");

router.get("/sponsors", async (req, res, next) => {
  try {
    const sponsors = await Sponsor.findAll({ order: [["tier", "ASC"], ["name", "ASC"]] });
    res.json({ success: true, sponsors });
  } catch (error) { next(error); }
});

router.get("/alerts", async (req, res, next) => {
  try {
    const alerts = await Alert.findAll({ order: [["createdAt", "DESC"]], limit: 10 });
    res.json({ success: true, alerts });
  } catch (error) { next(error); }
});

module.exports = router;