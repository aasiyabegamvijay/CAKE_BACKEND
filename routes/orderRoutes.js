const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { isUser, isBaker } = require("../middleware/roleMiddleware");

const {
    createOrder,
    getAllOrders,
    updateOrderStatus,
} = require("../controllers/orderController");

// USER
router.post("/", protect, isUser, createOrder);

// USER + BAKER
router.get("/", protect, getAllOrders);

// BAKER
router.put("/:id/status", protect, isBaker, updateOrderStatus);

module.exports = router;
