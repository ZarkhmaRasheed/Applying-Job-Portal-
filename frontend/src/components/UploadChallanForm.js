

import React, { useState } from 'react';
import './UploadChallanForm.css';

const UploadChallanForm = ({ onSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a JPG, PNG, or PDF file');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size should not exceed 5MB');
      return;
    }

    setError('');
    setSelectedFile(file);

    // Create preview for images
    if (file.type.includes('image')) {
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file to upload');
      return;
    }

    try {
      setIsUploading(true);
      setUploadSuccess(false);
      setError('');

      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('You must be logged in to upload');
      }

      const jobTitle = localStorage.getItem('selectedJob') || '';

      const formData = new FormData();
      formData.append('paidChallan', selectedFile);
      formData.append('jobTitle', jobTitle);

      const tryUpload = async (url) => {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        });
        const contentTypeRes = res.headers.get('content-type') || '';
        if (contentTypeRes.includes('application/json')) {
          const json = await res.json();
          if (!res.ok) {
            throw new Error(json?.error || 'Upload failed');
          }
          return json;
        } else {
          const text = await res.text();
          // Bubble up a recognizable error so we can fall back
          throw new Error(text || 'Unexpected server response');
        }
      };

      let data = null;
      try {
        data = await tryUpload('http://localhost:5000/api/challan/upload-paid');
      } catch (e) {
        const msg = String(e.message || '').toLowerCase();
        if (msg.includes('cannot post') || msg.includes('not found') || msg.includes('unexpected server response')) {
          // Fallback to alias endpoint
          data = await tryUpload('http://localhost:5000/api/challan/upload');
        } else {
          throw e;
        }
      }

      setIsUploading(false);
      setUploadSuccess(true);

      if (onSuccess) onSuccess();
    } catch (err) {
      setIsUploading(false);
      setError(err.message || 'Upload failed');
    }
  };

  return (
    <div className="upload-challan-container">
      <h2>Upload Bank Challan</h2>
      <p className="instructions">
        Please upload a clear image or scanned copy of your paid challan form.
        Accepted formats: JPG, PNG, PDF
      </p>

      <form onSubmit={handleSubmit} className="upload-form">
        <div className="file-upload-area">
          <label htmlFor="challan-upload" className="upload-label">
            {previewUrl ? (
              <div className="preview-container">
                {selectedFile.type.includes('image') ? (
                  <img src={previewUrl} alt="Challan preview" className="preview-image" />
                ) : (
                  <div className="pdf-preview">
                    <i className="file-icon">📄</i>
                    <p>{selectedFile.name}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="upload-placeholder">
                <i className="upload-icon">📤</i>
                <p>Click to browse or drag and drop file</p>
                <p className="small-text">Supports: JPG, PNG, PDF</p>
              </div>
            )}
            <input
              id="challan-upload"
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
              className="file-input"
            />
          </label>
        </div>

        {error && <p className="error-message">{error}</p>}

        <div className="action-buttons">
          <button
            type="submit"
            className="upload-button"
            disabled={isUploading || !selectedFile}
          >
            {isUploading ? 'Uploading...' : 'Upload Challan'}
          </button>
        </div>

        {uploadSuccess && (
          <div className="success-message">
            <i className="success-icon">✓</i>
            <p>Challan uploaded successfully!</p>
          </div>
        )}

        <div className="requirements">
          <h4>Requirements:</h4>
          <ul>
            <li>Clear image of the paid challan</li>
            <li>All details should be visible</li>
            <li>File size should not exceed 5MB</li>
            <li>Bank stamp should be clearly visible</li>
          </ul>
        </div>
      </form>
    </div>
  );
};

export default UploadChallanForm;