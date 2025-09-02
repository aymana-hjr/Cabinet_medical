import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./Components/ThemeProvider";
import Home from "./pages/home";
import Login from "./pages/login";
import Dashboard from "./pages/Dashboard";
import DashboardPatient from "./pages/DashboardPatient";
import { MessageProvider } from "./contexts/MessageContext";
import DashboardSecretary from "./pages/DashboardSecretary";

import "react-datepicker/dist/react-datepicker.css";
import "react-toastify/dist/ReactToastify.css";

function ProtectedPatientRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.acteur !== 'patient') {
    return <Navigate to="/login" />;
  }
  return children;
}
function ProtectedSecretaryRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.acteur !== 'secretaire') {
    return <Navigate to="/login" />;
  }
  return children;
}

function App() {
  return (
    <ThemeProvider>
      <MessageProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard-patient/*" element={
            <ProtectedPatientRoute>
              <DashboardPatient />
            </ProtectedPatientRoute>
          } />
          <Route path="/dashboard-secretary/*" element={
            <ProtectedSecretaryRoute>
              <DashboardSecretary />
            </ProtectedSecretaryRoute>
          } />
        </Routes>
      </MessageProvider>
    </ThemeProvider>
  );
}

export default App;
