const jwt  = require('jsonwebtoken')
const User = require('../models/User')

// ── Sign a JWT ────────────────────────────────────────────────────────────────
const signToken = (userId, role) =>
  jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )

// ── POST /api/auth/register ───────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { name, email, password, village } = req.body

    // Validation
    if (!name || !email || !password || !village) {
      return res.status(400).json({ message: 'All fields are required.' })
    }

    // Check duplicate email
    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists.' })
    }

    // Build avatar initials from name
    const avatar = name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)

    const user  = await User.create({ name, email, password, village, avatar })
    const token = signToken(user._id, user.role)

    res.status(201).json({ user: user.toSafeObject(), token })
  } catch (err) {
    // Handle mongoose validation errors
    if (err.name === 'ValidationError') {
      const msg = Object.values(err.errors).map((e) => e.message).join(', ')
      return res.status(400).json({ message: msg })
    }
    res.status(500).json({ message: 'Registration failed. Please try again.' })
  }
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    // Must explicitly select password since it has select: false
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const token = signToken(user._id, user.role)
    res.json({ user: user.toSafeObject(), token })
  } catch (err) {
    res.status(500).json({ message: 'Login failed. Please try again.' })
  }
}

// ── GET /api/auth/me (protected) ─────────────────────────────────────────────
exports.getMe = async (req, res) => {
  res.json({ user: req.user.toSafeObject() })
}

// ── POST /api/auth/logout (protected) ────────────────────────────────────────
// JWT is stateless — the client just deletes the token.
// This endpoint exists for future token blacklist support.
exports.logout = (req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' })
}
