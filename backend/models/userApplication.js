const mongoose = require('mongoose');

const academicRecordSchema = new mongoose.Schema({
  degree: { type: String, required: true },
  passingYear: { type: String, required: true },
  board: { type: String, required: true },
  obtainedMarks: String,
  totalMarks: String,
  resultCard: {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    fileName: { type: String, required: true }
  } // Store file as buffer
});

const experienceSchema = new mongoose.Schema({
  company: { type: String, required: true },
  position: { type: String, required: true },
  duration: { type: String, required: true },
  description: String
});

const userApplicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  basicInfo: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    fatherName: { type: String, required: true },
    cnic: String,
    passportNumber: String,
    email: { type: String, required: true },
    phone: { type: String, required: true },
    alternatePhone: String,
    dob: { type: Date, required: true },
    gender: { type: String, required: true },
    bloodGroup: String,
    province: { type: String, required: true },
    district: { type: String, required: true },
    permanentAddress: { type: String, required: true },
    postalAddress: String,
    passportPic: {
      data: { type: Buffer, required: true },
      contentType: { type: String, required: true },
      fileName: { type: String, required: true }
    },
    cnicPic: {
      data: { type: Buffer, required: true },
      contentType: { type: String, required: true },
      fileName: { type: String, required: true }
    },
    cvFile: {
      data: { type: Buffer, required: true },
      contentType: { type: String, required: true },
      fileName: { type: String, required: true }
    }
  },
  academicRecords: [academicRecordSchema],
  experiences: [experienceSchema],
  status: { type: String, default: 'pending', enum: ['pending', 'approved', 'rejected'] },
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('UserApplication', userApplicationSchema);