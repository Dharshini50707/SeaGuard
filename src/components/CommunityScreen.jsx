import React, { useState } from 'react';
const MOCK_REPORTS = [
  { id:1, type:'High Waves', location:'Palk Strait', time:'12 min ago', user:'Boat #KA-142', color:'#E24B4A' },
  { id:2, type:'Strong Current', location:'Gulf of Mannar', time:'28 min ago', user:'Boat #TN-089', color:'#EF9F27' },
  { id:3, type:'Low Visibility', location:'Near Rameswaram', time:'1 hr ago', user:'Boat #TN-234', color:'#EF9F27' },
  { id:4, type:'Calm Waters', location:'North Palk Bay', time:'2 hr ago', user:'Boat #KA-301', color:'#639922' },
];
const REPORT_TYPES = ['High Waves', 'Strong Current', 'Low Visibility', 'Restricted Zone', 'Calm Waters', 'Hazard'];

export default function CommunityScreen({ position }) {
  const [reports, setReports] = useState(MOCK_REPORTS);
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState('High Waves');

  const submit = () => {
    setReports([{ id: Date.now(), type, location: `${position.lat.toFixed(2)}, ${position.lng.toFixed(2)}`, time: 'just now', user: 'You', color: '#378ADD' }, ...reports]);
    setShowForm(false);
  };

  return (
    <div className="screen-container">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <div>
          <div style={{ fontWeight:600, fontSize:15 }}>Ocean Intelligence</div>
          <div style={{ fontSize:12, color:'#6b7280' }}>Live reports from nearby boats</div>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ background:'#378ADD', border:'none', color:'#fff', padding:'8px 14px', borderRadius:10, fontWeight:600, cursor:'pointer', fontSize:13 }}>
          + Report
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ borderColor:'#378ADD' }}>
          <div className="card-title">Submit a report</div>
          <select value={type} onChange={e => setType(e.target.value)} style={{ width:'100%', background:'#0a0e1a', color:'#fff', border:'1px solid #1f2937', borderRadius:8, padding:'8px 12px', marginBottom:10, fontSize:13 }}>
            {REPORT_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <div style={{ fontSize:12, color:'#6b7280', marginBottom:10 }}>Location: {position.lat.toFixed(4)}, {position.lng.toFixed(4)}</div>
          <button onClick={submit} style={{ width:'100%', background:'#378ADD', border:'none', color:'#fff', padding:'10px', borderRadius:8, fontWeight:600, cursor:'pointer' }}>Submit</button>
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