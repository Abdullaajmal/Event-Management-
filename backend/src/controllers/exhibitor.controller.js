const { validationResult } = require("express-validator");
const ExhibitorProfile = require("../models/ExhibitorProfile");
const ExhibitorApplication = require("../models/ExhibitorApplication");

exports.getMyProfile = async (req, res) => {
    const profile = await ExhibitorProfile.findOne({ user: req.user.id });
    res.json({ profile });
};

exports.upsertMyProfile = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const update = req.body || {};
    const profile = await ExhibitorProfile.findOneAndUpdate(
        { user: req.user.id },
        { $set: { ...update, user: req.user.id } },
        { new: true, upsert: true }
    );
    res.json({ profile });
};

exports.applyForExpo = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { expoId, companyName } = req.body;
    const app = await ExhibitorApplication.create({ expo: expoId, user: req.user.id, companyName });
    res.status(201).json({ application: app });
};

exports.listApplications = async (req, res) => {
    const apps = await ExhibitorApplication.find({ expo: req.params.expoId }).populate("user");
    res.json({ applications: apps });
};

exports.setApplicationStatus = async (req, res) => {
    const app = await ExhibitorApplication.findOne({ _id: req.params.id, expo: req.params.expoId });
    if (!app) return res.status(404).json({ message: "Application not found" });
    app.status = req.body.status;
    app.notes = req.body.notes;
    await app.save();
    res.json({ application: app });
};








