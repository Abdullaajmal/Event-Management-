const mongoose = require("mongoose");

const bookmarkSchema = new mongoose.Schema(
    {
        session: { type: mongoose.Schema.Types.ObjectId, ref: "Session", required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    },
    { timestamps: true }
);

bookmarkSchema.index({ session: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("Bookmark", bookmarkSchema);








