import React from 'react';
export default function RiskDashboard({ prediction, riskScore, speed, heading, t }) {
  const color = riskScore >= 70 ? '#E24B4A' : riskScore >= 40 ? '#EF9F27' : '#639922';
  return (
    <div className="screen-container">
      <div className="card" style={{ textAlign:'center', borderColor: color }}>
        <div className="card-title">{t.overall_risk}</div>
        <div style={{ fontSize:64, fontWeight:800, color }}>{Math.round(riskScore)}</div>
        <div style={{ fontSize:14, color }}>{riskScore>=70?t.danger:riskScore>=40?t.caution:t.safe}</div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        <div className="card">
          <div className="card-title">{t.border_distance}</div>
          <div className="card-value">{prediction?.currentDistToBorder ?? '—'}</div>
          <div className="card-sub">{t.kilometers}</div>
        </div>
        <div className="card">
          <div className="card-title">{t.border_eta}</div>
          <div className="card-value" style={{ color: prediction?.willCross?'#E24B4A':'#639922' }}>
            {prediction?.willCross ? `~${prediction.minutesToCross}m` : t.safe_label}
          </div>
          <div className="card-sub">{t.at_current_speed}</div>
        </div>
        <div className="card">
          <div className="card-title">{t.speed}</div>
          <div className="card-value">{speed}</div>
          <div className="card-sub">{t.knots}</div>
        </div>
        <div className="card">
          <div className="card-title">{t.heading}</div>
          <div className="card-value">{heading}°</div>
          <div className="card-sub">{t.degrees}</div>
        </div>
      </div>
      <div className="card">
        <div className="card-title">{t.prediction_path}</div>
        {prediction?.futurePath?.map((p, i) => (
          <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid #1f2937', fontSize:13 }}>
            <span style={{ color:'#9ca3af' }}>T+{p.minutes} min</span>
            <span style={{ color: p.distToBorder < 2 ? '#E24B4A' : p.distToBorder < 5 ? '#EF9F27' : '#639922' }}>
              {p.distToBorder} {t.kilometers} {t.to_border}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}