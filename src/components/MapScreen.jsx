import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { BORDER_POINTS } from '../utils/borderData';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const boatIcon = L.divIcon({
  html: `<div style="width:16px;height:16px;background:#378ADD;border:3px solid white;border-radius:50%;box-shadow:0 0 10px rgba(55,138,221,0.8);"></div>`,
  className: '', iconAnchor: [8, 8],
});

const dangerIcon = L.divIcon({
  html: `<div style="width:20px;height:20px;background:#E24B4A;border:3px solid white;border-radius:50%;box-shadow:0 0 12px rgba(226,75,74,0.9);"></div>`,
  className: '', iconAnchor: [10, 10],
});

function RecenterMap({ position }) {
  const map = useMap();
  useEffect(() => { map.setView([position.lat, position.lng], map.getZoom()); }, [position, map]);
  return null;
}

export default function MapScreen({ position, prediction, riskScore }) {
  const borderLine = BORDER_POINTS.map(p => [p.lat, p.lng]);
  const futurePath = prediction?.futurePath
    ? [[position.lat, position.lng], ...prediction.futurePath.map(p => [p.lat, p.lng])]
    : [];
  const color = riskScore >= 70 ? '#E24B4A' : riskScore >= 40 ? '#EF9F27' : '#639922';

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      <MapContainer center={[position.lat, position.lng]} zoom={9} style={{ height: '100%', width: '100%' }} zoomControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        <RecenterMap position={position} />
        <Polyline positions={borderLine} pathOptions={{ color: '#E24B4A', weight: 3, dashArray: '10,8', opacity: 0.9 }} />
        <Polyline positions={borderLine} pathOptions={{ color: '#EF9F27', weight: 8, opacity: 0.15 }} />
        {futurePath.length > 1 && (
          <Polyline positions={futurePath} pathOptions={{ color, weight: 2.5, dashArray: '6,6', opacity: 0.85 }} />
        )}
        <Circle center={[position.lat, position.lng]} radius={2000}
          pathOptions={{ color, fillColor: color, fillOpacity: 0.05, weight: 1, opacity: 0.3 }} />
        <Marker position={[position.lat, position.lng]} icon={boatIcon}>
          <Popup>
            <strong>Your Vessel</strong><br />
            {position.lat.toFixed(4)}, {position.lng.toFixed(4)}<br />
            Border: {prediction?.currentDistToBorder} km away
          </Popup>
        </Marker>
        {prediction?.willCross && prediction.crossingPoint && (
          <Marker position={[prediction.crossingPoint.lat, prediction.crossingPoint.lng]} icon={dangerIcon}>
            <Popup><strong style={{color:'#E24B4A'}}>⚠ Crossing in ~{prediction.minutesToCross} min</strong></Popup>
          </Marker>
        )}
      </MapContainer>

      <div style={{ position:'absolute', bottom:16, left:16, right:16, background:'rgba(10,14,26,0.92)', borderRadius:12, padding:'12px 16px', border:'1px solid #1f2937', zIndex:1000, display:'flex', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:1 }}>Distance</div>
          <div style={{ fontSize:22, fontWeight:700 }}>{prediction?.currentDistToBorder ?? '—'} <span style={{ fontSize:13, color:'#9ca3af' }}>km</span></div>
        </div>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:1 }}>Risk</div>
          <div style={{ fontSize:22, fontWeight:700, color }}>{Math.round(riskScore)}<span style={{ fontSize:13, color:'#9ca3af' }}>/100</span></div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:11, color:'#6b7280', textTransform:'uppercase', letterSpacing:1 }}>ETA</div>
          <div style={{ fontSize:22, fontWeight:700, color: prediction?.willCross ? '#E24B4A' : '#639922' }}>
            {prediction?.willCross ? `~${prediction.minutesToCross}m` : 'Safe'}
          </div>
        </div>
      </div>
    </div>
  );
}