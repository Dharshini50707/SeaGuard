# 🛥️ SeaGuard AI — Predictive Maritime Safety System

> "We don't tell fishermen where they are. We tell them where they will be."

FAR AWAY 2026 Hackathon Submission

---

## 🚨 Problem

Every year, hundreds of Tamil Nadu fishermen are arrested by the Sri Lankan Navy for accidentally crossing the International Maritime Boundary Line (IMBL). These are not criminals — they are fishermen with no way to know where the invisible border is.

Existing solutions only tell fishermen **where they are**. SeaGuard AI tells them **where they will be**.

---

## 🧠 What Makes SeaGuard AI Different

| Existing Systems | SeaGuard AI |
|-----------------|-------------|
| Detect current location | Predict future vessel position |
| Alert after border is reached | Warn 15–20 min before crossing |
| Ignore sea drift | Models wind + current drift |
| Individual device | Community ocean intelligence |

---

## ✨ Core Features

### 1. Predictive Trajectory Engine
Uses speed, heading, and wind drift to predict vessel position at T+5, T+10, T+15, T+20, T+30, T+45, T+60 minutes. If the predicted path intersects the maritime border, the system warns the fisherman **before** it happens.

### 2. Tamil Voice Alerts
*"எச்சரிக்கை. நீங்கள் 17 நிமிடத்தில் எல்லையை கடப்பீர்கள்."*
Full Tamil + English audio alerts. Works offline.

### 3. Community Ocean Intelligence
Boats anonymously share wave conditions, current strength, and hazards. Like Waze — but for the ocean.

### 4. AR Ghost Border
Point your phone camera at the ocean — see the maritime border overlaid on the horizon in real-time using compass + GPS.

### 5. SOS System
One-button emergency broadcast with GPS coordinates via WhatsApp + coast guard alert (1554).

### 6. Offline-First
Border data cached locally. Core features work without internet — critical for deep-sea fishing.

---

## 🛠️ Tech Stack

- **Frontend:** React.js (mobile-first PWA)
- **Maps:** Leaflet.js + CartoDB dark tiles
- **Prediction Engine:** Custom trajectory + drift algorithm (Haversine formula)
- **Voice:** Web Speech API (Tamil + English)
- **AR:** Device camera + DeviceOrientation API
- **Community:** Firebase Firestore
- **Hardware:** ESP32 + NEO-6M GPS (PCB designed in KiCad)

---

## 🚀 Setup & Run

```bash
git clone https://github.com/Dharshini50707/SeaGuard.git
cd SeaGuard
npm install
npm start
```

Open `http://localhost:3000` in browser.

---

## 📁 Project Structure
src/

├── components/

│   ├── MapScreen.jsx        # Live map + predicted path

│   ├── AlertScreen.jsx      # Full-screen danger alert

│   ├── SOSScreen.jsx        # Emergency SOS

│   ├── RiskDashboard.jsx    # Risk score + prediction table

│   ├── CommunityScreen.jsx  # Ocean intelligence reports

│   ├── ARScreen.jsx         # AR border visualization

│   └── Settings.jsx         # Language + alert config

├── utils/

│   ├── prediction.js        # AI trajectory engine

│   ├── borderData.js        # India-SL border coordinates

│   └── riskScore.js         # Risk scoring algorithm
---

## 🎯 Target Users

Small-scale fishermen in Tamil Nadu, particularly in Rameswaram, Pamban, and Nagapattinam districts operating near the India-Sri Lanka IMBL.

---

## 🔮 Future Scope

- Government API integration (Indian Coast Guard)
- LoRa boat-to-boat mesh communication
- Satellite connectivity for deep-sea coverage
- Multi-language support (Sinhala for Sri Lankan fishermen)

---

*Built for FAR AWAY 2026 — India's Biggest International Hackathon*
