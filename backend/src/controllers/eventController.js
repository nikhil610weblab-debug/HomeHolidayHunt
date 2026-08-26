const { Event } = require("../models");

function makeSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function listEvents(req, res, next) {
  try {
    const events = await Event.findAll({ order: [["startDate", "ASC"]] });
    res.json({ success: true, events });
  } catch (error) {
    next(error);
  }
}

// Admin-only: POST /api/events
async function createEvent(req, res, next) {
  try {
    const { name, icon, startDate, endDate, status, coverUrl } = req.body || {};

    if (!name || !startDate || !endDate) {
      return res.status(400).json({ success: false, error: "name, startDate and endDate are required" });
    }

    const event = await Event.create({
      name,
      slug: `${makeSlug(name)}-${Date.now().toString(36)}`,
      icon: icon || "tree",
      startDate,
      endDate,
      status: status && ["active", "upcoming", "ended"].includes(status) ? status : "upcoming",
      coverUrl: coverUrl || null,
    });

    res.status(201).json({ success: true, event });
  } catch (error) {
    next(error);
  }
}

// Admin-only: PATCH /api/events/:id
async function updateEvent(req, res, next) {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ success: false, error: "Event not found" });

    const { name, icon, startDate, endDate, status, coverUrl } = req.body || {};
    await event.update({
      ...(name !== undefined ? { name } : {}),
      ...(icon !== undefined ? { icon } : {}),
      ...(startDate !== undefined ? { startDate } : {}),
      ...(endDate !== undefined ? { endDate } : {}),
      ...(status !== undefined && ["active", "upcoming", "ended"].includes(status) ? { status } : {}),
      ...(coverUrl !== undefined ? { coverUrl } : {}),
    });

    res.json({ success: true, event });
  } catch (error) {
    next(error);
  }
}

// Admin-only: PATCH /api/events/:id/activate
// Makes this event THE single active event visitors see by default, and
// demotes any other currently-active event back to "upcoming" so there's
// never more than one active event at a time.
async function activateEvent(req, res, next) {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ success: false, error: "Event not found" });

    await Event.update(
      { status: "upcoming" },
      { where: { status: "active" } }
    );
    await event.update({ status: "active" });

    res.json({ success: true, event });
  } catch (error) {
    next(error);
  }
}

module.exports = { listEvents, createEvent, updateEvent, activateEvent };
