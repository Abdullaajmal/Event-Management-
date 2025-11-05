const mongoose = require("mongoose");

const exhibitorProfileSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        companyName: { type: String, required: true },
        logoUrl: { type: String },
        description: { type: String },
        categories: [{ type: String }],
        products: [{ type: String }],
        documents: [{ name: String, url: String }],
        contact: {
            email: String,
            phone: String,
            website: String
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("ExhibitorProfile", exhibitorProfileSchema);








