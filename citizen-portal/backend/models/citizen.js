const mongoose = require('mongoose');

const citizenSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [0, 'Age cannot be negative']
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true
  },
  cnic: {
    type: String,
    required: [true, 'CNIC is required'],
    unique: true,
    trim: true,
    validate: {
      validator: function(v) {
        // Simple CNIC validation: e.g. 13-digit format (xxxxx-xxxxxxx-x or just digits)
        // Let's accept letters and numbers or standard Pakistani format: 5 digits - 7 digits - 1 digit or standard 13 digits
        return /^[0-9]{5}-[0-9]{7}-[0-9]{1}$|^[0-9]{13}$/.test(v);
      },
      message: props => `${props.value} is not a valid CNIC format! Format should be xxxxx-xxxxxxx-x or 13 digits.`
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Citizen', citizenSchema);
