/* =====================
   ROLE CHECK MIDDLEWARE
===================== */

exports.isUser = (req, res, next) => {
    if (req.user.role !== "USER") {
        return res.status(403).json({ message: "User access only" });
    }
    next();
};

exports.isBaker = (req, res, next) => {
    if (req.user.role !== "BAKER") {
        return res.status(403).json({ message: "Baker access only" });
    }
    next();
};
