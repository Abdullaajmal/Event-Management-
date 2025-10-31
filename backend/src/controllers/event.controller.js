const { validationResult } = require("express-validator");
const Event = require("../models/Event");

exports.createEvent = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { title, description, date, location, capacity } = req.body;
    const event = await Event.create({
        title,
        description,
        date,
        location,
        capacity,
        seatsAvailable: capacity,
        owner: req.user.id
    });
    res.status(201).json({ event });
};

exports.getEvents = async (req, res) => {
    const { q, from, to } = req.query;
    const filter = {};
    if (q) filter.title = { $regex: q, $options: "i" };
    if (from || to) filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
    const events = await Event.find(filter).sort({ date: 1 });
    res.json({ events });
};

exports.getEventById = async (req, res) => {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ event });
};

exports.updateEvent = async (req, res) => {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (String(event.owner) !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
    }

    const { title, description, date, location, capacity } = req.body;
    if (title !== undefined) event.title = title;
    if (description !== undefined) event.description = description;
    if (date !== undefined) event.date = date;
    if (location !== undefined) event.location = location;
    if (capacity !== undefined) {
        const diff = capacity - event.capacity;
        event.capacity = capacity;
        event.seatsAvailable = Math.max(0, event.seatsAvailable + diff);
    }
    await event.save();
    res.json({ event });
};

exports.deleteEvent = async (req, res) => {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (String(event.owner) !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
    }
    await event.deleteOne();
    res.status(204).send();
};



