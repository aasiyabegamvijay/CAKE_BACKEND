const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* =====================
   REGISTER (User / Baker)
===================== */
exports.register = async (req, res) => {
    try {
        const {
            Name,
            email,
            password,
            phone,
            role,
            shopName,
            shopAddress,
            shopAbout,
        } = req.body;

        // Check if email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already registered" });
        }

        // Validate baker fields
        if (role === "BAKER") {
            if (!shopName || !shopAddress || !shopAbout) {
                return res
                    .status(400)
                    .json({ message: "All baker fields are required" });
            }
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        await User.create({
            Name,
            email,
            password: hashedPassword,
            phone,
            role,
            shopName: role === "BAKER" ? shopName : null,
            shopAddress: role === "BAKER" ? shopAddress : null,
            shopAbout: role === "BAKER" ? shopAbout : null,
        });

        res.status(201).json({
            message: "Registration successful",
        });
    } catch (error) {
        res.status(500).json({ message: "Registration failed" });
    }
};

/* =====================
   LOGIN (User + Baker)
===================== */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            role: user.role,
        });
    } catch (error) {
        res.status(500).json({ message: "Login failed" });
    }
};

/* =====================
   GET SINGLE USER / BAKER BY ID
===================== */
exports.getSingleUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch user" });
    }
};

/* =====================
   GET ALL USERS
===================== */
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: "USER" }).select("-password");
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch users" });
    }
};

/* =====================
   GET ALL BAKERS
===================== */
exports.getAllBakers = async (req, res) => {
    try {
        const bakers = await User.find({ role: "BAKER" }).select("-password");
        res.status(200).json(bakers);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch bakers" });
    }
};

/* =====================
   AUTH CHECK MIDDLEWARE
===================== */
exports.protect = async (req, res, next) => {
  let token;

  // Check Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user to request (without password)
      req.user = await User.findById(decoded.id).select("-password");

      next(); // Allow access
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, invalid token" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};
