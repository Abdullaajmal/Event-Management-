const { validationResult } = require("express-validator");
const Feedback = require("../models/Feedback");

exports.submit = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const fb = await Feedback.create({ expo: req.params.expoId, fromUser: req.user.id, type: req.body.type, message: req.body.message, rating: req.body.rating });
    res.status(201).json({ feedback: fb });
};

exports.list = async (req, res) => {
    const list = await Feedback.find({ expo: req.params.expoId }).sort({ createdAt: -1 });
    res.json({ feedback: list });
};








