const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        date: { type: Date, required: true },
        location: { type: String, required: true },
        capacity: { type: Number, required: true, min: 1 },
        seatsAvailable: { type: Number, required: true, min: 0 },
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);



