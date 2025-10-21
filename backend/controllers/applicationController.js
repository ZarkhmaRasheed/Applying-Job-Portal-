const express = require('express');
const router = express.Router();
const UserApplication = require('../models/userApplication');
const { authMiddleware } = require('../middlewares/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure file storage
const storage = multer.diskStorage({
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
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'cvFile') {
      if (file.mimetype === 'application/pdf') cb(null, true);
      else cb(new Error('Only PDF files are allowed for CV'), false);
    } else {
      if (file.mimetype.match(/image\/(png|jpeg|jpg)/)) cb(null, true);
      else cb(new Error('Only image files are allowed'), false);
    }
  }
});

const uploadFiles = upload.fields([
  { name: 'passportPic', maxCount: 1 },
  { name: 'cnicPic', maxCount: 1 },
  { name: 'cvFile', maxCount: 1 },
  { name: 'academicRecords[resultCard]', maxCount: 10 }
]);

function fileToBufferObj(file) {
  if (!file) return undefined;
  const data = fs.readFileSync(file.path);
  return {
    data,
    contentType: file.mimetype,
    fileName: file.originalname,
    filePath: file.path
  };
}

// Helper: convert file buffer to base64 data URL for frontend preview
function bufferToBase64Url(fileObj) {
  if (!fileObj || !fileObj.data) return null;
  const base64 = fileObj.data.toString('base64');
  return `data:${fileObj.contentType};base64,${base64}`;
}

// Submit application
router.post('/submit', authMiddleware, uploadFiles, async (req, res) => {
  try {
    let { basicInfo, academicRecords, experiences } = req.body;
    const files = req.files;

    if (typeof basicInfo === 'string') basicInfo = JSON.parse(basicInfo);
    if (typeof academicRecords === 'string') academicRecords = JSON.parse(academicRecords);
    if (typeof experiences === 'string') experiences = JSON.parse(experiences);

    const processedBasicInfo = {
      ...basicInfo,
      passportPic: fileToBufferObj(files.passportPic && files.passportPic[0]),
      cnicPic: fileToBufferObj(files.cnicPic && files.cnicPic[0]),
      cvFile: fileToBufferObj(files.cvFile && files.cvFile[0])
    };

    let processedAcademicRecords = [];
    if (Array.isArray(academicRecords)) {
      processedAcademicRecords = academicRecords.map((record, index) => ({
        ...record,
        resultCard: fileToBufferObj(files['academicRecords[resultCard]'] && files['academicRecords[resultCard]'][index])
      }));
    }

    // Remove previous application for this user (optional: keep only latest)
    await UserApplication.deleteMany({ userId: req.user.id });

    const application = new UserApplication({
      userId: req.user.id,
      basicInfo: processedBasicInfo,
      academicRecords: processedAcademicRecords,
      experiences
    });

    await application.save();
    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all user applications
router.get('/', authMiddleware, async (req, res) => {
  try {
    const applications = await UserApplication.find({ userId: req.user.id });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get latest application for current user (for pre-filling form)
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const application = await UserApplication.findOne({ userId: req.user.id }).sort({ submittedAt: -1 });
    if (!application) return res.json(null);

    // Convert file buffers to base64 URLs for frontend preview
    const basicInfo = { ...application.basicInfo };
    if (basicInfo.passportPic) basicInfo.passportPic = bufferToBase64Url(basicInfo.passportPic);
    if (basicInfo.cnicPic) basicInfo.cnicPic = bufferToBase64Url(basicInfo.cnicPic);
    if (basicInfo.cvFile) basicInfo.cvFile = basicInfo.cvFile.fileName; // Don't send PDF as base64, just name

    const academicRecords = (application.academicRecords || []).map(record => ({
      ...record.toObject(),
      resultCard: record.resultCard ? bufferToBase64Url(record.resultCard) : null
    }));

    res.json({
      basicInfo,
      academicRecords,
      experiences: application.experiences
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH: Update only basicInfo for current user
router.patch('/me/basicInfo', authMiddleware, upload.fields([
  { name: 'passportPic', maxCount: 1 },
  { name: 'cnicPic', maxCount: 1 },
  { name: 'cvFile', maxCount: 1 }
]), async (req, res) => {
  try {
    let { basicInfo } = req.body;
    const files = req.files;
    if (typeof basicInfo === 'string') basicInfo = JSON.parse(basicInfo);

    // Prepare file fields if present
    if (files.passportPic && files.passportPic[0]) {
      basicInfo.passportPic = fileToBufferObj(files.passportPic[0]);
    }
    if (files.cnicPic && files.cnicPic[0]) {
      basicInfo.cnicPic = fileToBufferObj(files.cnicPic[0]);
    }
    if (files.cvFile && files.cvFile[0]) {
      basicInfo.cvFile = fileToBufferObj(files.cvFile[0]);
    }

    let application = await UserApplication.findOne({ userId: req.user.id }).sort({ submittedAt: -1 });
    if (!application) {
      application = new UserApplication({ userId: req.user.id });
    }
    application.basicInfo = { ...application.basicInfo, ...basicInfo };
    await application.save();
    res.json({ message: 'Basic info updated', application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH: Update only academicRecords for current user
router.patch('/me/academicRecords', authMiddleware, upload.fields([
  { name: 'academicRecords[resultCard]', maxCount: 10 }
]), async (req, res) => {
  try {
    let { academicRecords } = req.body;
    const files = req.files;
    if (typeof academicRecords === 'string') academicRecords = JSON.parse(academicRecords);

    let processedAcademicRecords = [];
    if (Array.isArray(academicRecords)) {
      processedAcademicRecords = academicRecords.map((record, index) => ({
        ...record,
        resultCard: fileToBufferObj(files['academicRecords[resultCard]'] && files['academicRecords[resultCard]'][index])
      }));
    }

    let application = await UserApplication.findOne({ userId: req.user.id }).sort({ submittedAt: -1 });
    if (!application) {
      application = new UserApplication({ userId: req.user.id });
    }
    application.academicRecords = processedAcademicRecords;
    await application.save();
    res.json({ message: 'Academic records updated', application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH: Update only experiences for current user
router.patch('/me/experiences', authMiddleware, async (req, res) => {
  try {
    let { experiences } = req.body;
    if (typeof experiences === 'string') experiences = JSON.parse(experiences);

    let application = await UserApplication.findOne({ userId: req.user.id }).sort({ submittedAt: -1 });
    if (!application) {
      application = new UserApplication({ userId: req.user.id });
    }
    application.experiences = experiences;
    await application.save();
    res.json({ message: 'Experiences updated', application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single application by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const application = await UserApplication.findOne({
      _id: req.params.id,
      userId: req.user.id
    });
    if (!application) return res.status(404).json({ error: 'Application not found' });
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;