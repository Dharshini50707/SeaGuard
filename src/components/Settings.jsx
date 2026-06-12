import React, { useState } from 'react';
export default function Settings() {
  const [lang, setLang] = useState('tamil');
  const [alertDist, setAlertDist] = useState(10);
  const [voice, setVoice] = useState(true);
  const [boatName, setBoatName] = useState('');
  const [contact, setContact] = useState('');

  return (
    <div className="screen-container">
      <div className="card">
        <div className="card-title">Language / மொழி</div>
        <div style={{ display:'flex', gap:8 }}>
          {['tamil','english'].map(l => (
            <button key={l} onClick={() => setLang(l)} style={{ flex:1, padding:'10px', borderRadius:8, border:`1px solid ${lang===l?'#378ADD':'#1f2937'}`, background: lang===l?'#1a3a5c':'#0a0e1a', color: lang===l?'#378ADD':'#6b7280', cursor:'pointer', fontWeight: lang===l?600:400 }}>
              {l === 'tamil' ? 'தமிழ்' : 'English'}
            </button>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="card-title">Alert distance — {alertDist} km</div>
        <input type="range" min={2} max={30} value={alertDist} onChange={e => setAlertDist(e.target.value)} style={{ width:'100%', accentColor:'#378ADD' }} />
        <div style={{ fontSize:12, color:'#6b7280', marginTop:4 }}>Alert when border is within {alertDist} km</div>
      </div>
      <div className="card" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <div className="card-title">Voice alerts</div>
          <div style={{ fontSize:13, color:'#9ca3af' }}>Tamil + English audio</div>
        </div>
        <button onClick={() => setVoice(!voice)} style={{ width:48, height:26, borderRadius:13, background: voice?'#378ADD':'#1f2937', border:'none', cursor:'pointer', position:'relative', transition:'background 0.2s' }}>
          <div style={{ width:20, height:20, borderRadius:'50%', background:'#fff', position:'absolute', top:3, left: voice?24:4, transition:'left 0.2s' }}></div>
        </button>
      </div>
      <div className="card">
        <div className="card-title">Boat name / registration</div>
        <input value={boatName} onChange={e => setBoatName(e.target.value)} placeholder="e.g. TN-04-MM-1234" style={{ width:'100%', background:'#0a0e1a', border:'1px solid #1f2937', borderRadius:8, padding:'10px 12px', color:'#fff', fontSize:14 }} />
      </div>
      <div className="card">
        <div className="card-title">Emergency contact</div>
        <input value={contact} onChange={e => setContact(e.target.value)} placeholder="+91 XXXXXXXXXX" style={{ width:'100%', background:'#0a0e1a', border:'1px solid #1f2937', borderRadius:8, padding:'10px 12px', color:'#fff', fontSize:14 }} />
      </div>
      <div className="card" style={{ textAlign:'center', borderColor:'#378ADD' }}>
        <div style={{ fontSize:13, color:'#378ADD', fontWeight:600 }}>SeaGuard AI v1.0</div>
        <div style={{ fontSize:12, color:'#6b7280', marginTop:4 }}>Predictive Maritime Safety System</div>
        <div style={{ fontSize:11, color:'#374151', marginTop:4 }}>FAR AWAY 2026 Submission</div>
      </div>
    </div>
  );
}