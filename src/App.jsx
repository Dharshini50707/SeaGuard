import React, { useState, useEffect, useRef } from 'react';
import MapScreen from './components/MapScreen';
import AlertScreen from './components/AlertScreen';
import SOSScreen from './components/SOSScreen';
import RiskDashboard from './components/RiskDashboard';
import CommunityScreen from './components/CommunityScreen';
import ARScreen from './components/ARScreen';
import Settings from './components/Settings';
import { predictTrajectory } from './utils/prediction';
import { calculateRiskScore } from './utils/riskScore';
import { primeVoice, speakBilingual } from './utils/voice';
import './App.css';

const T = {
  safe: 'SAFE', caution: 'CAUTION', danger: 'DANGER',
  risk: 'Risk', border: 'Border',
  nav_map: 'Map', nav_risk: 'Risk', nav_ocean: 'Ocean',
  nav_ar: 'AR', nav_settings: 'Settings',
  border_distance: 'Border Distance', border_eta: 'Border ETA',
  speed: 'Speed', heading: 'Heading', prediction_path: 'Prediction Path',
  kilometers: 'kilometers', knots: 'knots', degrees: 'degrees',
  safe_label: 'Safe', at_current_speed: 'at current speed',
  overall_risk: 'Overall Risk Score', to_border: 'to border',
  your_location: 'Your Location', coast_guard: 'Coast Guard Emergency',
  press_sos: 'Press SOS to broadcast your location',
  copy: 'Copy', confirm: 'Confirm', sent: 'Sent',
  ocean_intel: 'Ocean Intelligence', live_reports: 'Live reports from nearby boats',
  report: 'Report', submit: 'Submit', just_now: 'just now',
  voice_alerts: 'Voice Alerts', boat_name: 'Boat Name',
  emergency_contact: 'Emergency Contact',
  high_waves: 'High Waves', strong_current: 'Strong Current',
  low_visibility: 'Low Visibility', calm_waters: 'Calm Waters',
  min_ago: 'min ago', hr_ago: 'hr ago',
};

function getTamilText(mins) {
  const nums = { 5:'ஐந்து', 10:'பத்து', 15:'பதினைந்து', 20:'இருபது', 25:'இருபத்தைந்து', 30:'முப்பது' };
  const keys = Object.keys(nums).map(Number);
  const closest = keys.reduce((a,b) => Math.abs(b-mins) < Math.abs(a-mins) ? b : a);
  const n = Math.abs(closest-mins) <= 3 ? nums[closest] : String(mins);
  if (mins <= 5)  return `மிகவும் அபாயம்! நீங்கள் வெறும் ${n} நிமிடத்தில் கடல் எல்லையை கடப்பீர்கள். உடனடியாக திரும்புங்கள்!`;
  if (mins <= 10) return `அபாயம்! நீங்கள் ${n} நிமிடத்தில் கடல் எல்லையை கடப்பீர்கள். இப்போதே திரும்புங்கள்!`;
  return `எச்சரிக்கை! நீங்கள் ${n} நிமிடத்தில் கடல் எல்லையை கடப்பீர்கள். உடனே திரும்புங்கள்!`;
}

function getEnglishText(mins) {
  if (mins <= 5)  return `Critical danger! You will cross the maritime border in just ${mins} minutes. Turn back immediately!`;
  if (mins <= 10) return `Danger! You will cross the maritime border in ${mins} minutes. Turn back now!`;
  return `Warning! You will cross the maritime border in ${mins} minutes. Turn back immediately!`;
}

const DEMO_PATH = [
  { lat: 10.3, lng: 80.3 },
  { lat: 10.0, lng: 80.0 },
  { lat: 9.7,  lng: 79.7 },
  { lat: 9.4,  lng: 79.4 },
  { lat: 9.1,  lng: 79.1 },
  { lat: 8.88, lng: 78.88 },
  { lat: 8.72, lng: 78.72 },
];

export default function App() {
  const [started,        setStarted]        = useState(false);
  const [priming,        setPriming]        = useState(false);
  const [screen,         setScreen]         = useState('map');
  const [position,       setPosition]       = useState(DEMO_PATH[0]);
  const [speed]                             = useState(12);
  const [heading]                           = useState(185);
  const [prediction,     setPrediction]     = useState(null);
  const [riskScore,      setRiskScore]      = useState(0);
  const [showAlert,      setShowAlert]      = useState(false);
  const [alertMinutes,   setAlertMinutes]   = useState(20);
  const [alertCount,     setAlertCount]     = useState(0);

  const stepRef        = useRef(0);
  const alertFiredRef  = useRef(false);
  const voiceFiredRef  = useRef(false);
  const lockedMinsRef  = useRef(null);
  const timerRef       = useRef(null);

  async function handleStart() {
    setPriming(true);
    await primeVoice();
    setPriming(false);
    setStarted(true);
  }

  // Demo boat movement
  useEffect(() => {
    if (!started) return;
    stepRef.current = 0;
    alertFiredRef.current = false;
    voiceFiredRef.current = false;
    lockedMinsRef.current = null;
    setAlertCount(0);
    setShowAlert(false);
    setPosition({ ...DEMO_PATH[0] });

    timerRef.current = setInterval(() => {
      const next = stepRef.current + 1;
      if (next < DEMO_PATH.length) {
        stepRef.current = next;
        setPosition({ ...DEMO_PATH[next] });
      } else {
        clearInterval(timerRef.current);
      }
    }, 8000);

    return () => clearInterval(timerRef.current);
  }, [started]);

  // Prediction + alert engine
  useEffect(() => {
    if (!started) return;
    const result = predictTrajectory(position, speed, heading);
    const score  = calculateRiskScore(position, result);
    setPrediction(result);
    setRiskScore(score);

    // Fire alert every time boat is within 12km AND previous alert was dismissed
    if (!alertFiredRef.current && result.currentDistToBorder <= 12) {
      alertFiredRef.current = true;

      const mins = result.willCross
        ? result.minutesToCross
        : Math.max(5, Math.round(result.currentDistToBorder / (speed * 1.852 / 60)));

      const frozenMins = mins;
      lockedMinsRef.current = frozenMins;
      setAlertMinutes(frozenMins);
      setShowAlert(true);

      if (!voiceFiredRef.current) {
        voiceFiredRef.current = true;
        setTimeout(() => {
          speakBilingual(getTamilText(frozenMins), getEnglishText(frozenMins));
        }, 1200);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, started]);

  const getRiskColor = () => riskScore >= 70 ? '#E24B4A' : riskScore >= 40 ? '#EF9F27' : '#639922';
  const getRiskLabel = () => riskScore >= 70 ? T.danger : riskScore >= 40 ? T.caution : T.safe;

  // Start screen
  if (!started) {
    return (
      <div style={{
        height: '100vh', background: '#0a0e1a',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '32px 24px', maxWidth: 430, margin: '0 auto',
      }}>
        <div style={{ fontSize: 60, marginBottom: 10 }}>🛥️</div>
        <div style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>SeaGuard AI</div>
        <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4, textAlign: 'center' }}>
          Predictive Maritime Safety System
        </div>
        <div style={{ fontSize: 12, color: '#4b5563', marginBottom: 36, textAlign: 'center' }}>
          கடல் எல்லை பாதுகாப்பு அமைப்பு
        </div>

        {[
          { icon: '📍', en: 'Predicts border crossing 20 min ahead',  ta: 'எல்லை கடப்பதை முன்கூட்டியே கணிக்கும்' },
          { icon: '🔊', en: 'Tamil + English voice alerts',            ta: 'தமிழ் + ஆங்கில குரல் எச்சரிக்கை' },
          { icon: '🆘', en: 'One-tap SOS broadcast',                   ta: 'ஒரே தட்டில் SOS அவசர உதவி' },
          { icon: '🌊', en: 'Community ocean intelligence',            ta: 'கடலோர குழு தகவல் பகிர்வு' },
        ].map((f, i) => (
          <div key={i} style={{
            width: '100%', padding: '11px 14px', marginBottom: 8,
            background: '#111827', borderRadius: 10, border: '1px solid #1f2937',
            display: 'flex', alignItems: 'flex-start', gap: 12,
          }}>
            <span style={{ fontSize: 18, lineHeight: 1.4 }}>{f.icon}</span>
            <div>
              <div style={{ fontSize: 13, color: '#d1d5db', marginBottom: 1 }}>{f.en}</div>
              <div style={{ fontSize: 11, color: '#6b7280' }}>{f.ta}</div>
            </div>
          </div>
        ))}

        <button
          onClick={handleStart}
          disabled={priming}
          style={{
            marginTop: 24, width: '100%', padding: '18px 0',
            background: priming ? '#1e3a5f' : '#378ADD',
            border: 'none', borderRadius: 14, color: '#fff',
            fontSize: 17, fontWeight: 700,
            cursor: priming ? 'wait' : 'pointer',
            boxShadow: priming ? 'none' : '0 0 28px rgba(55,138,221,0.35)',
            transition: 'all 0.3s',
          }}
        >
          {priming ? 'Initializing...' : 'தொடங்கு · Start SeaGuard'}
        </button>

        <div style={{ marginTop: 16, fontSize: 11, color: '#374151', textAlign: 'center' }}>
          FAR AWAY 2026 · Hackathon Submission
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="status-bar" style={{ background: getRiskColor() }}>
        <span className="status-label">{getRiskLabel()}</span>
        <span className="status-risk">{T.risk}: {Math.round(riskScore)}/100</span>
        {prediction?.willCross && (
          <span className="status-eta">{T.border} ~{prediction.minutesToCross}m</span>
        )}
      </div>

      {showAlert && (
        <AlertScreen
          key={`alert-${alertCount}`}
          minutes={lockedMinsRef.current ?? alertMinutes}
          onDismiss={() => {
            setShowAlert(false);
            // Unlock everything for next alert
            alertFiredRef.current = false;
            voiceFiredRef.current = false;
            lockedMinsRef.current = null;
            setAlertCount(c => c + 1);
          }}
          onSOS={() => {
            setShowAlert(false);
            setScreen('sos');
          }}
        />
      )}

      <div className="content">
        {screen === 'map'       && <MapScreen       position={position} prediction={prediction} riskScore={riskScore} t={T} />}
        {screen === 'risk'      && <RiskDashboard   position={position} prediction={prediction} riskScore={riskScore} speed={speed} heading={heading} t={T} />}
        {screen === 'sos'       && <SOSScreen       position={position} t={T} />}
        {screen === 'community' && <CommunityScreen position={position} t={T} />}
        {screen === 'ar'        && <ARScreen        position={position} heading={heading} t={T} />}
        {screen === 'settings'  && <Settings        t={T} />}
      </div>

      <nav className="bottom-nav">
        {[
          { id: 'map',       icon: 'ti-map',       label: T.nav_map },
          { id: 'risk',      icon: 'ti-chart-bar', label: T.nav_risk },
          { id: 'sos',       icon: 'ti-urgent',    label: 'SOS' },
          { id: 'community', icon: 'ti-users',      label: T.nav_ocean },
          { id: 'ar',        icon: 'ti-camera',    label: T.nav_ar },
          { id: 'settings',  icon: 'ti-settings',  label: T.nav_settings },
        ].map(tab => (
          <button key={tab.id}
            className={`nav-btn ${screen === tab.id ? 'active' : ''} ${tab.id === 'sos' ? 'sos-btn' : ''}`}
            onClick={() => setScreen(tab.id)}>
            <i className={`ti ${tab.icon}`} aria-hidden="true" />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}