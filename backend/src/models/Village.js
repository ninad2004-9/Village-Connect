const mongoose = require('mongoose')

const villageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Village name is required'],
    unique: true,
    trim: true,
  },
  district: {
    type: String,
    required: [true, 'District is required'],
    trim: true,
  },
  state: {
    type: String,
    required: [true, 'State is required'],
    trim: true,
  },
  pincode: {
    type: String,
    default: '',
    trim: true,
  },
  registeredAt: {
    type: Date,
    default: Date.now,
  },
})

module.exports = mongoose.model('Village', villageSchema)
