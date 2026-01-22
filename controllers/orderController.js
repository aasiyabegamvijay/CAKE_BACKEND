const Order = require("../models/Order");
const Cake = require("../models/Cake");

/* ======================
   CREATE ORDER (USER)
====================== */
const createOrder = async (req, res) => {
    try {
        const { cakes, deliveryDate, paymentMethod, address } = req.body;

        if (!cakes || cakes.length === 0)
            return res.status(400).json({ message: "No cakes selected" });

        let totalPrice = 0;

        for (let item of cakes) {
            const cake = await Cake.findById(item.cake);
            if (!cake) return res.status(404).json({ message: "Cake not found" });
            totalPrice += cake.price * item.quantity;
        }

        const order = await Order.create({
            user: req.user._id,
            cakes,
            totalPrice,
            address,
            deliveryDate,
            paymentMethod,
            status: "Placed",
            statusHistory: [{ status: "Placed" }],
        });

        res.status(201).json({ message: "Order placed", order });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/* ======================
   GET ALL ORDERS
====================== */
const getAllOrders = async (req, res) => {
    try {
        let orders = [];

        // USER
        if (req.user.role === "USER") {
            orders = await Order.find({ user: req.user._id })
                .populate({
                    path: "cakes.cake",
                    select: "cakeName price images baker",
                    populate: {
                        path: "baker",
                        select: "Name phone",
                    },
                })
                .populate("user", "Name email phone");
        }

        // BAKER
        if (req.user.role === "BAKER") {
            const bakerCakeIds = await Cake.find({
                baker: req.user._id,
            }).distinct("_id");

            orders = await Order.find({
                "cakes.cake": { $in: bakerCakeIds },
            })
                .populate({
                    path: "cakes.cake",
                    select: "cakeName price images baker",
                    populate: {
                        path: "baker",
                        select: "Name phone",
                    },
                })
                .populate("user", "Name email phone");
        }

        res.json({
            count: orders.length,
            data: orders,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/* ======================
   UPDATE STATUS (BAKER)
====================== */
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Placed", "Accepted", "Preparing", "Ready", "Delivered"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const order = await Order.findById(req.params.id).populate("cakes.cake");
        if (!order) return res.status(404).json({ message: "Order not found" });

        // ✅ baker must own at least ONE cake
        const ownsCake = order.cakes.some(
            (c) => c.cake.baker.toString() === req.user._id.toString()
        );

        if (!ownsCake) {
            return res.status(403).json({ message: "Not your order" });
        }

        order.status = status;
        order.statusHistory.push({ status });
        await order.save();

        res.json({ message: "Status updated successfully", order });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    createOrder,
    getAllOrders,
    updateOrderStatus,
};
