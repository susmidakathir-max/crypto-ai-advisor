import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import { AlertProvider } from './context/AlertContext';
import ProtectedRoute from './components/ProtectedRoute';
import AnimatedBackground from './components/AnimatedBackground';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import Market from './pages/Market';
import Advisor from './pages/Advisor';
import Alerts from './pages/Alerts';

const AppLayout = ({ children }) => (
  <>
    <AnimatedBackground />
    <Navbar />
    <main style={{ position: 'relative', zIndex: 1 }}>{children}</main>
  </>
);

const Protected = ({ children }) => (
  <ProtectedRoute><AppLayout>{children}</AppLayout></ProtectedRoute>
);

const App = () => (
  <BrowserRouter>
    <ToastProvider>
      <AuthProvider>
        <AlertProvider>
          <Routes>
            <Route path="/login"     element={<Login />} />
            <Route path="/signup"    element={<Signup />} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="/portfolio" element={<Protected><Portfolio /></Protected>} />
            <Route path="/market"    element={<Protected><Market /></Protected>} />
            <Route path="/advisor"   element={<Protected><Advisor /></Protected>} />
            <Route path="/alerts"    element={<Protected><Alerts /></Protected>} />
            <Route path="/"  element={<Navigate to="/dashboard" replace />} />
            <Route path="*"  element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AlertProvider>
      </AuthProvider>
    </ToastProvider>
  </BrowserRouter>
);

export default App;
