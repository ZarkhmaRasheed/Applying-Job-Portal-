
import React, { useState, useEffect } from 'react';
import { usePDF } from '@react-pdf/renderer';
import ChallanTemplate from './ChallanTemplate';
import axios from 'axios';
import './GenerateChallanForm.css';

const GenerateChallanForm = ({ jobTitle }) => {
  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    userCNIC: '',
    feeAmount: '1500',
    bankName: 'National Bank of Pakistan',
    jobType: jobTitle || ''
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [instance, updateInstance] = usePDF({ document: null });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/challan/user-data', {
          headers: { Authorization: `Bearer ${token}` }
        });

        setFormData(prev => ({
          ...prev,
          userName: response.data.userName,
          userEmail: response.data.userEmail,
          userCNIC: response.data.userCNIC === 'Not provided' 
            ? '' 
            : response.data.userCNIC,
          jobType: jobTitle || prev.jobType
        }));
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch user data');
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, [jobTitle]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateInstance(<ChallanTemplate data={formData} />);
  };

  if (loading) {
    return <div className="challan-container">Loading user data...</div>;
  }

  if (error) {
    return <div className="challan-container error-message">Error: {error}</div>;
  }

  return (
    <div className="challan-container">
      <h2>Generate Challan</h2>
      <form onSubmit={handleSubmit} className="challan-form">
        <div className="form-group">
          <label>User Name</label>
          <input
            type="text"
            name="userName"
            value={formData.userName}
            onChange={handleChange}
            required
            readOnly
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="userEmail"
            value={formData.userEmail}
            onChange={handleChange}
            required
            readOnly
          />
        </div>

        <div className="form-group">
          <label>User CNIC</label>
          <input
            type="text"
            name="userCNIC"
            value={formData.userCNIC || ''}
            onChange={handleChange}
            placeholder="XXXXX-XXXXXXX-X"
            required
            readOnly
          />
        </div>

        <div className="form-group">
          <label>Job Type</label>
          <input
            type="text"
            name="jobType"
            value={formData.jobType}
            onChange={handleChange}
            required
            readOnly
          />
        </div>

        <div className="form-group">
          <label>Fee Amount (PKR)</label>
          <input
            type="number"
            name="feeAmount"
            value={formData.feeAmount}
            onChange={handleChange}
            readOnly
            required
          />
        </div>

        <div className="form-group">
          <label>Bank Name</label>
          <select
            name="bankName"
            value={formData.bankName}
            onChange={handleChange}
            required
          >
            <option value="National Bank of Pakistan">National Bank of Pakistan</option>
            <option value="Habib Bank Limited">Habib Bank Limited</option>
            <option value="United Bank Limited">United Bank Limited</option>
            <option value="MCB Bank">MCB Bank</option>
            <option value="Allied Bank Limited">Allied Bank Limited</option>
          </select>
        </div>

        <div className="button-group">
          <button type="submit" className="generate-btn">
            Generate Challan
          </button>
          {instance.url && (
            <a
              href={instance.url}
              download="payment_challan.pdf"
              className="download-btn"
            >
              Download Challan
            </a>
          )}
        </div>
      </form>

      {instance.loading && <p>Loading document...</p>}
      {instance.error && <p className="error">Error: {instance.error}</p>}
      {instance.url && (
        <div className="print-note-section">
          <p className="print-note">Print this challan and submit to the bank</p>
        </div>
      )}
    </div>
  );
};

export default GenerateChallanForm;

