const mongoose = require("mongoose");

const expoSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String },
        theme: { type: String },
        dateStart: { type: Date, required: true },
        dateEnd: { type: Date, required: true },
        location: { type: String, required: true },
        floorPlanUrl: { type: String },
        status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Expo", expoSchema);








