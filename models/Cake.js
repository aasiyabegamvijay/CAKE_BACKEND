const mongoose = require("mongoose");

const cakeSchema = new mongoose.Schema(
    {
        cakeName: {
            type: String,
            required: true,
        },

        price: {
            type: Number,
            required: true,
        },

        description: {
            type: String,
        },

        category: {
            type: String,
            required: true,
        },

        images: [
            {
                type: String,
                required: true,
            },
        ],

        baker: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Cake", cakeSchema);
