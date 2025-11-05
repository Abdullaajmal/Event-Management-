const { validationResult } = require("express-validator");
const Message = require("../models/Message");

exports.list = async (req, res) => {
    const { withUser } = req.query;
    const filter = { expo: req.params.expoId };
    if (withUser) {
        filter.$or = [
            { fromUser: req.user.id, toUser: withUser },
            { fromUser: withUser, toUser: req.user.id }
        ];
    } else {
        filter.$or = [{ fromUser: req.user.id }, { toUser: req.user.id }];
    }
    const messages = await Message.find(filter).sort({ createdAt: 1 });
    res.json({ messages });
};

exports.send = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const msg = await Message.create({ expo: req.params.expoId, fromUser: req.user.id, toUser: req.body.toUser, content: req.body.content });
    res.status(201).json({ message: msg });
};








