import { BORDER_POINTS } from './borderData';

const KNOTS_TO_KM_PER_MIN = 0.0308667;

export function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export function distanceToBorder(lat, lng) {
  return Math.min(...BORDER_POINTS.map(p => haversineDistance(lat, lng, p.lat, p.lng)));
}

function predictPosition(lat, lng, speedKnots, headingDeg, minutes) {
  const speedKm = speedKnots * KNOTS_TO_KM_PER_MIN * minutes;
  const rad = headingDeg * Math.PI / 180;
  return {
    lat: lat + (speedKm / 111) * Math.cos(rad),
    lng: lng + (speedKm / (111 * Math.cos(lat * Math.PI / 180))) * Math.sin(rad),
  };
}

export function predictTrajectory(position, speedKnots, headingDeg) {
  const { lat, lng } = position;
  const steps = [5, 10, 15, 20, 30, 45, 60];
  const futurePath = [];
  let willCross = false, minutesToCross = null, crossingPoint = null;

  for (const minutes of steps) {
    const pos = predictPosition(lat, lng, speedKnots, headingDeg, minutes);
    const dist = distanceToBorder(pos.lat, pos.lng);
    futurePath.push({ ...pos, minutes, distToBorder: Math.round(dist * 10) / 10 });
    if (!willCross && dist < 1.0) {
      willCross = true;
      minutesToCross = minutes;
      crossingPoint = pos;
    }
  }

  return {
    futurePath, willCross, minutesToCross, crossingPoint,
    currentDistToBorder: Math.round(distanceToBorder(lat, lng) * 10) / 10,
  };
}