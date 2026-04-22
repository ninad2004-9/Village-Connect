const mongoose = require('mongoose')

const photoSchema = new mongoose.Schema({
  url:      { type: String, required: true },   // Cloudinary secure URL
  publicId: { type: String, required: true },   // Used to delete from Cloudinary
})

const complaintSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userName:  { type: String, required: true },
  village:   { type: String, required: true },
  category:  {
    type: String,
    required: true,
    enum: ['Health','Education','Agriculture','Infrastructure','Water Supply','Electricity','Government','Other'],
  },
  title:     { type: String, required: true, trim: true, minlength: 10, maxlength: 120 },
  body:      { type: String, required: true, trim: true, minlength: 30 },
  photos:    [photoSchema],
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed'],
    default: 'Pending',
  },
  likes:     { type: Number, default: 0 },
  avatar:    { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
})

module.exports = mongoose.model('Complaint', complaintSchema)
