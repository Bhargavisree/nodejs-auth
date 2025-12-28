const isAdminUser = (req, res, next) => {
  if (req.userInfo.role !== "admin") {
    return res.status(401).json({
      success: false,
      message: "Access denied, Only Admin roles can access this",
    });
  }
  next();
};

module.exports = isAdminUser;
