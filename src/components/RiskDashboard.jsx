import React from 'react';
export default function RiskDashboard({ prediction, riskScore, speed, heading }) {
  const color = riskScore >= 70 ? '#E24B4A' : riskScore >= 40 ? '#EF9F27' : '#639922';
  return (
    <div className="screen-container">
      <div className="card" style={{ textAlign:'center', borderColor: color }}>
        <div className="card-title">Overall Risk Score</div>
        <div style={{ fontSize:64, fontWeight:800, color }}>{Math.round(riskScore)}</div>
        <div style={{ fontSize:14, color }}>{riskScore>=70?'HIGH RISK':riskScore>=40?'CAUTION':'SAFE'}</div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        <div className="card">
          <div className="card-title">Border Distance</div>
          <div className="card-value">{prediction?.currentDistToBorder ?? '—'}</div>
          <div className="card-sub">kilometers</div>
        </div>
        <div className="card">
          <div className="card-title">Border ETA</div>
          <div className="card-value" style={{ color: prediction?.willCross?'#E24B4A':'#639922' }}>
            {prediction?.willCross ? `~${prediction.minutesToCross}m` : 'Safe'}
          </div>
          <div className="card-sub">at current speed</div>
        </div>
        <div className="card">
          <div className="card-title">Speed</div>
          <div className="card-value">{speed}</div>
          <div className="card-sub">knots</div>
        </div>
        <div className="card">
          <div className="card-title">Heading</div>
          <div className="card-value">{heading}°</div>
          <div className="card-sub">degrees</div>
        </div>
      </div>
      <div className="card">
        <div className="card-title">Prediction path</div>
        {prediction?.futurePath?.map((p, i) => (
          <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid #1f2937', fontSize:13 }}>
            <span style={{ color:'#9ca3af' }}>T+{p.minutes} min</span>
            <span style={{ color: p.distToBorder < 2 ? '#E24B4A' : p.distToBorder < 5 ? '#EF9F27' : '#639922' }}>
              {p.distToBorder} km to border
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}