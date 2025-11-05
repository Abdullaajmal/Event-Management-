const { validationResult } = require("express-validator");
const Expo = require("../models/Expo");

exports.create = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { title, description, theme, dateStart, dateEnd, location, floorPlanUrl, status } = req.body;
    const expo = await Expo.create({ title, description, theme, dateStart, dateEnd, location, floorPlanUrl, status, createdBy: req.user.id });
    res.status(201).json({ expo });
};

exports.list = async (req, res) => {
    const { q, status } = req.query;
    const filter = {};
    if (q) filter.title = { $regex: q, $options: "i" };
    if (status) filter.status = status;
    const expos = await Expo.find(filter).sort({ dateStart: 1 });
    res.json({ expos });
};

exports.getById = async (req, res) => {
    const expo = await Expo.findById(req.params.id);
    if (!expo) return res.status(404).json({ message: "Expo not found" });
    res.json({ expo });
};

exports.update = async (req, res) => {
    const expo = await Expo.findById(req.params.id);
    if (!expo) return res.status(404).json({ message: "Expo not found" });
    if (String(expo.createdBy) !== req.user.id && req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
    Object.assign(expo, req.body || {});
    await expo.save();
    res.json({ expo });
};

exports.remove = async (req, res) => {
    const expo = await Expo.findById(req.params.id);
    if (!expo) return res.status(404).json({ message: "Expo not found" });
    if (String(expo.createdBy) !== req.user.id && req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
    await expo.deleteOne();
    res.status(204).send();
};








