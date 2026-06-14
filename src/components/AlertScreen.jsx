import React, { useEffect } from 'react';

export default function AlertScreen({ minutes, onDismiss, onSOS }) {
  // Vibrate phone if supported
  useEffect(() => {
    if (navigator.vibrate) {
      navigator.vibrate([500, 200, 500, 200, 500]);
    }
  }, []);

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 9999,
      background: '#C0392B',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '28px 24px', textAlign: 'center',
    }}>
      <style>{`
        @keyframes flashBg {
          0%,100% { background: #C0392B; }
          50%      { background: #922B21; }
        }
        @keyframes scaleUp {
          0%,100% { transform: scale(1); }
          50%      { transform: scale(1.04); }
        }
        .alert-wrap { animation: flashBg 1.2s ease-in-out 3; }
        .alert-text { animation: scaleUp 1.5s ease-in-out infinite; }
      `}</style>

      <div style={{ fontSize: 52, marginBottom: 10 }}>⚠️</div>

      {/* Tamil — big and urgent */}
      <div className="alert-text" style={{
        fontSize: 22, fontWeight: 800, color: '#fff',
        marginBottom: 6, lineHeight: 1.4,
      }}>
        எச்சரிக்கை!
      </div>

      <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.95)', marginBottom: 4, lineHeight: 1.7 }}>
        நீங்கள் <span style={{ fontSize: 28, fontWeight: 800 }}>{minutes}</span> நிமிடத்தில்<br />
        கடல் எல்லையை கடப்பீர்கள்
      </div>

      {/* English subtitle */}
      <div style={{
        fontSize: 12, color: 'rgba(255,255,255,0.7)',
        marginBottom: 24, lineHeight: 1.5,
      }}>
        Maritime border crossing in <strong>{minutes} min</strong><br />
        Turn back immediately!
      </div>

      {/* Big minute counter */}
      <div style={{
        background: 'rgba(0,0,0,0.3)', borderRadius: 14,
        padding: '14px 40px', marginBottom: 28, width: '100%',
      }}>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', letterSpacing: 2, marginBottom: 4 }}>
          MINUTES TO BORDER · எல்லைக்கு நேரம்
        </div>
        <div style={{ fontSize: 58, fontWeight: 900, color: '#fff', lineHeight: 1 }}>
          {minutes}
        </div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
          நிமிடம் · minutes
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10, width: '100%' }}>
        <button
          onClick={onSOS}
          style={{
            flex: 1, padding: '16px 0',
            background: '#fff', color: '#C0392B',
            border: 'none', borderRadius: 12,
            fontWeight: 800, fontSize: 16, cursor: 'pointer',
          }}
        >
          🆘 SOS
        </button>
        <button
          onClick={onDismiss}
          style={{
            flex: 1, padding: '16px 0',
            background: 'rgba(0,0,0,0.25)', color: '#fff',
            border: '1px solid rgba(255,255,255,0.25)', borderRadius: 12,
            fontWeight: 600, fontSize: 14, cursor: 'pointer',
          }}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}