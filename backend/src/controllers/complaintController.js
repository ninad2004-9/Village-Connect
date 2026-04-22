const Complaint = require('../models/Complaint')

// ── GET /api/complaints ───────────────────────────────────────────────────────
// Admin → all complaints  |  User → only their village
exports.getAll = async (req, res) => {
  try {
    const filter = {}

    if (req.user.role === 'admin') {
      // Admin can optionally filter by village via query param
      if (req.query.village && req.query.village !== 'All') {
        filter.village = req.query.village
      }
    } else {
      // Regular user only sees their own village
      filter.village = req.user.village
    }

    // Optional status filter
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status
    }

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 })
    res.json({ complaints })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch complaints.' })
  }
}

// ── POST /api/complaints ──────────────────────────────────────────────────────
// Accepts multipart/form-data (photos uploaded via multer → Cloudinary)
exports.create = async (req, res) => {
  try {
    const { category, title, body } = req.body

    if (!category || !title || !body) {
      return res.status(400).json({ message: 'Category, title, and description are required.' })
    }

    // req.files is populated by multer-storage-cloudinary
    const photos = (req.files || []).map((f) => ({
      url:      f.path,      // Cloudinary secure_url
      publicId: f.filename,  // Cloudinary public_id
    }))

    const complaint = await Complaint.create({
      userId:   req.user._id,
      userName: req.user.name,
      village:  req.user.village,
      avatar:   req.user.avatar,
      category,
      title,
      body,
      photos,
    })

    res.status(201).json({ complaint })
  } catch (err) {
    if (err.name === 'ValidationError') {
      const msg = Object.values(err.errors).map((e) => e.message).join(', ')
      return res.status(400).json({ message: msg })
    }
    res.status(500).json({ message: 'Failed to create complaint.' })
  }
}

// ── PATCH /api/complaints/:id/status  (admin only) ───────────────────────────
exports.updateStatus = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required.' })
    }

    const { status } = req.body
    const allowed = ['Pending', 'In Progress', 'Completed']
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(', ')}.` })
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' })
    }

    res.json({ complaint })
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status.' })
  }
}
