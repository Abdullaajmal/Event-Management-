const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
        fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        content: { type: String, required: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);








