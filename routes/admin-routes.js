const express = require("express");
const authMiddleware = require("../middlewares/auth-middleware");
const adminMiddleware = require('../middlewares/admin-middleware');
const router = express.Router();

router.get("/welcome", authMiddleware, adminMiddleware, (req, res) => {
//   const { username, userId, role } = req.userInfo;
  res.status(200).json({
    success: true,
    message: "Welcome to the Admin Page",
    // user: {
    //   _id: userId,
    //   username,
    //   role,
    // },
  });
});

module.exports = router;
