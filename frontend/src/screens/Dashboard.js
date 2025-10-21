
import React, { useState, useEffect, useCallback } from 'react';
import './Dashboard.css';
import ApplicationForm from '../components/ApplicationForm';
import ApplicationPreview from '../components/ApplicationPreview';
import ChangePassword from '../components/ChangePassword';
import GenerateChallanForm from '../components/GenerateChallanForm';
import UploadChallanForm from '../components/UploadChallanForm';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaBars, FaTimes } from 'react-icons/fa';
import logo from '../assets/images/logo.png';

const Dashboard = () => {
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState('Incomplete, please complete');
  const [challanStatus, setChallanStatus] = useState('UNPAID');
  const [applicationData, setApplicationData] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  // Fetch application data from backend
  const fetchApplicationData = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/applications/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch application data');
      const data = await response.json();
      setApplicationData(data);
    } catch (err) {
      setApplicationData(null);
    }
  }, []);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    
    const isApplicationCompleted = localStorage.getItem('applicationCompleted') === 'true';
    if (isApplicationCompleted) {
      setApplicationStatus('Completed');
    }
    
    // Get job title from location state or localStorage
    const job = location.state?.jobTitle || localStorage.getItem('selectedJob');
    if (job) {
      setJobTitle(job);
      localStorage.setItem('selectedJob', job);
      // Set challan status based on this job's challan payment state
      const isPaidForJob = localStorage.getItem(`challanPaid:${job}`) === 'true';
      setChallanStatus(isPaidForJob ? 'PAID' : 'UNPAID');
    } else {
      setChallanStatus('UNPAID');
    }
    
    fetchApplicationData();
    
    return () => window.removeEventListener('resize', checkIfMobile);
  }, [fetchApplicationData, location.state]);

  // Recompute challan status whenever jobTitle changes
  useEffect(() => {
    if (!jobTitle) return;
    const isPaidForJob = localStorage.getItem(`challanPaid:${jobTitle}`) === 'true';
    setChallanStatus(isPaidForJob ? 'PAID' : 'UNPAID');
  }, [jobTitle]);

  const username = location.state?.username || '';

  const menuItems = [
    'Dashboard',
    'Application Form',
    'Application Preview',
    'Generate Challan Form',
    'Upload Bank Challan',
    'Change Password',
    'Logout'
  ];

  const handleMenuClick = (item) => {
    if (item === 'Logout') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('selectedJob');
      navigate('/');
    } else {
      setActiveMenu(item);
      if (isMobile) {
        setShowMobileMenu(false);
      }
    }
  };

  const handleApplicationSuccess = () => {
    setApplicationStatus('Completed');
    localStorage.setItem('applicationCompleted', 'true');
    fetchApplicationData();
    setActiveMenu('Dashboard');
  };

  const handleChallanUploadSuccess = () => {
    setChallanStatus('PAID');
    if (jobTitle) {
      localStorage.setItem(`challanPaid:${jobTitle}`, 'true');
    }
    setActiveMenu('Dashboard');
  };

  const renderContent = () => {
    switch (activeMenu) {
      case 'Application Form':
        return <ApplicationForm onSuccess={handleApplicationSuccess} initialData={applicationData} />;
      case 'Application Preview':
        return <ApplicationPreview applicationData={applicationData} />;
      case 'Change Password':
        return <ChangePassword />;
      case 'Generate Challan Form':
        return <GenerateChallanForm jobTitle={jobTitle} />;
      case 'Upload Bank Challan':
        return <UploadChallanForm onSuccess={handleChallanUploadSuccess} />;
      case 'Dashboard':
      default:
        return (
          <>
            <div className="status-section">
              <div className="status-item">
                <h3>Registration Status</h3>
                <p>Completed</p>
                <p className="date">July 01, 2025</p>
              </div>

              <div className="status-item">
                <h3>Application Status</h3>
                <p className={applicationStatus === 'Completed' ? '' : 'incomplete'}>
                  {applicationStatus}
                </p>
              </div>
            </div>

            <div className="status-section">
              <div className="status-item">
                <h3>Challan Status</h3>
                <p className={challanStatus === 'PAID' ? 'paid' : 'unpaid'}>
                  {challanStatus}
                </p>
              </div>
              {jobTitle && (
                <div className="status-item">
                  <h3>Selected Job</h3>
                  <p>{jobTitle}</p>
                </div>
              )}
            </div>
          </>
        );
    }
  };

  if (!username) {
    navigate('/');
    return null;
  }

  return (
    <div className="dashboard-container">
      {/* Desktop Header */}
      {!isMobile && (
        <div className="desktop-header">
          <div className="header-logo">
            <img src={logo} alt="PEIMA Logo" className="logo-image" />
          </div>
          <div className="header-user">
            <p>{username}</p>
          </div>
        </div>
      )}

      {/* Mobile Header */}
      {isMobile && (
        <>
          <div className="mobile-logo-container">
            <img src={logo} alt="PEIMA Logo" className="mobile-logo-image" />
          </div>
          <div className="mobile-header-bar">
            <button 
              className="mobile-menu-button"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              {showMobileMenu ? <FaTimes /> : <FaBars />}
            </button>
            <div className="mobile-user">
              <p>{username}</p>
            </div>
          </div>
        </>
      )}

      {/* Sidebar */}
      <div className={`sidebar ${isMobile ? (showMobileMenu ? 'mobile-visible' : 'mobile-hidden') : ''}`}>
        <div className="logo">
          <h1>PEIMA</h1>
          <p className="position">Young Entrepreneur Dashboard</p>
        </div>

        <ul className="menu">
          {menuItems.map((item, index) => (
            <li 
              key={index} 
              className={activeMenu === item ? 'active' : ''}
              onClick={() => handleMenuClick(item)}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {renderContent()}
      </div>
    </div>
  );
};

export default Dashboard;