



require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { authMiddleware } = require('./middlewares/authMiddleware');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// MongoDB Connection
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/peimaDB';
mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB successfully'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/challan', require('./controllers/challanController'));
app.use('/api/auth', require('./controllers/authController'));
app.use('/api/auth', require('./controllers/changePasswordController'));
app.use('/api/applications', require('./controllers/applicationController'));

// Fallback direct upload route to guarantee availability
const challanStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userId = (req.user && req.user.id) ? req.user.id : 'unknown_user';
    const userDir = path.join('uploads', userId);
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const job = (req.body.jobTitle || 'paidChallan').toString().replace(/[^a-z0-9-_]+/gi, '_');
    cb(null, `${job}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});
const uploadPaidChallan = multer({
  storage: challanStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || /image\/(png|jpeg|jpg)/.test(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG, or PDF files are allowed for challan'), false);
  }
});
app.post('/api/challan/upload-paid', authMiddleware, (req, res) => {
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

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});




