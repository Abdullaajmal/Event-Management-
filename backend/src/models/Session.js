const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
    {
        expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
        title: { type: String, required: true },
        description: { type: String },
        speaker: { type: mongoose.Schema.Types.ObjectId, ref: "Speaker" },
        startTime: { type: Date, required: true },
        endTime: { type: Date, required: true },
        location: { type: String },
        tags: [{ type: String }]
    },
    { timestamps: true }
);

module.exports = mongoose.model("Session", sessionSchema);








