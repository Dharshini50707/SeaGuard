import React, { useEffect, useRef, useState } from 'react';
import { distanceToBorder } from '../utils/prediction';

export default function ARScreen({ position, heading }) {
  const videoRef = useRef(null);
  const [camError, setCamError] = useState(false);
  const [dist, setDist] = useState(null);
  const [compassHeading, setCompassHeading] = useState(heading);

  useEffect(() => {
    setDist(distanceToBorder(position.lat, position.lng));
  }, [position]);

  useEffect(() => {
    const videoEl = videoRef.current;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(stream => { if (videoEl) videoEl.srcObject = stream; })
      .catch(() => setCamError(true));
    return () => { 
      if (videoEl?.srcObject) {
        videoEl.srcObject.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (window.DeviceOrientationEvent) {
      const handler = (e) => { if (e.alpha !== null) setCompassHeading(Math.round(e.alpha)); };
      window.addEventListener('deviceorientation', handler);
      return () => window.removeEventListener('deviceorientation', handler);
    }
  }, []);

  const borderVisible = dist < 15;
  const danger = dist < 3;

  return (
    <div style={{ height:'100%', position:'relative', background:'#000', display:'flex', alignItems:'center', justifyContent:'center' }}>
      {camError ? (
        <div style={{ textAlign:'center', padding:24 }}>
          <div style={{ fontSize:48, marginBottom:12 }}>📷</div>
          <div style={{ color:'#9ca3af', fontSize:14 }}>Camera access needed for AR view</div>
          <div style={{ color:'#6b7280', fontSize:12, marginTop:8 }}>Border is {dist?.toFixed(1)} km away</div>
        </div>
      ) : (
        <video ref={videoRef} autoPlay playsInline muted style={{ width:'100%', height:'100%', objectFit:'cover' }} />
      )}

      {/* AR overlay */}
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', pointerEvents:'none' }}>
        {/* Compass */}
        <div style={{ position:'absolute', top:16, left:'50%', transform:'translateX(-50%)', background:'rgba(0,0,0,0.6)', borderRadius:20, padding:'6px 16px', fontSize:13, color:'#fff' }}>
          {compassHeading}° {['N','NE','E','SE','S','SW','W','NW'][Math.round(compassHeading/45)%8]}
        </div>

        {/* Ghost Border overlay */}
        {borderVisible && (
          <div style={{ position:'absolute', top:'35%', left:0, right:0, textAlign:'center' }}>
            <div style={{ background: danger ? 'rgba(226,75,74,0.85)' : 'rgba(239,159,39,0.85)', padding:'12px 24px', margin:'0 20px', borderRadius:8, borderTop:`3px solid ${danger?'#E24B4A':'#EF9F27'}`, borderBottom:`3px solid ${danger?'#E24B4A':'#EF9F27'}` }}>
              <div style={{ fontSize:11, letterSpacing:3, opacity:0.8 }}>██████████████████</div>
              <div style={{ fontSize:14, fontWeight:700, letterSpacing:2 }}>INTERNATIONAL MARITIME BORDER</div>
              <div style={{ fontSize:11, letterSpacing:3, opacity:0.8 }}>██████████████████</div>
            </div>
          </div>
        )}

        {/* Distance badge */}
        <div style={{ position:'absolute', bottom:100, left:'50%', transform:'translateX(-50%)', background:'rgba(0,0,0,0.8)', borderRadius:12, padding:'12px 24px', textAlign:'center', border:`1px solid ${danger?'#E24B4A':'#1f2937'}` }}>
          <div style={{ fontSize:11, color:'#6b7280', letterSpacing:1 }}>BORDER DISTANCE</div>
          <div style={{ fontSize:32, fontWeight:800, color: danger?'#E24B4A':borderVisible?'#EF9F27':'#639922' }}>{dist?.toFixed(1)}</div>
          <div style={{ fontSize:13, color:'#9ca3af' }}>kilometers</div>
        </div>
      </div>
    </div>
  );
}
