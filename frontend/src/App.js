
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './screens/Home';
import './App.css';
import Dashboard from './screens/Dashboard';
import ApplicationForm from './components/ApplicationForm';
import ChangePassword from './components/ChangePassword';
import GenerateChallanForm from './components/GenerateChallanForm';
import UploadChallanForm from './components/UploadChallanForm';
import ApplicationPreview from './components/ApplicationPreview';
function App() {
  return (
    <Router>
      <div className="app-container">
       
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} /> 
            <Route path="/home" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
             
            <Route path="/applicationform" element={<ApplicationForm />} />
            <Route path="/applicationpreview" element={<ApplicationPreview />} />
            
            <Route path="/changepassword" element={<ChangePassword />} />
            <Route path="/generatechallan" element={<GenerateChallanForm />} />
            <Route path="/uploadchallan" element={<UploadChallanForm />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;