import React, { useState, useEffect } from 'react';
import MapScreen from './components/MapScreen';
import AlertScreen from './components/AlertScreen';
import SOSScreen from './components/SOSScreen';
import RiskDashboard from './components/RiskDashboard';
import CommunityScreen from './components/CommunityScreen';
import ARScreen from './components/ARScreen';
import Settings from './components/Settings';
import { predictTrajectory } from './utils/prediction';
import { calculateRiskScore } from './utils/riskScore';
import './App.css';

export default function App() {
  const [screen, setScreen] = useState('map');
  const [position, setPosition] = useState({ lat: 9.5, lng: 79.5 });
  const [speed] = useState(8);
  const [heading] = useState(170);
  const [prediction, setPrediction] = useState(null);
  const [riskScore, setRiskScore] = useState(0);
  const [showAlert, setShowAlert] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(
        (pos) => setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.log('Using simulated GPS'),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  useEffect(() => {
    const run = () => {
      const result = predictTrajectory(position, speed, heading);
      const score = calculateRiskScore(position, result);
      setPrediction(result);
      setRiskScore(score);
      if (result.willCross && result.minutesToCross <= 20 && !alertDismissed) {
        setShowAlert(true);
        speakAlert(result.minutesToCross);
      }
    };
    run();
    const interval = setInterval(run, 10000);
    return () => clearInterval(interval);
  }, [position, speed, heading, alertDismissed]);

  const speakAlert = (minutes) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const tamil = new SpeechSynthesisUtterance(`எச்சரிக்கை. நீங்கள் ${minutes} நிமிடத்தில் எல்லையை கடப்பீர்கள்.`);
      tamil.lang = 'ta-IN';
      window.speechSynthesis.speak(tamil);
      setTimeout(() => {
        const eng = new SpeechSynthesisUtterance(`Warning. You will cross the maritime border in ${minutes} minutes.`);
        eng.lang = 'en-IN';
        window.speechSynthesis.speak(eng);
      }, 4000);
    }
  };

  const getRiskColor = () => riskScore >= 70 ? '#E24B4A' : riskScore >= 40 ? '#EF9F27' : '#639922';
  const getRiskLabel = () => riskScore >= 70 ? 'DANGER' : riskScore >= 40 ? 'CAUTION' : 'SAFE';

  return (
    <div className="app">
      <div className="status-bar" style={{ background: getRiskColor() }}>
        <span className="status-label">{getRiskLabel()}</span>
        <span className="status-risk">Risk: {Math.round(riskScore)}/100</span>
        {prediction?.willCross && (
          <span className="status-eta">Border in ~{prediction.minutesToCross} min</span>
        )}
      </div>

      {showAlert && (
        <AlertScreen
          minutes={prediction?.minutesToCross}
          onDismiss={() => { setShowAlert(false); setAlertDismissed(true); }}
          onSOS={() => { setShowAlert(false); setScreen('sos'); }}
        />
      )}

      <div className="content">
        {screen === 'map' && <MapScreen position={position} prediction={prediction} riskScore={riskScore} />}
        {screen === 'risk' && <RiskDashboard position={position} prediction={prediction} riskScore={riskScore} speed={speed} heading={heading} />}
        {screen === 'sos' && <SOSScreen position={position} />}
        {screen === 'community' && <CommunityScreen position={position} />}
        {screen === 'ar' && <ARScreen position={position} heading={heading} />}
        {screen === 'settings' && <Settings />}
      </div>

      <nav className="bottom-nav">
        {[
          { id: 'map', icon: 'ti-map', label: 'Map' },
          { id: 'risk', icon: 'ti-chart-bar', label: 'Risk' },
          { id: 'sos', icon: 'ti-urgent', label: 'SOS' },
          { id: 'community', icon: 'ti-users', label: 'Ocean' },
          { id: 'ar', icon: 'ti-camera', label: 'AR' },
          { id: 'settings', icon: 'ti-settings', label: 'Settings' },
        ].map(tab => (
          <button key={tab.id}
            className={`nav-btn ${screen === tab.id ? 'active' : ''} ${tab.id === 'sos' ? 'sos-btn' : ''}`}
            onClick={() => setScreen(tab.id)}>
            <i className={`ti ${tab.icon}`} aria-hidden="true"></i>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}