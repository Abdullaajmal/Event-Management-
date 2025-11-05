const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
    {
        expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
        fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        type: { type: String, enum: ["feedback", "issue", "suggestion"], default: "feedback" },
        message: { type: String, required: true },
        rating: { type: Number, min: 1, max: 5 }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);








