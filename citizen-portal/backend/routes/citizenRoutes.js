const express = require('express');
const router = express.Router();
const Citizen = require('../models/citizen');

// Create citizen record
router.post('/', async (req, res) => {
  try {
    const { name, age, city, cnic } = req.body;
    const citizen = new Citizen({ name, age, city, cnic });
    await citizen.save();
    res.status(201).json(citizen);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'CNIC already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

// Read all citizen records
router.get('/', async (req, res) => {
  try {
    const citizens = await Citizen.find().sort({ createdAt: -1 });
    res.status(200).json(citizens);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update citizen record
router.put('/:id', async (req, res) => {
  try {
    const { name, age, city, cnic } = req.body;
    const citizen = await Citizen.findByIdAndUpdate(
      req.params.id,
      { name, age, city, cnic },
      { new: true, runValidators: true }
    );
    if (!citizen) {
      return res.status(404).json({ message: 'Citizen not found' });
    }
    res.status(200).json(citizen);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'CNIC already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

// Delete citizen record
router.delete('/:id', async (req, res) => {
  try {
    const citizen = await Citizen.findByIdAndDelete(req.params.id);
    if (!citizen) {
      return res.status(404).json({ message: 'Citizen not found' });
    }
    res.status(200).json({ message: 'Citizen deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
