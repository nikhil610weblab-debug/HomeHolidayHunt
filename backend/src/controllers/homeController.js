const { Op } = require("sequelize");
const { Home } = require("../models");

function makeSlug(address, city) {
  return `${address}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") + `-${Date.now()}`;
}

async function listHomes(req, res, next) {
  try {
    const { city } = req.query;
    const where = { isActive: true };
    if (city) where.city = { [Op.like]: `%${city}%` };

    const homes = await Home.findAll({ where, order: [["createdAt", "DESC"]], limit: 100 });
    res.json({ success: true, homes });
  } catch (error) {
    next(error);
  }
}

async function getHome(req, res, next) {
  try {
    const home = await Home.findByPk(req.params.id);
    if (!home) return res.status(404).json({ success: false, error: "Home not found" });
    res.json({ success: true, home });
  } catch (error) {
    next(error);
  }
}

async function getHomeBySlug(req, res, next) {
  try {
    const home = await Home.findOne({ where: { slug: req.params.slug } });
    if (!home) return res.status(404).json({ success: false, error: "Home not found" });
    res.json({ success: true, home });
  } catch (error) {
    next(error);
  }
}

async function getMyHomes(req, res, next) {
  try {
    const homes = await Home.findAll({
      where: { ownerId: req.user.id },
      order: [["createdAt", "DESC"]],
    });
    res.json({ success: true, homes });
  } catch (error) {
    next(error);
  }
}

async function createHome(req, res, next) {
  try {
    const { address, city, state, lat, lng, title, description, photoUrl, eventId } = req.body || {};
    if (!address || !city || !state || typeof lat !== "number" || typeof lng !== "number") {
      return res.status(400).json({ success: false, error: "address, city, state, lat and lng are required" });
    }

    const home = await Home.create({
      address, city, state, lat, lng, title, description, photoUrl, eventId,
      ownerId: req.user.id,
      slug: makeSlug(address, city),
    });

    res.status(201).json({ success: true, home });
  } catch (error) {
    next(error);
  }
}

module.exports = { listHomes, getHome, getHomeBySlug, getMyHomes, createHome };