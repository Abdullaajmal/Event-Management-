const mongoose = require("mongoose");

const exhibitorApplicationSchema = new mongoose.Schema(
    {
        expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        companyName: { type: String, required: true },
        status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
        notes: { type: String }
    },
    { timestamps: true }
);

exhibitorApplicationSchema.index({ expo: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("ExhibitorApplication", exhibitorApplicationSchema);








