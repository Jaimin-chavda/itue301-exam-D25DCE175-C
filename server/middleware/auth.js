const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");
const { ROLES } = require("../config/constants");
const User = require("../models/User");
const asyncHandler = require("./asyncHandler");

const protect = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, jwtSecret);
  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Session expired. Please log in again."
        : "Invalid authentication token";

    return res.status(401).json({ success: false, message });
  }

  const user = await User.findById(decoded.id);

  if (!user || !user.isActive) {
    return res.status(401).json({
      success: false,
      message: "User account is inactive or no longer exists",
    });
  }

  req.user = user;
  next();
});

function authorize(...allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to perform this action",
      });
    }

    next();
  };
}

const adminOnly = [protect, authorize(ROLES.ADMIN)];
const doctorOnly = [protect, authorize(ROLES.DOCTOR)];
const patientOnly = [protect, authorize(ROLES.PATIENT)];

module.exports = {
  protect,
  authorize,
  adminOnly,
  doctorOnly,
  patientOnly,
};
