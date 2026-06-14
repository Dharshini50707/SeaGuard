import React, { useState } from 'react';

export default function CommunityScreen({ position, t }) {
  const getMockReports = () => [
    { id:1, type: t.high_waves, location:'Palk Strait', time:`12 ${t.min_ago}`, user:'Boat #KA-142', color:'#E24B4A' },
    { id:2, type: t.strong_current, location:'Gulf of Mannar', time:`28 ${t.min_ago}`, user:'Boat #TN-089', color:'#EF9F27' },
    { id:3, type: t.low_visibility, location:'Near Rameswaram', time:`1 ${t.hr_ago}`, user:'Boat #TN-234', color:'#EF9F27' },
    { id:4, type: t.calm_waters, location:'North Palk Bay', time:`2 ${t.hr_ago}`, user:'Boat #KA-301', color:'#639922' },
  ];

  const [reports, setReports] = useState(getMockReports());
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState('');

  const REPORT_TYPES = [t.high_waves, t.strong_current, t.low_visibility, t.calm_waters];

  const submit = () => {
    if (!type) return;
    setReports([{ id: Date.now(), type, location: `${position.lat.toFixed(2)}, ${position.lng.toFixed(2)}`, time: t.just_now, user: 'You', color: '#378ADD' }, ...reports]);
    setShowForm(false);
    setType('');
  };

  return (
    <div className="screen-container">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <div>
          <div style={{ fontWeight:600, fontSize:15 }}>{t.ocean_intel}</div>
          <div style={{ fontSize:12, color:'#6b7280' }}>{t.live_reports}</div>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ background:'#378ADD', border:'none', color:'#fff', padding:'8px 14px', borderRadius:10, fontWeight:600, cursor:'pointer', fontSize:13 }}>
          + {t.report}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ borderColor:'#378ADD' }}>
          <div className="card-title">{t.report}</div>
          <select value={type} onChange={e => setType(e.target.value)} style={{ width:'100%', background:'#0a0e1a', color:'#fff', border:'1px solid #1f2937', borderRadius:8, padding:'8px 12px', marginBottom:10, fontSize:13 }}>
            <option value="">--</option>
            {REPORT_TYPES.map(rt => <option key={rt}>{rt}</option>)}
          </select>
          <button onClick={submit} style={{ width:'100%', background:'#378ADD', border:'none', color:'#fff', padding:'10px', borderRadius:8, fontWeight:600, cursor:'pointer' }}>{t.submit}</button>
        </div>
      )}

      {reports.map(r => (
        <div key={r.id} className="card" style={{ borderLeft:`3px solid ${r.color}` }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ fontWeight:600, fontSize:14, color: r.color }}>{r.type}</div>
              <div style={{ fontSize:12, color:'#9ca3af', marginTop:2 }}>{r.location}</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:11, color:'#6b7280' }}>{r.time}</div>
              <div style={{ fontSize:11, color:'#6b7280' }}>{r.user}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}