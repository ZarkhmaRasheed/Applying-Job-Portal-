import React from 'react';
import './ApplicationPreview.css';

const ApplicationPreview = ({ applicationData }) => {
  if (!applicationData) {
    return (
      <div className="application-preview">
        <div className="no-data-message">
          <h2>No Application Data Found</h2>
          <p>Please complete and submit the application form first.</p>
        </div>
      </div>
    );
  }

  const { basicInfo, academicRecords, experiences } = applicationData;

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const getImageUrl = (file) => {
    if (!file) return null;
    if (typeof file === 'string') return file;
    return URL.createObjectURL(file);
  };

  return (
    <div className="application-preview">
      <div className="header-section">
        <div className="profile-section">
          <div className="profile-pic-container">
            {basicInfo.passportPic ? (
              <img 
                src={getImageUrl(basicInfo.passportPic)} 
                alt="Passport" 
                className="passport-pic" 
              />
            ) : (
              <div className="passport-placeholder">Passport Photo</div>
            )}
          </div>
          <div className="cnic-display">
            <h2>{basicInfo.firstName} {basicInfo.lastName}</h2>
            <p>CNIC: {basicInfo.cnic || 'Not provided'}</p>
          </div>
        </div>
        
        <div className="profile-completion">
          <div className="completion-bar">
            <div className="completion-fill" style={{ width: '85%' }}></div>
          </div>
          <span>Profile Complete: 85%</span>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">1: Personal Information</h2>
        <table className="info-table">
          <tbody>
            <tr>
              <td><strong>Name</strong></td>
              <td>{basicInfo.firstName} {basicInfo.lastName}</td>
              <td><strong>Blood Group</strong></td>
              <td>{basicInfo.bloodGroup || 'Not provided'}</td>
            </tr>
            <tr>
              <td><strong>CNIC</strong></td>
              <td>{basicInfo.cnic || 'Not provided'}</td>
              <td><strong>Gender</strong></td>
              <td>{basicInfo.gender || 'Not provided'}</td>
            </tr>
            <tr>
              <td><strong>Phone</strong></td>
              <td>{basicInfo.phone || 'Not provided'}</td>
              <td><strong>Email</strong></td>
              <td>{basicInfo.email || 'Not provided'}</td>
            </tr>
            <tr>
              <td><strong>Father Name</strong></td>
              <td>{basicInfo.fatherName || 'Not provided'}</td>
              <td><strong>Date of Birth</strong></td>
              <td>{formatDate(basicInfo.dob) || 'Not provided'}</td>
            </tr>
            <tr>
              <td><strong>Province</strong></td>
              <td>{basicInfo.province || 'Not provided'}</td>
              <td><strong>District</strong></td>
              <td>{basicInfo.district || 'Not provided'}</td>
            </tr>
          </tbody>
        </table>
        
        <div className="cnic-image-container">
          <h3>CNIC FRONT:</h3>
          {basicInfo.cnicPic ? (
            <img 
              src={getImageUrl(basicInfo.cnicPic)} 
              alt="CNIC Front" 
              className="cnic-pic" 
            />
          ) : (
            <div className="cnic-placeholder">CNIC Image Not Provided</div>
          )}
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">2: Address</h2>
        <table className="info-table">
          <tbody>
            <tr>
              <td><strong>Permanent Address</strong></td>
              <td>{basicInfo.permanentAddress || 'Not provided'}</td>
            </tr>
            <tr>
              <td><strong>Postal Address</strong></td>
              <td>
                {basicInfo.sameAsPermanent 
                  ? 'Same as Permanent Address' 
                  : basicInfo.postalAddress || 'Not provided'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="section">
        <h2 className="section-title">3: Education</h2>
        {academicRecords.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>EDUCATION (DEGREE)</th>
                <th>PASSING YEAR</th>
                <th>MARKS</th>
                <th>University / Board</th>
              </tr>
            </thead>
            <tbody>
              {academicRecords.map((record, index) => (
                <tr key={index}>
                  <td>{record.degree || 'Not provided'}</td>
                  <td>{record.passingYear || 'Not provided'}</td>
                  <td>
                    {record.obtainedMarks || '0'} / {record.totalMarks || '0'}
                  </td>
                  <td>{record.board || 'Not provided'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="no-record">
            <strong>No Academic Records Found.</strong>
          </div>
        )}
      </div>

      <div className="section">
        <h2 className="section-title">4: Job/Work Experience</h2>
        {experiences.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>JOB TYPE/WORK DETAILS</th>
                <th>EXPERIENCE</th>
              </tr>
            </thead>
            <tbody>
              {experiences.map((exp, index) => (
                <tr key={index}>
                  <td>
                    {exp.position || 'Not provided'} at {exp.company || 'Not provided'}
                    {exp.description && (
                      <div className="job-description">
                        {exp.description}
                      </div>
                    )}
                  </td>
                  <td>{exp.duration || 'Not provided'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="no-record">
            <strong>No Experience Record Found.</strong>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationPreview;