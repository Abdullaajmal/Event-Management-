const mongoose = require("mongoose");

const sessionRegistrationSchema = new mongoose.Schema(
    {
        session: { type: mongoose.Schema.Types.ObjectId, ref: "Session", required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        status: { type: String, enum: ["registered", "cancelled"], default: "registered" }
    },
    { timestamps: true }
);

sessionRegistrationSchema.index({ session: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("SessionRegistration", sessionRegistrationSchema);








