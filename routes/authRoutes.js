const express = require("express");
const {
    register,
    login,
    getSingleUser,
    getAllUsers,
    getAllBakers,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// Get data

router.get("/users", protect, getAllUsers);
router.get("/bakers", protect, getAllBakers);
router.get("/user/:id", protect, getSingleUser);


module.exports = router;
