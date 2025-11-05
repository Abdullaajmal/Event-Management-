const { validationResult } = require("express-validator");
const Booth = require("../models/Booth");
const Expo = require("../models/Expo");

exports.listByExpo = async (req, res) => {
    const booths = await Booth.find({ expo: req.params.expoId }).sort({ number: 1 });
    res.json({ booths });
};

exports.create = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const expo = await Expo.findById(req.params.expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });
    const booth = await Booth.create({ expo: expo._id, ...req.body });
    res.status(201).json({ booth });
};

exports.assign = async (req, res) => {
    const booth = await Booth.findOne({ _id: req.params.id, expo: req.params.expoId });
    if (!booth) return res.status(404).json({ message: "Booth not found" });
    booth.assignedTo = req.body.userId;
    booth.isAvailable = false;
    await booth.save();
    res.json({ booth });
};

exports.release = async (req, res) => {
    const booth = await Booth.findOne({ _id: req.params.id, expo: req.params.expoId });
    if (!booth) return res.status(404).json({ message: "Booth not found" });
    booth.assignedTo = undefined;
    booth.isAvailable = true;
    await booth.save();
    res.json({ booth });
};








