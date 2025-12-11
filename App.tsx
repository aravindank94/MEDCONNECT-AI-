
import React, { useState, useEffect } from 'react';
import Landing from './screens/Landing';
import Login from './screens/Login';
import Signup from './screens/Signup';
import Layout from './components/Layout';
import { User, Patient, Doctor } from './models/classes';
import { dataService } from './services/dataService';

// Patient Screens
import PatientDashboard from './screens/patient/PatientDashboard';
import SymptomChecker from './screens/patient/SymptomChecker';
import AIChat from './screens/patient/AIChat';
import BookAppointment from './screens/patient/BookAppointment';
import MyAppointments from './screens/patient/MyAppointments';

// Doctor Screens
import DoctorDashboard from './screens/doctor/DoctorDashboard';
import PatientRecords from './screens/doctor/PatientRecords';
import DoctorSchedule from './screens/doctor/DoctorSchedule';

// Shared
import { UserProfile } from './screens/UserProfile';
import DirectChat from './screens/DirectChat';

// Styles
import './index.css';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  
  // Navigation Params state to pass data between screens (e.g. initial chat contact)
  const [navigationParams, setNavigationParams] = useState<any>(null);

  const [isSignup, setIsSignup] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Login State
  const [loginTab, setLoginTab] = useState<'patient' | 'doctor'>('patient');

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLogin = (username: string, password?: string): boolean => {
    const user = dataService.login(username, password);
    if (user) {
      setCurrentUser(user);
      setCurrentScreen('dashboard');
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    dataService.logout();
    setCurrentUser(null);
    setCurrentScreen('dashboard');
    setIsSignup(false);
    setShowLanding(true);
    setNavigationParams(null);
  };

  const handleNavigate = (screen: string, data?: any) => {
      setCurrentScreen(screen);
      if (data) {
          setNavigationParams(data);
      }
  };

  const renderScreen = () => {
    if (!currentUser) return null;

    // Shared Routes
    if (currentScreen === 'profile') return <UserProfile user={currentUser} />;
    
    // Pass navigationParams (which might contain initialContactId) to DirectChat
    if (currentScreen === 'messages') {
        // We consume the param and pass it, but don't clear it immediately to ensure effect runs
        return <DirectChat currentUser={currentUser} initialContactId={navigationParams} />;
    }

    if (currentUser.role === 'patient') {
      const patient = currentUser as Patient;
      switch (currentScreen) {
        case 'dashboard': return <PatientDashboard patient={patient} />;
        case 'symptoms': return <SymptomChecker />;
        case 'chat': return <AIChat />;
        case 'book': return <BookAppointment patient={patient} onSuccess={() => setCurrentScreen('appointments')} />;
        case 'appointments': return <MyAppointments patient={patient} />;
        default: return <PatientDashboard patient={patient} />;
      }
    } else {
      const doctor = currentUser as Doctor;
      switch (currentScreen) {
        case 'dashboard': return <DoctorDashboard doctor={doctor} onNavigate={handleNavigate} />;
        case 'records': return <PatientRecords doctor={doctor} />;
        case 'schedule': return <DoctorSchedule doctor={doctor} />;
        default: return <DoctorDashboard doctor={doctor} onNavigate={handleNavigate} />;
      }
    }
  };

  if (showLanding) {
    return (
      <Landing 
        onLoginPatient={() => { setLoginTab('patient'); setShowLanding(false); setIsSignup(false); }}
        onLoginDoctor={() => { setLoginTab('doctor'); setShowLanding(false); setIsSignup(false); }}
        onSignup={() => { setShowLanding(false); setIsSignup(true); }}
      />
    );
  }

  if (!currentUser) {
    if (isSignup) {
      return (
        <Signup 
          onSignupSuccess={(username, password) => {
             handleLogin(username, password); 
             setIsSignup(false);
          }}
          onBackToLogin={() => setIsSignup(false)}
        />
      );
    }
    return (
      <Login 
        initialTab={loginTab}
        onLogin={handleLogin} 
        onSignupClick={() => setIsSignup(true)} 
        onBack={() => setShowLanding(true)}
      />
    );
  }

  return (
    <Layout
      user={currentUser}
      onLogout={handleLogout}
      onNavigate={handleNavigate}
      currentScreen={currentScreen}
      isDarkMode={isDarkMode}
      toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
    >
      {renderScreen()}
    </Layout>
  );
};

export default App;
