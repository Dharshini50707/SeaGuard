import React from 'react';
export default function AlertScreen({ minutes, onDismiss, onSOS }) {
  return (
    <div style={{ position:'absolute', inset:0, background:'rgba(226,75,74,0.97)', zIndex:9999, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:24, textAlign:'center' }}>
      <div style={{ fontSize:64, marginBottom:8 }}>⚠️</div>
      <div style={{ fontSize:20, fontWeight:700, marginBottom:10 }}>எச்சரிக்கை!</div>
      <div style={{ fontSize:15, marginBottom:6, lineHeight:1.6 }}>
        நீங்கள் <strong style={{ fontSize:24 }}>{minutes}</strong> நிமிடத்தில் கடல் எல்லையை கடப்பீர்கள்
      </div>
      <div style={{ fontSize:13, color:'rgba(255,255,255,0.75)', marginBottom:32 }}>
        You will cross the maritime border in ~<strong>{minutes} minutes</strong>
      </div>
      <div style={{ background:'rgba(0,0,0,0.3)', borderRadius:16, padding:'16px 24px', marginBottom:32, width:'100%' }}>
        <div style={{ fontSize:11, color:'rgba(255,255,255,0.6)', marginBottom:4 }}>TIME TO BORDER</div>
        <div style={{ fontSize:56, fontWeight:800 }}>{minutes}</div>
        <div style={{ fontSize:13, color:'rgba(255,255,255,0.7)' }}>minutes</div>
      </div>
      <div style={{ display:'flex', gap:12, width:'100%' }}>
        <button onClick={onSOS} style={{ flex:1, padding:'16px 0', background:'#fff', color:'#E24B4A', border:'none', borderRadius:12, fontWeight:700, fontSize:16, cursor:'pointer' }}>🆘 SOS</button>
        <button onClick={onDismiss} style={{ flex:1, padding:'16px 0', background:'rgba(0,0,0,0.3)', color:'#fff', border:'1px solid rgba(255,255,255,0.3)', borderRadius:12, fontWeight:600, fontSize:15, cursor:'pointer' }}>Dismiss</button>
      </div>
    </div>
  );
}