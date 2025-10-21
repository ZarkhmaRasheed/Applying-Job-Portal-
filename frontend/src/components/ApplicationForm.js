
import React, { useState, useEffect } from 'react';
import './ApplicationForm.css';
import ApplicationPreview from './ApplicationPreview';

const ApplicationForm = ({ onSuccess, initialData }) => {
  // Basic Information State
  const [basicInfo, setBasicInfo] = useState({
    firstName: '',
    lastName: '',
    fatherName: '',
    cnic: '',
    cvFile: null,
    passportNumber: '',
    email: '',
    phone: '',
    alternatePhone: '',
    dob: '',
    gender: '',
    bloodGroup: '',
    province: '',
    district: '',
    permanentAddress: '',
    postalAddress: '',
    sameAsPermanent: true,
    passportPic: null,
    cnicPic: null,
  });

  // Academic Records State
  const [academicRecords, setAcademicRecords] = useState([]);
  const [newAcademicRecord, setNewAcademicRecord] = useState({
    degree: '',
    passingYear: '',
    board: '',
    obtainedMarks: '',
    totalMarks: '',
    resultCard: null
  });
  const [editingAcademicIndex, setEditingAcademicIndex] = useState(null);

  // Experience State
  const [experiences, setExperiences] = useState([]);
  const [newExperience, setNewExperience] = useState({
    company: '',
    position: '',
    duration: '',
    description: ''
  });
  const [editingExperienceIndex, setEditingExperienceIndex] = useState(null);

  // Form Navigation State
  const [currentStep, setCurrentStep] = useState(1);

  // Error State
  const [errors, setErrors] = useState({
    basicInfo: {},
    academicRecords: [],
    experiences: []
  });

  // Pre-fill form with initialData
  useEffect(() => {
    if (initialData) {
      setBasicInfo({
        ...basicInfo,
        ...initialData.basicInfo,
        dob: initialData.basicInfo?.dob
          ? new Date(initialData.basicInfo.dob).toISOString().split('T')[0]
          : '',
        passportPic: initialData.basicInfo?.passportPic || null,
        cnicPic: initialData.basicInfo?.cnicPic || null,
        cvFile: initialData.basicInfo?.cvFile || null,
      });
      setAcademicRecords(initialData.academicRecords || []);
      setExperiences(initialData.experiences || []);
    }
    // eslint-disable-next-line
  }, [initialData]);

  // ... rest of your code (no changes needed to handleBasicInfoChange, handleBasicInfoFileUpload, etc.)

  // Handle Basic Information Change
  const handleBasicInfoChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    
    setBasicInfo({
      ...basicInfo,
      [name]: fieldValue,
    });
    
    if (errors.basicInfo[name]) {
      setErrors({
        ...errors,
        basicInfo: {
          ...errors.basicInfo,
          [name]: null
        }
      });
    }
  };

  // Handle File Upload for Basic Info
  const handleBasicInfoFileUpload = (e) => {
    const { name, files } = e.target;
    const file = files[0];
    
    let error = null;
    
    if (!file) {
      error = 'File is required';
    } else if (name === 'cvFile') {
      if (!file.type.match('application/pdf')) {
        error = 'Only PDF files are allowed for CV';
      } else if (file.size > 5 * 1024 * 1024) {
        error = 'CV file size should be less than 5MB';
      }
    } else if (!file.type.match(/image\/(png|jpeg|jpg)/)) {
      error = 'Only PNG, JPG, or JPEG files are allowed';
    } else if (file.size > 167.2 * 1024) {
      error = 'File size should be less than 167.2KB';
    }

    setBasicInfo({
      ...basicInfo,
      [name]: file,
    });

    setErrors({
      ...errors,
      basicInfo: {
        ...errors.basicInfo,
        [name]: error
      }
    });
  };

  // Handle New Academic Record Change
  const handleNewAcademicChange = (e) => {
    const { name, value } = e.target;
    setNewAcademicRecord({
      ...newAcademicRecord,
      [name]: value
    });
  };

  // Handle New Academic File Upload
  const handleNewAcademicFileUpload = (e) => {
    const { files } = e.target;
    const file = files[0];

    if (!file) {
      // If editing and there is already a resultCard (string), keep it
      if (typeof newAcademicRecord.resultCard === 'string') {
        return;
      }
      setNewAcademicRecord({
        ...newAcademicRecord,
        resultCard: null
      });
      return;
    }

    let error = null;

    if (!file.type.match(/(image.*|application\/pdf)/)) {
      error = 'Only image or PDF files are allowed';
    } else if (file.size > 5 * 1024 * 1024) {
      error = 'File size should be less than 5MB';
    }

    setNewAcademicRecord({
      ...newAcademicRecord,
      resultCard: file
    });
  };

  // Add New Academic Record
  const addAcademicRecord = () => {
    // Accept both file object and string (already uploaded)
    if (!newAcademicRecord.degree || !newAcademicRecord.passingYear || !newAcademicRecord.board || !(newAcademicRecord.resultCard || typeof newAcademicRecord.resultCard === 'string')) {
      alert('Please fill all required fields');
      return;
    }

    if (editingAcademicIndex !== null) {
      const updatedRecords = [...academicRecords];
      updatedRecords[editingAcademicIndex] = newAcademicRecord;
      setAcademicRecords(updatedRecords);
      setEditingAcademicIndex(null);
    } else {
      setAcademicRecords([...academicRecords, newAcademicRecord]);
    }

    setNewAcademicRecord({
      degree: '',
      passingYear: '',
      board: '',
      obtainedMarks: '',
      totalMarks: '',
      resultCard: null
    });
  };

  // Remove Academic Record
  const removeAcademicRecord = (index) => {
    const updatedRecords = [...academicRecords];
    updatedRecords.splice(index, 1);
    setAcademicRecords(updatedRecords);
  };

  // Edit Academic Record
  const editAcademicRecord = (index) => {
    const recordToEdit = academicRecords[index];
    setNewAcademicRecord({
      degree: recordToEdit.degree,
      passingYear: recordToEdit.passingYear,
      board: recordToEdit.board,
      obtainedMarks: recordToEdit.obtainedMarks,
      totalMarks: recordToEdit.totalMarks,
      resultCard: recordToEdit.resultCard
    });
    setEditingAcademicIndex(index);
  };

  // Handle New Experience Change
  const handleNewExperienceChange = (e) => {
    const { name, value } = e.target;
    setNewExperience({
      ...newExperience,
      [name]: value
    });
  };

  // Add New Experience
  const addExperience = () => {
    if (!newExperience.company || !newExperience.position || !newExperience.duration) {
      alert('Please fill all required fields');
      return;
    }

    if (editingExperienceIndex !== null) {
      const updatedExperiences = [...experiences];
      updatedExperiences[editingExperienceIndex] = newExperience;
      setExperiences(updatedExperiences);
      setEditingExperienceIndex(null);
    } else {
      setExperiences([...experiences, newExperience]);
    }

    setNewExperience({
      company: '',
      position: '',
      duration: '',
      description: ''
    });
  };

  // Remove Experience
  const removeExperience = (index) => {
    const updatedExperiences = [...experiences];
    updatedExperiences.splice(index, 1);
    setExperiences(updatedExperiences);
  };

  // Edit Experience
  const editExperience = (index) => {
    const experienceToEdit = experiences[index];
    setNewExperience({
      company: experienceToEdit.company,
      position: experienceToEdit.position,
      duration: experienceToEdit.duration,
      description: experienceToEdit.description
    });
    setEditingExperienceIndex(index);
  };

  // Validate Basic Information
  const validateBasicInfo = () => {
    const newErrors = {
      ...errors,
      basicInfo: {}
    };

    if (!basicInfo.firstName.trim()) newErrors.basicInfo.firstName = 'First name is required';
    if (!basicInfo.lastName.trim()) newErrors.basicInfo.lastName = 'Last name is required';
    if (!basicInfo.fatherName.trim()) newErrors.basicInfo.fatherName = 'Father name is required';
    if (!basicInfo.cnic.trim() && !basicInfo.passportNumber.trim()) {
      newErrors.basicInfo.cnic = 'CNIC or Passport number is required';
    }
    if (!basicInfo.cvFile) newErrors.basicInfo.cvFile = 'CV is required';
    if (!basicInfo.email.trim()) newErrors.basicInfo.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(basicInfo.email)) newErrors.basicInfo.email = 'Email is invalid';
    if (!basicInfo.phone.trim()) newErrors.basicInfo.phone = 'Phone number is required';
    if (!basicInfo.dob) newErrors.basicInfo.dob = 'Date of birth is required';
    if (!basicInfo.gender) newErrors.basicInfo.gender = 'Gender is required';
    if (!basicInfo.province) newErrors.basicInfo.province = 'Province is required';
    if (!basicInfo.district) newErrors.basicInfo.district = 'District is required';
    if (!basicInfo.permanentAddress.trim()) newErrors.basicInfo.permanentAddress = 'Permanent address is required';
    if (!basicInfo.postalAddress.trim() && !basicInfo.sameAsPermanent) {
      newErrors.basicInfo.postalAddress = 'Postal address is required';
    }
    if (!basicInfo.passportPic) newErrors.basicInfo.passportPic = 'Passport photo is required';
    if (!basicInfo.cnicPic) newErrors.basicInfo.cnicPic = 'CNIC photo is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors.basicInfo).length === 0;
  };

  // Validate Academic Records
  const validateAcademicRecords = () => {
    if (academicRecords.length === 0) {
      alert('Please add at least one academic record');
      return false;
    }
    return true;
  };

  const [submittedApplication, setSubmittedApplication] = useState(null);

  

const handleSubmit = async (e) => {
  e.preventDefault();

  const isBasicValid = validateBasicInfo();
  const isAcademicValid = validateAcademicRecords();

  if (isBasicValid && isAcademicValid) {
    try {
      const formData = new FormData();

      // Append basic info as JSON string (excluding files)
      const basicInfoCopy = { ...basicInfo };
      delete basicInfoCopy.passportPic;
      delete basicInfoCopy.cnicPic;
      delete basicInfoCopy.cvFile;
      formData.append('basicInfo', JSON.stringify(basicInfoCopy));

      // Append files for basic info
      if (basicInfo.passportPic) formData.append('passportPic', basicInfo.passportPic);
      if (basicInfo.cnicPic) formData.append('cnicPic', basicInfo.cnicPic);
      if (basicInfo.cvFile) formData.append('cvFile', basicInfo.cvFile);

      // Append academic records as JSON string (excluding files)
      const academicRecordsCopy = academicRecords.map(record => {
        const rec = { ...record };
        delete rec.resultCard;
        return rec;
      });
      formData.append('academicRecords', JSON.stringify(academicRecordsCopy));

      // Append academic record files
      academicRecords.forEach((record, index) => {
        if (record.resultCard) {
          formData.append('academicRecords[resultCard]', record.resultCard);
        }
      });

      // Append experiences as JSON string
      formData.append('experiences', JSON.stringify(experiences));

      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:5000/api/applications/submit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Submission failed');
      }

      alert('Application submitted successfully!');
      const submittedData = {
        basicInfo: basicInfo,
        academicRecords: academicRecords,
        experiences: experiences
      };
      if (onSuccess) {
        onSuccess(submittedData);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  }
};

// Helper: Fetch latest application and update preview
const fetchAndSetLatestApplication = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/applications/me', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (response.ok) {
    const data = await response.json();
    setSubmittedApplication(data);
    // Do NOT call onSuccess here
  }
};

// Helper: Save basic info to backend
const saveBasicInfo = async () => {
  const formData = new FormData();
  const basicInfoCopy = { ...basicInfo };
  delete basicInfoCopy.passportPic;
  delete basicInfoCopy.cnicPic;
  delete basicInfoCopy.cvFile;
  formData.append('basicInfo', JSON.stringify(basicInfoCopy));
  if (basicInfo.passportPic) formData.append('passportPic', basicInfo.passportPic);
  if (basicInfo.cnicPic) formData.append('cnicPic', basicInfo.cnicPic);
  if (basicInfo.cvFile) formData.append('cvFile', basicInfo.cvFile);
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/applications/me/basicInfo', {
    method: 'PATCH',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  if (!response.ok) throw new Error('Failed to save basic info');
};

// Helper: Save academic records to backend
const saveAcademicRecords = async () => {
  const formData = new FormData();
  const academicRecordsCopy = academicRecords.map(record => {
    const rec = { ...record };
    delete rec.resultCard;
    return rec;
  });
  formData.append('academicRecords', JSON.stringify(academicRecordsCopy));
  academicRecords.forEach((record, index) => {
    if (record.resultCard && typeof record.resultCard !== 'string') {
      formData.append('academicRecords[resultCard]', record.resultCard);
    }
  });
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/applications/me/academicRecords', {
    method: 'PATCH',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  if (!response.ok) throw new Error('Failed to save academic records');
};

// Helper: Save experiences to backend
const saveExperiences = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/applications/me/experiences', {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ experiences })
  });
  if (!response.ok) throw new Error('Failed to save experiences');
};

// Next Step
const nextStep = async () => {
  try {
    if (currentStep === 1) {
      if (validateBasicInfo()) {
        await saveBasicInfo();
        await fetchAndSetLatestApplication();
        setCurrentStep(currentStep + 1);
      }
    } else if (currentStep === 2) {
      if (validateAcademicRecords()) {
        await saveAcademicRecords();
        await fetchAndSetLatestApplication();
        setCurrentStep(currentStep + 1);
      }
    }
    // Do NOT call onSuccess here
  } catch (error) {
    alert(error.message);
  }
};

  // Previous Step
  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1) + ' ' + sizes[i]);
  };

  // Blood group options
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // Province options (for Pakistan)
  const provinces = ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Gilgit-Baltistan', 'Azad Kashmir'];

  // Helper to get preview src for images (base64, URL, or File)
  function getImagePreviewSrc(file) {
    if (!file) return null;
    if (typeof file === 'string') return file; // base64 or URL
    if (file instanceof File || file instanceof Blob) return URL.createObjectURL(file);
    return null;
  }

  // Render Academic Records
  const renderAcademicRecords = () => {
    return (
      <div className="academic-records-container">
        
      <table className="academic-records-table">
          <thead>
            <tr>
              <th>University / Board</th>
              <th>Passing Year</th>
              <th>Obtained Marks</th>
              <th>Total Marks</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {academicRecords.map((record, index) => (
              <React.Fragment key={index}>
                <tr className="academic-record-row">
                  <td>
                    <strong>({record.degree})</strong>
                    <div>{record.board}</div>
                  </td>
                  <td>{record.passingYear}</td>
                  <td>{record.obtainedMarks || '-'}</td>
                  <td>{record.totalMarks || '-'}</td>
                  <td className="actions-cell">
                    <button 
                      type="button"
                      className="edit-btn"
                      onClick={() => editAcademicRecord(index)}
                    >
                      Edit
                    </button>
                    <button 
                      type="button"
                      className="remove-btn"
                      onClick={() => removeAcademicRecord(index)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
                {record.resultCard && (
                  <tr className="result-card-row">
                    <td colSpan="5">
                      <div className="result-card-container">
                        <h5>Result Card:</h5>
                        <img 
                          src={getImagePreviewSrc(record.resultCard)}
                          alt="Result card" 
                          className="result-card-image"
                        />
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>



        <div className="add-academic-section">
          <h3>{editingAcademicIndex !== null ? 'Edit Academic Record' : 'Add New Academic Record'}</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="new-degree" className="required">Degree</label>
              <select
                id="new-degree"
                name="degree"
                value={newAcademicRecord.degree}
                onChange={handleNewAcademicChange}
              >
                <option value="">Select Degree</option>
                <option value="Matric">Matric</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Bachelor">Bachelor</option>
                <option value="Master">Master</option>
                <option value="PhD">PhD</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="new-passingYear" className="required">Passing Year</label>
              <input
                type="text"
                id="new-passingYear"
                name="passingYear"
                value={newAcademicRecord.passingYear}
                onChange={handleNewAcademicChange}
                placeholder="Enter passing year"
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="new-board" className="required">Board/University</label>
            <input
              type="text"
              id="new-board"
              name="board"
              value={newAcademicRecord.board}
              onChange={handleNewAcademicChange}
              placeholder="Enter board/university name"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="new-obtainedMarks">Obtained Marks</label>
              <input
                type="text"
                id="new-obtainedMarks"
                name="obtainedMarks"
                value={newAcademicRecord.obtainedMarks}
                onChange={handleNewAcademicChange}
                placeholder="Enter obtained marks"
              />
            </div>
            <div className="form-group">
              <label htmlFor="new-totalMarks">Total Marks</label>
              <input
                type="text"
                id="new-totalMarks"
                name="totalMarks"
                value={newAcademicRecord.totalMarks}
                onChange={handleNewAcademicChange}
                placeholder="Enter total marks"
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="new-resultCard" className="required">Result Card</label>
            <input
              type="file"
              id="new-resultCard"
              onChange={handleNewAcademicFileUpload}
              accept="image/*,application/pdf"
            />
            {newAcademicRecord.resultCard && (
              <div className="file-info">
                <p>{typeof newAcademicRecord.resultCard === 'string' 
                  ? 'File already uploaded' 
                  : newAcademicRecord.resultCard.name}</p>
                {typeof newAcademicRecord.resultCard !== 'string' && (
                  <p>{formatFileSize(newAcademicRecord.resultCard.size)}</p>
                )}
              </div>
            )}
          </div>
          <button 
            type="button" 
            className="add-btn"
            onClick={addAcademicRecord}
          >
            {editingAcademicIndex !== null ? 'Update Record' : 'Add Academic Record'}
          </button>
          {editingAcademicIndex !== null && (
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setNewAcademicRecord({
                  degree: '',
                  passingYear: '',
                  board: '',
                  obtainedMarks: '',
                  totalMarks: '',
                  resultCard: null
                });
                setEditingAcademicIndex(null);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    );
  };

  // Render Experiences
  const renderExperiences = () => {
    return (
      <div className="experiences-container">
        <table className="experiences-table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Position</th>
              <th>Duration</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {experiences.map((exp, index) => (
              <tr key={index} className="experience-row">
                <td>{exp.company}</td>
                <td>{exp.position}</td>
                <td>{exp.duration}</td>
                <td className="actions-cell">
                  <button 
                    type="button"
                    className="edit-btn"
                    onClick={() => editExperience(index)}
                  >
                    Edit
                  </button>
                  <button 
                    type="button"
                    className="remove-btn"
                    onClick={() => removeExperience(index)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="add-experience-section">
          <h3>{editingExperienceIndex !== null ? 'Edit Experience' : 'Add New Experience'}</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="new-company" className="required">Company</label>
              <input
                type="text"
                id="new-company"
                name="company"
                value={newExperience.company}
                onChange={handleNewExperienceChange}
                placeholder="Enter company name"
              />
            </div>
            <div className="form-group">
              <label htmlFor="new-position" className="required">Position</label>
              <input
                type="text"
                id="new-position"
                name="position"
                value={newExperience.position}
                onChange={handleNewExperienceChange}
                placeholder="Enter your position"
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="new-duration" className="required">Duration</label>
            <input
              type="text"
              id="new-duration"
              name="duration"
              value={newExperience.duration}
              onChange={handleNewExperienceChange}
              placeholder="e.g., 2018-2020"
            />
          </div>
          <div className="form-group">
            <label htmlFor="new-description">Job Description</label>
            <textarea
              id="new-description"
              name="description"
              value={newExperience.description}
              onChange={handleNewExperienceChange}
              placeholder="Describe your responsibilities"
            />
          </div>
          <button 
            type="button" 
            className="add-btn"
            onClick={addExperience}
          >
            {editingExperienceIndex !== null ? 'Update Experience' : 'Add Experience'}
          </button>
          {editingExperienceIndex !== null && (
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setNewExperience({
                  company: '',
                  position: '',
                  duration: '',
                  description: ''
                });
                setEditingExperienceIndex(null);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="application-form-container">
      <h1>Job Application Form</h1>
      <div className="progress-bar">
        <div className={`progress-step ${currentStep >= 1 ? 'active' : ''}`}>1. Basic Info</div>
        <div className={`progress-step ${currentStep >= 2 ? 'active' : ''}`}>2. Academic Record</div>
        <div className={`progress-step ${currentStep >= 3 ? 'active' : ''}`}>3. Experience</div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="form-step">
            <h2>Basic Information</h2>
            
            {/* Personal Information Section */}
            <div className="form-section">
              <h3>Personal Information</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName" className="required">First Name</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={basicInfo.firstName}
                    onChange={handleBasicInfoChange}
                    placeholder="Enter your first name"
                    className={errors.basicInfo.firstName ? 'error' : ''}
                  />
                  {errors.basicInfo.firstName && <div className="error-message">{errors.basicInfo.firstName}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="lastName" className="required">Last Name</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={basicInfo.lastName}
                    onChange={handleBasicInfoChange}
                    placeholder="Enter your last name"
                    className={errors.basicInfo.lastName ? 'error' : ''}
                  />
                  {errors.basicInfo.lastName && <div className="error-message">{errors.basicInfo.lastName}</div>}
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="fatherName" className="required">Father Name</label>
                <input
                  type="text"
                  id="fatherName"
                  name="fatherName"
                  value={basicInfo.fatherName}
                  onChange={handleBasicInfoChange}
                  placeholder="Enter your father's name"
                  className={errors.basicInfo.fatherName ? 'error' : ''}
                />
                {errors.basicInfo.fatherName && <div className="error-message">{errors.basicInfo.fatherName}</div>}
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="cnic">CNIC</label>
                  <input
                    type="text"
                    id="cnic"
                    name="cnic"
                    value={basicInfo.cnic}
                    onChange={handleBasicInfoChange}
                    placeholder="XXXXX-XXXXXXX-X"
                    className={errors.basicInfo.cnic ? 'error' : ''}
                  />
                  {errors.basicInfo.cnic && <div className="error-message">{errors.basicInfo.cnic}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="passportNumber">Passport Number</label>
                  <input
                    type="text"
                    id="passportNumber"
                    name="passportNumber"
                    value={basicInfo.passportNumber}
                    onChange={handleBasicInfoChange}
                    placeholder="Enter passport number"
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="dob" className="required">Date of Birth</label>
                  <input
                    type="date"
                    id="dob"
                    name="dob"
                    value={basicInfo.dob}
                    onChange={handleBasicInfoChange}
                    className={errors.basicInfo.dob ? 'error' : ''}
                  />
                  {errors.basicInfo.dob && <div className="error-message">{errors.basicInfo.dob}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="gender" className="required">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    value={basicInfo.gender}
                    onChange={handleBasicInfoChange}
                    className={errors.basicInfo.gender ? 'error' : ''}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.basicInfo.gender && <div className="error-message">{errors.basicInfo.gender}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="bloodGroup">Blood Group</label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    value={basicInfo.bloodGroup}
                    onChange={handleBasicInfoChange}
                  >
                    <option value="">Select Blood Group</option>
                    {bloodGroups.map(group => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            {/* Contact Information Section */}
            <div className="form-section">
              <h3>Contact Information</h3>
              
              <div className="form-group">
                <label htmlFor="email" className="required">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={basicInfo.email}
                  onChange={handleBasicInfoChange}
                  placeholder="Enter your email"
                  className={errors.basicInfo.email ? 'error' : ''}
                />
                {errors.basicInfo.email && <div className="error-message">{errors.basicInfo.email}</div>}
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="phone" className="required">Mobile Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={basicInfo.phone}
                    onChange={handleBasicInfoChange}
                    placeholder="Enter your phone number"
                    className={errors.basicInfo.phone ? 'error' : ''}
                  />
                  {errors.basicInfo.phone && <div className="error-message">{errors.basicInfo.phone}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="alternatePhone">Alternate Contact Number</label>
                  <input
                    type="tel"
                    id="alternatePhone"
                    name="alternatePhone"
                    value={basicInfo.alternatePhone}
                    onChange={handleBasicInfoChange}
                    placeholder="Enter alternate phone number"
                  />
                </div>
              </div>
            </div>
            
            {/* Address Information Section */}
            <div className="form-section">
              <h3>Address Information</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="province" className="required">Province of Domicile</label>
                  <select
                    id="province"
                    name="province"
                    value={basicInfo.province}
                    onChange={handleBasicInfoChange}
                    className={errors.basicInfo.province ? 'error' : ''}
                  >
                    <option value="">Select Province</option>
                    {provinces.map(province => (
                      <option key={province} value={province}>{province}</option>
                    ))}
                  </select>
                  {errors.basicInfo.province && <div className="error-message">{errors.basicInfo.province}</div>}
                </div>
                
                <div className="form-group">
                  <label htmlFor="district" className="required">District of Domicile</label>
                  <input
                    type="text"
                    id="district"
                    name="district"
                    value={basicInfo.district}
                    onChange={handleBasicInfoChange}
                    placeholder="Enter your district"
                    className={errors.basicInfo.district ? 'error' : ''}
                  />
                  {errors.basicInfo.district && <div className="error-message">{errors.basicInfo.district}</div>}
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="permanentAddress" className="required">Permanent Address</label>
                <textarea
                  id="permanentAddress"
                  name="permanentAddress"
                  value={basicInfo.permanentAddress}
                  onChange={handleBasicInfoChange}
                  placeholder="Enter your permanent address"
                  className={errors.basicInfo.permanentAddress ? 'error' : ''}
                  rows="3"
                />
                {errors.basicInfo.permanentAddress && <div className="error-message">{errors.basicInfo.permanentAddress}</div>}
              </div>
              
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    name="sameAsPermanent"
                    checked={basicInfo.sameAsPermanent}
                    onChange={handleBasicInfoChange}
                  />
                  Same as Permanent Address
                </label>
              </div>
              
              {!basicInfo.sameAsPermanent && (
                <div className="form-group">
                  <label htmlFor="postalAddress" className="required">Postal Address</label>
                  <textarea
                    id="postalAddress"
                    name="postalAddress"
                    value={basicInfo.postalAddress}
                    onChange={handleBasicInfoChange}
                    placeholder="Enter your postal address"
                    className={errors.basicInfo.postalAddress ? 'error' : ''}
                    rows="3"
                  />
                  {errors.basicInfo.postalAddress && <div className="error-message">{errors.basicInfo.postalAddress}</div>}
                </div>
              )}
            </div>
            
            {/* Document Upload Section */}
            <div className="form-section">
              <h3>Document Upload</h3>
              
              {/* Passport Photo Upload */}
              <div className="form-group">
                <label htmlFor="passportPic" className="required">Passport Size Photo</label>
                <div className="file-upload-container">
                  <div className="file-upload-box">
                    <input
                      type="file"
                      id="passportPic"
                      name="passportPic"
                      onChange={handleBasicInfoFileUpload}
                      accept="image/png,image/jpeg,image/jpg"
                      className={`file-input ${errors.basicInfo.passportPic ? 'error' : ''}`}
                    />
                    <label htmlFor="passportPic" className="file-upload-label">
                      <div className="upload-instructions">
                        <p>CLICK HERE TO UPLOAD PROFILE PHOTO</p>
                        <p>Maximum file size (167.2KB). Only valid PNG, JPG, JPEG formats are accepted.</p>
                        <button type="button" className="browse-btn">BROWSE</button>
                      </div>
                    </label>
                  </div>
                  {basicInfo.passportPic && (
                    <div className="file-preview">
                      <div className="preview-image-container">
                        <img 
                          src={getImagePreviewSrc(basicInfo.passportPic)}
                          alt="Passport preview" 
                          className="preview-image"
                        />
                      </div>
                      <div className="file-info">
                        <p>{typeof basicInfo.passportPic === 'string' 
                          ? 'File already uploaded' 
                          : basicInfo.passportPic.name}</p>
                        {typeof basicInfo.passportPic !== 'string' && (
                          <p>{formatFileSize(basicInfo.passportPic.size)}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {errors.basicInfo.passportPic && <div className="error-message">{errors.basicInfo.passportPic}</div>}
              </div>
              
              {/* CNIC Photo Upload */}
              <div className="form-group">
                <label htmlFor="cnicPic" className="required">CNIC (Front/Back)</label>
                <div className="file-upload-container">
                  <div className="file-upload-box">
                    <input
                      type="file"
                      id="cnicPic"
                      name="cnicPic"
                      onChange={handleBasicInfoFileUpload}
                      accept="image/png,image/jpeg,image/jpg"
                      className={`file-input ${errors.basicInfo.cnicPic ? 'error' : ''}`}
                    />
                    <label htmlFor="cnicPic" className="file-upload-label">
                      <div className="upload-instructions">
                        <p>CLICK HERE TO UPLOAD CNIC FRONT PHOTO</p>
                        <p>Maximum file size (167.2KB). Only valid PNG, JPG, JPEG formats are accepted.</p>
                        <button type="button" className="browse-btn">BROWSE</button>
                      </div>
                    </label>
                  </div>
                  {basicInfo.cnicPic && (
                    <div className="file-preview">
                      <div className="preview-image-container">
                        <img 
                          src={getImagePreviewSrc(basicInfo.cnicPic)}
                          alt="CNIC preview" 
                          className="preview-image"
                        />
                      </div>
                      <div className="file-info">
                        <p>{typeof basicInfo.cnicPic === 'string' 
                          ? 'File already uploaded' 
                          : basicInfo.cnicPic.name}</p>
                        {typeof basicInfo.cnicPic !== 'string' && (
                          <p>{formatFileSize(basicInfo.cnicPic.size)}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {errors.basicInfo.cnicPic && <div className="error-message">{errors.basicInfo.cnicPic}</div>}
              </div>
            </div>
            

            <div className="form-group">
              <label htmlFor="cvFile" className="required">Upload CV (PDF)</label>
              <div className="file-upload-container">
                <div className="file-upload-box">
                  <input
                    type="file"
                    id="cvFile"
                    name="cvFile"
                    onChange={handleBasicInfoFileUpload}
                    accept="application/pdf"
                    className={`file-input ${errors.basicInfo.cvFile ? 'error' : ''}`}
                  />
                  <label htmlFor="cvFile" className="file-upload-label">
                    <div className="upload-instructions">
                      <p>CLICK HERE TO UPLOAD CV</p>
                      <p>Maximum file size (5MB). Only PDF format is accepted.</p>
                      <button type="button" className="browse-btn">BROWSE</button>
                    </div>
                  </label>
                </div>
                {basicInfo.cvFile && (
                  <div className="file-preview">
                    <div className="preview-icon">
                      <i className="pdf-icon">PDF</i>
                    </div>
                    <div className="file-info">
                      <p>{typeof basicInfo.cvFile === 'string' 
                        ? 'File already uploaded' 
                        : basicInfo.cvFile.name}</p>
                      {typeof basicInfo.cvFile !== 'string' && (
                        <p>{formatFileSize(basicInfo.cvFile.size)}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {errors.basicInfo.cvFile && <div className="error-message">{errors.basicInfo.cvFile}</div>}
            </div> 

            <div className="form-navigation">
              <button type="button" className="next-btn" onClick={nextStep}>
                Save and Next
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Academic Record */}
        {currentStep === 2 && (
          <div className="form-step">
            <h2>Academic Record</h2>
            {renderAcademicRecords()}
            <div className="form-navigation">
              <button type="button" className="prev-btn" onClick={prevStep}>
                Previous
              </button>
              <button 
                type="button" 
                className="next-btn" 
                onClick={nextStep}
              >
                Save and Next
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Experience */}
        {currentStep === 3 && (
          <div className="form-step">
            <h2>Work Experience</h2>
            {renderExperiences()}
            <div className="form-navigation">
              <button type="button" className="prev-btn" onClick={prevStep}>
                Previous
              </button>
              <button type="submit" className="submit-btn">
                Submit Application
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default ApplicationForm;





