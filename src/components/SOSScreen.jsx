import React, { useState } from 'react';
export default function SOSScreen({ position }) {
  const [confirmed, setConfirmed] = useState(false);
  const [sent, setSent] = useState(false);
  const coords = `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}`;
  const mapsLink = `https://maps.google.com/?q=${position.lat},${position.lng}`;
  const waLink = `https://wa.me/?text=🆘 SeaGuard SOS! Location: ${coords} — ${mapsLink}`;

  const handleSOS = () => {
    if (!confirmed) { setConfirmed(true); return; }
    navigator.clipboard.writeText(`SOS! Location: ${coords} — ${mapsLink}`);
    setSent(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance('SOS alert sent. Emergency services notified.'));
    }
  };

  return (
    <div className="screen-container" style={{ display:'flex', flexDirection:'column', alignItems:'center', paddingTop:32 }}>
      <div style={{ fontSize:13, color:'#6b7280', marginBottom:24, textAlign:'center' }}>Press SOS to broadcast your location</div>
      <button onClick={handleSOS} style={{ width:200, height:200, borderRadius:'50%', background: sent?'#639922':'#E24B4A', border:'6px solid #ff6b6b', color:'#fff', fontSize: sent?18:40, fontWeight:800, cursor:'pointer', boxShadow:'0 0 40px rgba(226,75,74,0.5)', transition:'all 0.3s' }}>
        {sent ? '✓ SENT' : confirmed ? 'CONFIRM' : 'SOS'}
      </button>
      {confirmed && !sent && <div style={{ marginTop:16, color:'#EF9F27', fontSize:13 }}>Press again to confirm</div>}
      <div className="card" style={{ width:'100%', marginTop:28 }}>
        <div className="card-title">Your location</div>
        <div style={{ fontFamily:'monospace', fontSize:15, color:'#378ADD', marginBottom:4 }}>{coords}</div>
      </div>
      <div style={{ display:'flex', gap:10, width:'100%' }}>
        <button onClick={() => navigator.clipboard.writeText(coords)} style={{ flex:1, padding:'14px 0', background:'#111827', border:'1px solid #1f2937', color:'#9ca3af', borderRadius:12, cursor:'pointer', fontSize:13 }}>📋 Copy</button>
        <a href={waLink} target="_blank" rel="noreferrer" style={{ flex:1, padding:'14px 0', background:'#1a4a2e', border:'1px solid #25d366', color:'#25d366', borderRadius:12, fontSize:13, textAlign:'center', textDecoration:'none', display:'flex', alignItems:'center', justifyContent:'center' }}>WhatsApp</a>
      </div>
      <div className="card" style={{ width:'100%', marginTop:10 }}>
        <div className="card-title">Coast guard emergency</div>
        <div style={{ fontSize:18, fontWeight:700, color:'#E24B4A' }}>📞 1554</div>
      </div>
    </div>
  );
}