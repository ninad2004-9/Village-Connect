const Village = require('../models/Village')

// ── GET /api/villages ─────────────────────────────────────────────────────────
exports.getAll = async (req, res) => {
  try {
    const villages = await Village.find().sort({ name: 1 })
    res.json({ villages })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch villages.' })
  }
}

// ── POST /api/villages ────────────────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const { name, district, state, pincode } = req.body

    if (!name || !district || !state) {
      return res.status(400).json({ message: 'Village name, district, and state are required.' })
    }

    // Check for duplicate (case-insensitive)
    const existing = await Village.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') })
    if (existing) {
      return res.status(400).json({ message: `Village "${name}" is already registered.` })
    }

    const village = await Village.create({
      name: name.trim(),
      district: district.trim(),
      state: state.trim(),
      pincode: pincode ? pincode.trim() : '',
    })

    res.status(201).json({ village })
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'This village is already registered.' })
    }
    res.status(500).json({ message: 'Failed to register village.' })
  }
}
