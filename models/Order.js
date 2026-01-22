const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    cakes: [
        {
            cake: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Cake",
                required: true,
            },
            quantity: {
                type: Number,
                default: 1,
            },
            message: {
                type: String,
            },
        },
    ],

    totalPrice: {
        type: Number,
        required: true,
    },

    address: {
        type: String,
        required: true,
    },

    deliveryDate: {
        type: Date,
        required: true,
    },

    status: {
        type: String,
        enum: ["Placed", "Accepted", "Preparing", "Ready", "Delivered"],
        default: "Placed",
    },

    statusHistory: [
        {
            status: String,
            date: {
                type: Date,
                default: Date.now,
            },
        },
    ],

    paymentMethod: {
        type: String,
        enum: ["QR", "COD"],
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
