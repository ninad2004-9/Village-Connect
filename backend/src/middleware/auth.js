const jwt  = require('jsonwebtoken')
const User = require('../models/User')

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided. Please log in.' })
    }

    const token   = header.split(' ')[1]
    const payload = jwt.verify(token, process.env.JWT_SECRET)

    // Attach full user to request (excluding password)
    const user = await User.findById(payload.userId).select('-password')
    if (!user) {
      return res.status(401).json({ message: 'User not found. Please log in again.' })
    }

    req.user = user
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expired. Please log in again.' })
    }
    return res.status(401).json({ message: 'Invalid token. Please log in again.' })
  }
}
