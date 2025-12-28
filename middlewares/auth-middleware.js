const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const authToken = authHeader && authHeader.split(" ")[1];
  if (!authToken) {
    return res.status(401).json({
      success: false,
      message:
        "Access denied. Please provide the valid token. Continue to login for the token",
    });
  }
  //decode the token
  try {
    const decodedToken = jwt.verify(authToken, process.env.JWT_SECRET_KEY);
    req.userInfo = decodedToken;
    next();
  } catch (e) {
    return res.status(401).json({
      success: false,
      message:
        "Access denied. Please provide the valid token. Continue to login for the token",
    });
  }
};

module.exports = authMiddleware;
