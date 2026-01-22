const Cake = require("../models/Cake");
const fs = require("fs");

/* =========================
   CREATE CAKE
========================= */
const createCake = async (req, res) => {
    try {
        const { cakeName, price, description, category } = req.body;

        if (!cakeName || !category || !req.files?.length) {
            return res.status(400).json({ message: "Required fields missing" });
        }

        const images = req.files.map((file) => file.path);

        const cake = await Cake.create({
            cakeName,
            price,
            description,
            category,
            images,
            baker: req.user._id,
        });

        res.status(201).json({
            message: "Cake created successfully",
            cake,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/* =========================
   GET ALL CAKES
========================= */
const getAllCakes = async (req, res) => {
    try {
        const cakes = await Cake.find().populate(
            "baker",
            "Name phone shopName shopAddress shopAbout"
        );

        res.status(200).json({
            data: cakes,
            count: cakes.length,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/* =========================
   GET SINGLE CAKE
========================= */
const getSingleCake = async (req, res) => {
    try {
        const cake = await Cake.findById(req.params.id).populate(
            "baker",
            "Name phone shopName shopAddress shopAbout"
        );

        if (!cake) {
            return res.status(404).json({ message: "Cake not found" });
        }

        res.status(200).json(cake);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/* =========================
   UPDATE CAKE
========================= */
const editCake = async (req, res) => {
    try {
        const cake = await Cake.findById(req.params.id);

        if (!cake) {
            return res.status(404).json({ message: "Cake not found" });
        }

        // Delete old images if new images uploaded
        if (req.files && req.files.length > 0) {
            cake.images.forEach((img) => {
                if (fs.existsSync(img)) fs.unlinkSync(img);
            });

            cake.images = req.files.map((file) => file.path);
        }

        cake.cakeName = req.body.cakeName || cake.cakeName;
        cake.price = req.body.price || cake.price;
        cake.description = req.body.description || cake.description;
        cake.category = req.body.category || cake.category;

        await cake.save();

        res.status(200).json({
            message: "Cake updated successfully",
            cake,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/* =========================
   DELETE CAKE
========================= */
const deleteCake = async (req, res) => {
    try {
        const cake = await Cake.findById(req.params.id);

        if (!cake) {
            return res.status(404).json({ message: "Cake not found" });
        }

        cake.images.forEach((img) => {
            if (fs.existsSync(img)) fs.unlinkSync(img);
        });

        await Cake.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: "Cake deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/* =========================
   COUNT CAKES
========================= */
const countCake = async (req, res) => {
    try {
        const count = await Cake.countDocuments();
        res.status(200).json({ count });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/* =========================
   GET MY CAKES (BAKER)
========================= */
const getMyCakes = async (req, res) => {
    try {
        const cakes = await Cake.find({ baker: req.user._id });

        res.status(200).json({
            data: cakes,
            count: cakes.length,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


/* =========================
   EXPORTS (IMPORTANT)
========================= */
module.exports = {
    createCake,
    getAllCakes,
    getMyCakes,
    getSingleCake,
    editCake,
    deleteCake,
    countCake,
};
