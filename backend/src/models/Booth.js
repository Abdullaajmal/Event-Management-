const mongoose = require("mongoose");

const boothSchema = new mongoose.Schema(
    {
        expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
        number: { type: String, required: true },
        size: { type: String },
        x: { type: Number },
        y: { type: Number },
        isAvailable: { type: Boolean, default: true },
        assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        details: { type: String }
    },
    { timestamps: true }
);

boothSchema.index({ expo: 1, number: 1 }, { unique: true });

module.exports = mongoose.model("Booth", boothSchema);








