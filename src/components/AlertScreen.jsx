import React from 'react';

export default function AlertScreen({ minutes, onDismiss, onSOS }) {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: 'rgba(226,75,74,0.97)',
      zIndex: 9999,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: 24, textAlign: 'center',
    }}>
      <style>{`
        @keyframes pulse {
          0%,100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
      `}</style>

      <div style={{ fontSize: 56, marginBottom: 8 }}>⚠️</div>

      {/* Tamil warning */}
      <div style={{
        fontSize: 20, fontWeight: 800, color: '#fff',
        marginBottom: 8, lineHeight: 1.4,
        animation: 'pulse 1.5s infinite',
      }}>
        எச்சரிக்கை!
      </div>

      <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.9)', marginBottom: 4, lineHeight: 1.6 }}>
        நீங்கள் <strong style={{ fontSize: 22 }}>{minutes}</strong> நிமிடத்தில்<br />
        கடல் எல்லையை கடப்பீர்கள்
      </div>

      {/* English */}
      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 28 }}>
        You will cross the maritime border<br />
        in <strong>{minutes} minutes</strong> · Turn back now!
      </div>

      {/* Timer display */}
      <div style={{
        background: 'rgba(0,0,0,0.35)', borderRadius: 16,
        padding: '14px 32px', marginBottom: 28, width: '100%',
      }}>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', marginBottom: 4, letterSpacing: 1 }}>
          TIME TO BORDER / எல்லைக்கு நேரம்
        </div>
        <div style={{ fontSize: 52, fontWeight: 800, color: '#fff', lineHeight: 1 }}>
          {minutes}
        </div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>minutes / நிமிடம்</div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 12, width: '100%' }}>
        <button
          onClick={onSOS}
          style={{
            flex: 1, padding: '16px 0',
            background: '#fff', color: '#E24B4A',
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
            background: 'rgba(0,0,0,0.3)', color: '#fff',
            border: '1px solid rgba(255,255,255,0.3)', borderRadius: 12,
            fontWeight: 600, fontSize: 14, cursor: 'pointer',
          }}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}