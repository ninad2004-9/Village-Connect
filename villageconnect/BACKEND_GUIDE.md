# VillageConnect — Backend Integration Guide

## Overview

The frontend is already wired for backend integration. All API calls go through
`src/api/` — changing **one line** (`USE_MOCK = false`) switches the entire app
from local mock data to a real server.

---

## Step 1 — Tech Stack Recommendation

| Layer | Recommended | Alternatives |
|---|---|---|
| Runtime | Node.js 20+ | — |
| Framework | Express.js | Fastify, NestJS |
| Database | MongoDB (Mongoose) | PostgreSQL + Prisma |
| Auth | JWT + bcrypt | Passport.js, Auth0 |
| File uploads | Cloudinary SDK | AWS S3, Supabase Storage |
| ORM | Mongoose | Prisma |
| Deployment | Render / Railway | Vercel, AWS EC2 |

---

## Step 2 — Create the Backend Project

```bash
mkdir villageconnect-backend
cd villageconnect-backend
npm init -y
npm install express mongoose bcryptjs jsonwebtoken cors dotenv multer cloudinary multer-storage-cloudinary
npm install -D nodemon
```

### Folder structure

```
villageconnect-backend/
├── src/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── villageController.js
│   │   └── complaintController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Village.js
│   │   └── Complaint.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── villages.js
│   │   └── complaints.js
│   ├── middleware/
│   │   ├── auth.js       (JWT verification)
│   │   └── upload.js     (Cloudinary multer config)
│   └── app.js
├── .env
└── server.js
```

---

## Step 3 — Environment Variables

Create `.env` in the backend root:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/villageconnect
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

FRONTEND_URL=http://localhost:5173
```

Create `.env` in the **frontend** root:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Step 4 — Database Models

### `src/models/Village.js`
```js
const mongoose = require('mongoose')

const villageSchema = new mongoose.Schema({
  name:         { type: String, required: true, unique: true, trim: true },
  district:     { type: String, required: true },
  state:        { type: String, required: true },
  pincode:      { type: String, default: '' },
  registeredAt: { type: Date, default: Date.now },
})

module.exports = mongoose.model('Village', villageSchema)
```

### `src/models/User.js`
```js
const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true },
  password:  { type: String, required: true, minlength: 6 },
  role:      { type: String, enum: ['user', 'admin'], default: 'user' },
  village:   { type: String, default: null },
  avatar:    { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
})

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// Compare password
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

// Remove password from JSON output
userSchema.methods.toSafeObject = function () {
  const { password, __v, ...safe } = this.toObject()
  return safe
}

module.exports = mongoose.model('User', userSchema)
```

### `src/models/Complaint.js`
```js
const mongoose = require('mongoose')

const photoSchema = new mongoose.Schema({
  url:      String,   // Cloudinary URL
  publicId: String,   // For deletion
})

const complaintSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName:  String,
  village:   { type: String, required: true },
  category:  { type: String, required: true },
  title:     { type: String, required: true },
  body:      { type: String, required: true },
  photos:    [photoSchema],
  status:    { type: String, enum: ['Pending','In Progress','Completed'], default: 'Pending' },
  likes:     { type: Number, default: 0 },
  avatar:    String,
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.model('Complaint', complaintSchema)
```

---

## Step 5 — Middleware

### `src/middleware/auth.js` — JWT verification
```js
const jwt = require('jsonwebtoken')
const User = require('../models/User')

module.exports = async (req, res, next) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided.' })
  }
  try {
    const token   = header.split(' ')[1]
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(payload.userId)
    if (!req.user) return res.status(401).json({ message: 'User not found.' })
    next()
  } catch (e) {
    res.status(401).json({ message: 'Invalid or expired token.' })
  }
}
```

### `src/middleware/upload.js` — Cloudinary photo upload
```js
const cloudinary = require('cloudinary').v2
const { CloudinaryStorage } = require('multer-storage-cloudinary')
const multer = require('multer')

cloudinary.config({
  cloud_name:  process.env.CLOUDINARY_CLOUD_NAME,
  api_key:     process.env.CLOUDINARY_API_KEY,
  api_secret:  process.env.CLOUDINARY_API_SECRET,
})

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'villageconnect/complaints',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
  },
})

module.exports = multer({ storage, limits: { files: 4, fileSize: 5 * 1024 * 1024 } })
```

---

## Step 6 — Controllers

### `src/controllers/authController.js`
```js
const jwt  = require('jsonwebtoken')
const User = require('../models/User')

const signToken = (userId, role) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN })

exports.register = async (req, res) => {
  try {
    const { name, email, password, village } = req.body
    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'Email already registered.' })

    const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    const user = await User.create({ name, email, password, village, avatar: initials })
    const token = signToken(user._id, user.role)
    res.status(201).json({ user: user.toSafeObject(), token })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    const token = signToken(user._id, user.role)
    res.json({ user: user.toSafeObject(), token })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
}

exports.getMe = async (req, res) => {
  res.json({ user: req.user.toSafeObject() })
}

exports.logout = (req, res) => {
  // JWT is stateless — client deletes the token
  res.json({ success: true })
}
```

### `src/controllers/villageController.js`
```js
const Village = require('../models/Village')

exports.getAll = async (req, res) => {
  try {
    const villages = await Village.find().sort({ name: 1 })
    res.json({ villages })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
}

exports.create = async (req, res) => {
  try {
    const { name, district, state, pincode } = req.body
    const existing = await Village.findOne({ name: new RegExp(`^${name}$`, 'i') })
    if (existing) return res.status(400).json({ message: `Village "${name}" is already registered.` })
    const village = await Village.create({ name, district, state, pincode })
    res.status(201).json({ village })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
}
```

### `src/controllers/complaintController.js`
```js
const Complaint = require('../models/Complaint')

exports.getAll = async (req, res) => {
  try {
    const filter = {}
    if (req.query.village) filter.village = req.query.village
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 })
    res.json({ complaints })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
}

exports.create = async (req, res) => {
  try {
    const { category, title, body, village } = req.body
    // req.files comes from multer (Cloudinary upload)
    const photos = (req.files || []).map(f => ({
      url:      f.path,       // Cloudinary secure URL
      publicId: f.filename,
    }))
    const complaint = await Complaint.create({
      userId:   req.user._id,
      userName: req.user.name,
      village:  village || req.user.village,
      avatar:   req.user.avatar,
      category, title, body, photos,
    })
    res.status(201).json({ complaint })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
}

exports.updateStatus = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required.' })
    }
    const { status } = req.body
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    )
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' })
    res.json({ complaint })
  } catch (e) {
    res.status(500).json({ message: e.message })
  }
}
```

---

## Step 7 — Routes

### `src/routes/auth.js`
```js
const router     = require('express').Router()
const ctrl       = require('../controllers/authController')
const protect    = require('../middleware/auth')

router.post('/register', ctrl.register)
router.post('/login',    ctrl.login)
router.post('/logout',   protect, ctrl.logout)
router.get('/me',        protect, ctrl.getMe)

module.exports = router
```

### `src/routes/villages.js`
```js
const router = require('express').Router()
const ctrl   = require('../controllers/villageController')

router.get('/',  ctrl.getAll)
router.post('/', ctrl.create)

module.exports = router
```

### `src/routes/complaints.js`
```js
const router  = require('express').Router()
const ctrl    = require('../controllers/complaintController')
const protect = require('../middleware/auth')
const upload  = require('../middleware/upload')

router.get('/',          protect, ctrl.getAll)
router.post('/',         protect, upload.array('photos', 4), ctrl.create)
router.patch('/:id/status', protect, ctrl.updateStatus)

module.exports = router
```

---

## Step 8 — Main App

### `src/app.js`
```js
const express  = require('express')
const cors     = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const app = express()

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }))
app.use(express.json({ limit: '10mb' }))

app.use('/api/auth',       require('./routes/auth'))
app.use('/api/villages',   require('./routes/villages'))
app.use('/api/complaints', require('./routes/complaints'))

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(console.error)

module.exports = app
```

### `server.js`
```js
const app  = require('./src/app')
const PORT = process.env.PORT || 5000

app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
```

---

## Step 9 — Frontend: Switch from Mock to Real

Open `src/api/config.js` and change **one line**:

```js
// BEFORE (mock mode)
export const USE_MOCK = true

// AFTER (real backend)
export const USE_MOCK = false
```

### Update photo upload in `src/api/complaints.js`

When `USE_MOCK = false`, the `apiCreateComplaint` function must send
`multipart/form-data` instead of JSON so photos go to Cloudinary:

```js
export async function apiCreateComplaint(complaintData, token) {
  // Build FormData for file upload
  const fd = new FormData()
  fd.append('category', complaintData.category)
  fd.append('title',    complaintData.title)
  fd.append('body',     complaintData.body)
  fd.append('village',  complaintData.village)

  // complaintData.photos are { id, base64, name } objects
  // Convert base64 back to Blob for upload
  for (const photo of (complaintData.photos || [])) {
    const res  = await fetch(photo.base64)
    const blob = await res.blob()
    fd.append('photos', blob, photo.name || 'photo.jpg')
  }

  const response = await fetch(`${BASE_URL}${ENDPOINTS.COMPLAINTS}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    // Do NOT set Content-Type — browser sets it with boundary automatically
    body: fd,
  })
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.message || 'Upload failed')
  }
  return response.json()
}
```

---

## Step 10 — Run Everything

```bash
# Terminal 1 — Backend
cd villageconnect-backend
npm run dev     # starts nodemon on port 5000

# Terminal 2 — Frontend
cd villageconnect
npm run dev     # starts Vite on port 5173
```

---

## Step 11 — Deploy

### Backend (Render.com — free tier)
1. Push backend to GitHub
2. New Web Service → connect repo
3. Build: `npm install`, Start: `node server.js`
4. Add all `.env` variables in Render dashboard

### Frontend (Vercel — free tier)
1. Push frontend to GitHub
2. Import project on vercel.com
3. Add env variable: `VITE_API_URL=https://your-backend.onrender.com/api`
4. Deploy

---

## API Endpoint Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| POST | `/api/auth/logout` | ✅ | Logout |
| GET | `/api/villages` | ❌ | List all villages |
| POST | `/api/villages` | ❌ | Register a new village |
| GET | `/api/complaints` | ✅ | Get complaints (filter by `?village=`) |
| POST | `/api/complaints` | ✅ | File complaint + upload photos |
| PATCH | `/api/complaints/:id/status` | ✅ Admin | Update complaint status |

---

## Summary of Changes Made to Frontend

| File | What changed |
|---|---|
| `src/api/config.js` | New — central API config, `USE_MOCK` toggle, `apiFetch` helper |
| `src/api/auth.js` | New — login / register / logout / getMe |
| `src/api/villages.js` | New — fetch villages, register village |
| `src/api/complaints.js` | New — fetch, create, update status |
| `src/api/mockStore.js` | New — in-memory DB that mirrors real backend schema |
| `src/context/AuthContext.jsx` | Updated — uses `apiLogin` / `apiRegister`, stores JWT token |
| `src/pages/LoginPage.jsx` | Updated — 3-tab UI: Sign In, Sign Up, Register Village |
