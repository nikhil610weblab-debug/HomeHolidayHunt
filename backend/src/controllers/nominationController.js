const { Nomination } = require("../models");

async function createNomination(req, res, next) {
  try {
    const { address, lat, lng, notes, photoUrl } = req.body || {};
    if (!address) return res.status(400).json({ success: false, error: "address is required" });

    const nomination = await Nomination.create({
      address,
      lat,
      lng,
      notes,
      photoUrl,
      nominatorId: req.user?.id || null,
    });

    res.status(201).json({ success: true, nomination, xpAwarded: req.user ? 50 : 0 });
  } catch (error) {
    next(error);
  }
}

async function listNominations(req, res, next) {
  try {
    const nominations = await Nomination.findAll({ order: [["createdAt", "DESC"]], limit: 50 });
    res.json({ success: true, nominations });
  } catch (error) {
    next(error);
  }
}

module.exports = { createNomination, listNominations };
