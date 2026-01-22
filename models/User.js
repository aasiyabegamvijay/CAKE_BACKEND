const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        // Common fields (User + Baker)
        Name: {
            type: String,
            required: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
        },

        password: {
            type: String,
            required: true,
        },

        phone: {
            type: String,
            required: true,
        },

        role: {
            type: String,
            enum: ["USER", "BAKER"],
            default: "USER",
        },

        // Baker-specific fields
        shopName: {
            type: String,
        },

        shopAddress: {
            type: String,
        },

        shopAbout: {
            type: String,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
