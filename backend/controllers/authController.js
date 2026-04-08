const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const getGoogleClient = () => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return null;
  return new OAuth2Client(clientId);
};

const signup = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Database unavailable" });
    }

    const { name, email, password, monthlyBudget } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      monthlyBudget: monthlyBudget || 0,
    });

    return res.status(201).json({
      message: "User created successfully",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        monthlyBudget: user.monthlyBudget,
        profileImage: user.profileImage || "",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Signup failed", error: error.message });
  }
};

const login = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Database unavailable" });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    return res.status(200).json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        monthlyBudget: user.monthlyBudget,
        profileImage: user.profileImage || "",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed", error: error.message });
  }
};

const googleLogin = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Database unavailable" });
    }

    const client = getGoogleClient();
    if (!client) {
      return res.status(500).json({ message: "Google login is not configured on the server" });
    }

    const { credential } = req.body;
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload?.email ? String(payload.email).toLowerCase().trim() : "";
    const name = payload?.name ? String(payload.name).trim() : "";
    const picture = payload?.picture ? String(payload.picture).trim() : "";

    if (!email) {
      return res.status(401).json({ message: "Google authentication failed" });
    }

    let user = await User.findOne({ email });
    if (!user) {
      const randomPassword = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      user = await User.create({
        name: name || email.split("@")[0],
        email,
        password: hashedPassword,
        monthlyBudget: 0,
        profileImage: picture || "",
      });
    } else if (picture && !user.profileImage) {
      user.profileImage = picture;
      await user.save();
    }

    return res.status(200).json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        monthlyBudget: user.monthlyBudget,
        profileImage: user.profileImage || "",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Google login failed", error: error.message });
  }
};

const updateMonthlyBudget = async (req, res) => {
  try {
    const budget = Number(req.body.monthlyBudget);
    if (!Number.isFinite(budget) || budget < 0) {
      return res.status(400).json({ message: "Monthly budget must be a valid non-negative number" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.monthlyBudget = budget;
    await user.save();

    return res.status(200).json({
      message: "Monthly budget updated",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        monthlyBudget: user.monthlyBudget,
        profileImage: user.profileImage || "",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not update monthly budget", error: error.message });
  }
};

const updateProfileImage = async (req, res) => {
  try {
    const profileImage = typeof req.body.profileImage === "string" ? req.body.profileImage.trim() : "";

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.profileImage = profileImage;
    await user.save();

    return res.status(200).json({
      message: "Profile picture updated",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        monthlyBudget: user.monthlyBudget,
        profileImage: user.profileImage || "",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not update profile picture", error: error.message });
  }
};

module.exports = { signup, login, googleLogin, updateMonthlyBudget, updateProfileImage };
