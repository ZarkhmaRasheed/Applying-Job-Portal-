
import React, { useState } from 'react';
import './Home.css';
import studentImage from './student-image.jpg';
import logo from './logo.png';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [hasAccount, setHasAccount] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const navigate = useNavigate();
  
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [error, setError] = useState('');

  // Sample job data
  const jobs = [
    { id: 1, title: 'Primary School Teacher' },
    { id: 2, title: 'Secondary School Teacher - Mathematics' },
    { id: 3, title: 'School Administrator' },
    { id: 4, title: 'IT Support Specialist' },
    { id: 5, title: 'Curriculum Developer' }
  ];

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({ ...prev, [name]: value }));
  };

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    setSignupData(prev => ({ ...prev, [name]: value }));
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...loginData,
          jobTitle: selectedJob // Include selected job in login data
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('selectedJob', selectedJob); // Store selected job
      navigate('/dashboard', { 
        state: { 
          username: data.user.name,
          jobTitle: selectedJob 
        } 
      });
    } catch (error) {
      setError(error.message);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (!signupData.name || !signupData.email || !signupData.password || !signupData.confirmPassword) {
        throw new Error('All fields are required');
      }

      if (signupData.password !== signupData.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (signupData.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: signupData.name,
          email: signupData.email,
          password: signupData.password,
          confirmPassword: signupData.confirmPassword,
          jobTitle: selectedJob // Include selected job in signup data
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Signup failed');
      }

      // After successful signup, do NOT auto-login. Prompt user to login.
      setSignupData({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
      });

      setLoginData({
        email: signupData.email,
        password: ''
      });

      setHasAccount(true);
      setShowAuthForm(true);
      setError('Account created successfully! Please login.');
    } catch (error) {
      setError(error.message);
    }
  };

  const handleApplyClick = (jobTitle) => {
    setSelectedJob(jobTitle);
    setShowAuthForm(true);
  };

  const handleViewJobsClick = () => {
    setShowAuthForm(false);
  };

  return (
    <div className="home-container">
      <header className="header">
        <div className="logo-container">
          <img src={logo} alt="PEIMA Logo" className="logo-image" />
        </div>
      </header>

      <main className="main-content">
        <div className="image-section">
          <div className="image-description">
            Promotion of free quality education in Public Sector Schools through 
            financial/technical assistance and implementation of reformatory and 
            dynamic initiatives.
          </div>
          <img src={studentImage} alt="Education initiative" className="student-image" />
        </div>

        <div className="auth-section">
          <div className="auth-content">
            {showAuthForm ? (
              hasAccount ? (
                <div className="login-form">
                  <h2>Online Applicant Registration</h2>
                  {selectedJob && <p className="selected-job-notice">Applying for: {selectedJob}</p>}
                  {error && <p className="error">{error}</p>}
                  <form onSubmit={handleLoginSubmit}>
                    <div className="form-group">
                      <p>User Email</p>
                      <input
                        type="email"
                        name="email"
                        value={loginData.email}
                        onChange={handleLoginChange}
                        placeholder="Enter your email"
                        className="form-input"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <p>Password:</p>
                      <input
                        type="password"
                        name="password"
                        value={loginData.password}
                        onChange={handleLoginChange}
                        placeholder="Enter your password"
                        className="form-input"
                        required
                      />
                    </div>
                    <button type="submit" className="form-button">Login</button>
                  </form>
                  <p className="toggle-form">
                    Don't have an account?{' '}
                    <button type="button" className="toggle-btn" onClick={() => setHasAccount(false)}>Sign Up</button>
                  </p>
                  <button 
                    className="view-jobs-button"
                    onClick={handleViewJobsClick}
                  >
                    View Jobs
                  </button>
                </div>
              ) : (
                <div className="signup-form">
                  <h2>Online Applicant Registration</h2>
                  {selectedJob && <p className="selected-job-notice">Applying for: {selectedJob}</p>}
                  {error && <p className="error">{error}</p>}
                  <form onSubmit={handleSignupSubmit}>
                    <div className="form-group">
                      <p>Name</p>
                      <input
                        type="text"
                        name="name"
                        value={signupData.name}
                        onChange={handleSignupChange}
                        placeholder="Enter your name"
                        className="form-input"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <p>Email:</p>
                      <input
                        type="email"
                        name="email"
                        value={signupData.email}
                        onChange={handleSignupChange}
                        placeholder="Enter your email"
                        className="form-input"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <p>Password</p>
                      <input
                        type="password"
                        name="password"
                        value={signupData.password}
                        onChange={handleSignupChange}
                        placeholder="Enter your password"
                        className="form-input"
                        required
                        minLength="6"
                      />
                    </div>
                    <div className="form-group">
                      <p>Confirm Password:</p>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={signupData.confirmPassword}
                        onChange={handleSignupChange}
                        placeholder="Confirm your password"
                        className="form-input"
                        required
                        minLength="6"
                      />
                    </div>
                    <button type="submit" className="form-button">
                      Sign Up
                    </button>
                  </form>
                  <p className="toggle-form">
                    Already have an account?{' '}
                    <button type="button" className="toggle-btn" onClick={() => setHasAccount(true)}>Login</button>
                  </p>
                  <button 
                    className="view-jobs-button"
                    onClick={handleViewJobsClick}
                  >
                    View Jobs
                  </button>
                </div>
              )
            ) : (
              <div className="job-listings">
                <h2>Current Job Openings</h2>
                <div className="jobs-container">
                  {jobs.map(job => (
                    <div key={job.id} className="job-card">
                      <h3>{job.title}</h3>
                      <button 
                        className="apply-button"
                        onClick={() => handleApplyClick(job.title)}
                      >
                        Apply Now
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;