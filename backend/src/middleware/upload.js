const cloudinary            = require('cloudinary').v2
const { CloudinaryStorage } = require('multer-storage-cloudinary')
const multer                = require('multer')

// Configure Cloudinary using .env credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder:           'villageconnect/complaints',
    allowed_formats:  ['jpg', 'jpeg', 'png', 'webp'],
    transformation:   [{ width: 1200, crop: 'limit', quality: 'auto:good' }],
    // public_id is auto-generated
  },
})

const upload = multer({
  storage,
  limits: {
    files:    4,                    // max 4 photos per complaint
    fileSize: 5 * 1024 * 1024,      // max 5 MB per file
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'), false)
    }
    cb(null, true)
  },
})

module.exports = upload
