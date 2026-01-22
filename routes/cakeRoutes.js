const express = require("express");
const router = express.Router();

const {
    createCake,
    getAllCakes,
    getSingleCake,
    editCake,
    deleteCake,
    countCake,
    getMyCakes
} = require("../controllers/cakeController");

const { protect } = require("../middleware/authMiddleware");
const { isBaker } = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");

// ================= BAKER ROUTES =================
router.post(
    "/",
    protect,
    isBaker,
    upload.array("images", 5),
    createCake
);

router.get(
    "/my-cakes",
    protect,
    isBaker,
    getMyCakes
);

// ================= PUBLIC / ADMIN =================
router.get("/count", countCake);
router.get("/", getAllCakes);
router.get("/:id", getSingleCake);

// ================= BAKER PROTECTED =================
router.put(
    "/:id",
    protect,
    isBaker,
    upload.array("images", 5),
    editCake
);

router.delete("/:id", protect, isBaker, deleteCake);

module.exports = router;
