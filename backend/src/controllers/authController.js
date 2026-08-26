const bcrypt = require("bcryptjs");
const { OAuth2Client } = require("google-auth-library");
const { User } = require("../models");
const { signToken } = require("../utils/jwt");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role,
    xp: user.xp,
    authProvider: user.oauthProvider || "local",
  };
}

async function register(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      phone,
      address,
      role = "viewer",
    } = req.body || {};

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        error: "name, email, password and confirmPassword are required",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, error: "Passwords do not match" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ success: false, error: "Password must be at least 8 characters long" });
    }

    if (!Object.prototype.hasOwnProperty.call({ viewer: true, homeowner: true }, role)) {
      return res.status(400).json({ success: false, error: "Invalid role" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ success: false, error: "Email is already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone ? String(phone).trim() : null,
      address: address ? String(address).trim() : null,
      role,
    });
    const token = signToken(user);

    res.status(201).json({ success: true, token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, error: "email and password are required" });
    }

    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, error: "Invalid email or password" });
    }

    const token = signToken(user);
    res.json({ success: true, token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

// Sign-in / sign-up with Google. Expects a Google ID token (credential) from
// Google Identity Services on the frontend: { credential, role? }
async function googleAuth(req, res, next) {
  try {
    const { credential, role = "viewer" } = req.body || {};
    if (!credential) {
      return res.status(400).json({ success: false, error: "Missing Google credential" });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(501).json({
        success: false,
        error: "Google sign-in is not configured on the server yet",
      });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (err) {
      return res.status(401).json({ success: false, error: "Invalid Google credential" });
    }

    if (!payload || !payload.email) {
      return res.status(401).json({ success: false, error: "Invalid Google credential" });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();

    let user = await User.findOne({
      where: { oauthProvider: "google", oauthId: payload.sub },
    });

    if (!user) {
      // Link to an existing local account with the same email, otherwise create one
      user = await User.findOne({ where: { email: normalizedEmail } });

      if (user) {
        user.oauthProvider = user.oauthProvider || "google";
        user.oauthId = user.oauthId || payload.sub;
        await user.save();
      } else {
        user = await User.create({
          name: payload.name || normalizedEmail.split("@")[0],
          email: normalizedEmail,
          passwordHash: null,
          oauthProvider: "google",
          oauthId: payload.sub,
          role: role === "homeowner" ? "homeowner" : "viewer",
        });
      }
    }

    const token = signToken(user);
    res.json({ success: true, token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  res.json({ success: true, user: publicUser(req.user) });
}

module.exports = { register, login, googleAuth, me };