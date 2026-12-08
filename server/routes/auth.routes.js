const express = require("express");
const authGuard = require("../middleware/authGuard");
const {
  register,
  login,
  me,
} = require("../controllers/auth.controller");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authGuard, me);

module.exports = router;
