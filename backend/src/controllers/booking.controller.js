const { validationResult } = require("express-validator");
const Booking = require("../models/Booking");
const Event = require("../models/Event");

exports.createBooking = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { eventId, quantity } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (event.seatsAvailable < quantity) return res.status(400).json({ message: "Not enough seats available" });

    const booking = await Booking.create({ user: req.user.id, event: eventId, quantity });

    event.seatsAvailable -= quantity;
    await event.save();

    res.status(201).json({ booking });
};

exports.cancelBooking = async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate("event");
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (String(booking.user) !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
    }
    if (booking.status === "cancelled") return res.json({ booking });

    booking.status = "cancelled";
    await booking.save();

    booking.event.seatsAvailable += booking.quantity;
    await booking.event.save();

    res.json({ booking });
};

exports.getMyBookings = async (req, res) => {
    const bookings = await Booking.find({ user: req.user.id }).populate("event").sort({ createdAt: -1 });
    res.json({ bookings });
};

exports.getEventBookings = async (req, res) => {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (String(event.owner) !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ message: "Forbidden" });
    }
    const bookings = await Booking.find({ event: event._id }).populate("user").sort({ createdAt: -1 });
    res.json({ bookings });
};



