import React from 'react';
import { Routes, Route, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Login from './components/Login';
import Evaluate from './components/Evaluate';
import StudentDashboard from './components/StudentDashboard';
import EvaluateForm from './components/EvaluateForm';
import MyComponent from './components/MyComponent';
import './index.css'; // Make sure we load the base CSS rules
import './App.css';
import backgroundImage from './assets/bgImage.png'; // Import the background image!
import dashBG from './assets/DASHBOARDBG.png'; // Import the background image!
import Dashboard from './components/Dashboard';
import Evaluations from './components/FacultyEvaluate';
import EvalSummary from './components/EvaluationSummary';
import DatabaseBrowse from './components/DatabaseBrowse';

function App() {
  const fullScreenStyle = {
    height: '100vh', // changed to exactly 100vh
    width: '100vw',  // exact screen width
    // Set to 'cover' to fill the viewport without white padding
    // 'center' centers the image within the viewport
    background: `url(${backgroundImage}) center/cover no-repeat`,
    backgroundPosition: '0 -1px', // Center the image in the viewport
    display: 'flex',
    justifyContent: 'center', // Centers your panels horizontally
    alignItems: 'center',     // Centers your panels vertically
    margin: 0,
    padding: 0,
     // Adjust this value to move the background image up or down as needed
  };

  const modifyStyle = (baseStyle, overrides) => {
    return { ...baseStyle, ...overrides };
  };
  
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={
          <motion.div
            layoutId="page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={fullScreenStyle}
          >
            <div style={{ display: 'flex', gap: '26px', transform: 'scale(0.7)', padding: '130px 0px 0px 0px' }}>
              <Login/>
            </div>
          </motion.div>
        } />
        <Route path="/dashboard" element={
          <motion.div
            layoutId="page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={modifyStyle(fullScreenStyle, {background: `url(${dashBG}) center/cover no-repeat`})}
          >
            <div style={{transform: 'scale(1)'}}>
              <Dashboard/>
            </div>
          </motion.div>
        } />
        <Route path="/evaluate" element={
          <motion.div
            layoutId="page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={modifyStyle(fullScreenStyle, {background: `url(${dashBG}) center/cover no-repeat`})}
          >
            <div style={{transform: 'scale(1)'}}>
              <Evaluate/>
            </div>
          </motion.div>
        } />
        <Route path="/evaluate/:id" element={
          <motion.div
            layoutId="page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={modifyStyle(fullScreenStyle, {background: `url(${dashBG}) center/cover no-repeat`})}
          >
            <div style={{transform: 'scale(1)'}}>
              <EvaluateForm />
            </div>
          </motion.div>
        } />
        <Route path="/evaluation" element={
          <motion.div
            layoutId="page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={modifyStyle(fullScreenStyle, {background: `url(${dashBG}) center/cover no-repeat`})}
          >
            <div style={{transform: 'scale(1)'}}>
              <Evaluations />
            </div>
          </motion.div>
        } />
        <Route path="/evaluation/:subject_code/:block_sec_code" element={
          <motion.div
            layoutId="page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={modifyStyle(fullScreenStyle, {background: `url(${dashBG}) center/cover no-repeat`})}
          >
            <div style={{transform: 'scale(1)'}}>
              <EvalSummary />
            </div>
          </motion.div>
        } />
      <Route path="/admin/db" element={
          <motion.div
            layoutId="page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            style={modifyStyle(fullScreenStyle, {background: `url(${dashBG}) center/cover no-repeat`})}
          >
            <div style={{transform: 'scale(1)'}}>
              <DatabaseBrowse />
            </div>
          </motion.div>
        } />
      </Routes>
      
    </AnimatePresence>
  );
}

export default App;
