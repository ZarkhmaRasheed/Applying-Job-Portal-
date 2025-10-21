
// controllers/challanController.js
const express = require('express');
const router = express.Router();
const User = require('../models/user');
const UserApplication = require('../models/userApplication');
const { authMiddleware } = require('../middlewares/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure storage for paid challan uploads in uploads/<userId>
const challanStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    let userId = 'unknown_user';
    if (req.user && req.user.id) {
      userId = req.user.id;
    }
    const userDir = path.join('uploads', userId);
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const safeJob = (req.body.jobTitle || 'paidChallan').toString().replace(/[^a-z0-9-_]+/gi, '_');
    cb(null, `${safeJob}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const uploadPaidChallan = multer({
  storage: challanStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // Allow images and PDF
    if (file.mimetype === 'application/pdf' || file.mimetype.match(/image\/(png|jpeg|jpg)/)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, or PDF files are allowed for challan'), false);
    }
  }
});

// Enhanced user data endpoint
router.get('/user-data', authMiddleware, async (req, res) => {
  try {
    // Parallel requests for better performance
    const [user, application] = await Promise.all([
      User.findById(req.user.id, 'name email').lean(),
      UserApplication.findOne({ userId: req.user.id })
        .sort({ submittedAt: -1 })
        .select('basicInfo.cnic')
        .lean()
    ]);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      userName: user.name,
      userEmail: user.email,
      userCNIC: application?.basicInfo?.cnic || 'Not provided'
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to fetch user data',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Upload paid challan
router.post('/upload-paid', authMiddleware, (req, res) => {
  uploadPaidChallan.single('paidChallan')(req, res, async (err) => {
    try {
      if (err) {
        return res.status(400).json({ error: err.message || 'Upload error' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const fileInfo = {
        fileName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        relativePath: req.file.path
      };

      return res.status(201).json({ message: 'Paid challan uploaded successfully', file: fileInfo });
    } catch (error) {
      console.error('Paid challan upload error:', error);
      return res.status(500).json({ error: 'Failed to upload paid challan' });
    }
  });
});

// Alias route: /upload (same behavior)
router.post('/upload', authMiddleware, (req, res) => {
  uploadPaidChallan.single('paidChallan')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload error' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    return res.status(201).json({
      message: 'Paid challan uploaded successfully',
      file: {
        fileName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        relativePath: req.file.path
      }
    });
  });
});

module.exports = router;