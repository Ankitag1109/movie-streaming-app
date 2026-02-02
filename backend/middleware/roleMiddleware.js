exports.adminOnly = (req, res, next) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .json({ message: "Not authorized - no user found" });
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    return next();
  } catch (error) {
    console.error("Role middleware error:", error);
    return res.status(500).json({
      message: "Server error in role verification",
      error: error.message,
    });
  }
};
