const { validationResult } = require("express-validator");
const Session = require("../models/Session");
const SessionRegistration = require("../models/SessionRegistration");
const Bookmark = require("../models/Bookmark");

exports.listByExpo = async (req, res) => {
    const sessions = await Session.find({ expo: req.params.expoId }).populate("speaker").sort({ startTime: 1 });
    res.json({ sessions });
};

exports.create = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const session = await Session.create({ expo: req.params.expoId, ...req.body });
    res.status(201).json({ session });
};

exports.update = async (req, res) => {
    const session = await Session.findOne({ _id: req.params.id, expo: req.params.expoId });
    if (!session) return res.status(404).json({ message: "Session not found" });
    Object.assign(session, req.body || {});
    await session.save();
    res.json({ session });
};

exports.remove = async (req, res) => {
    const session = await Session.findOne({ _id: req.params.id, expo: req.params.expoId });
    if (!session) return res.status(404).json({ message: "Session not found" });
    await session.deleteOne();
    res.status(204).send();
};

exports.register = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const reg = await SessionRegistration.findOneAndUpdate(
        { session: req.params.id, user: req.user.id },
        { $set: { status: "registered" } },
        { new: true, upsert: true }
    );
    res.json({ registration: reg });
};

exports.cancelRegistration = async (req, res) => {
    const reg = await SessionRegistration.findOne({ session: req.params.id, user: req.user.id });
    if (!reg) return res.status(404).json({ message: "Registration not found" });
    reg.status = "cancelled";
    await reg.save();
    res.json({ registration: reg });
};

exports.bookmark = async (req, res) => {
    const bm = await Bookmark.findOneAndUpdate(
        { session: req.params.id, user: req.user.id },
        { $setOnInsert: { session: req.params.id, user: req.user.id } },
        { new: true, upsert: true }
    );
    res.json({ bookmark: bm });
};

exports.unbookmark = async (req, res) => {
    await Bookmark.deleteOne({ session: req.params.id, user: req.user.id });
    res.status(204).send();
};








