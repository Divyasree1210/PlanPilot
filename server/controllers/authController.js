const jwt = require("jsonwebtoken");
const User = require('../models/user');
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// POST /api/auth/register
exports.register = async (req, res, next) => {
  const { name, password } = req.body;
  const email = req.body.email.trim().toLowerCase();

  try {
    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(409).json({
        message: "This email is already registered. Please sign in.",
      });
    }

    const user = await User.create({ name, email, password, phone: req.body.phone });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      token: generateToken(user._id),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This email is already registered. Please sign in.",
      });
    }

    next(error);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};
// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
  });
};