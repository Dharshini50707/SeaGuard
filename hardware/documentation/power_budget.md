# Ocean Guardian AI — Power Budget Analysis

## 1. Scope

This document provides power consumption calculations, battery life estimates, and charging time calculations for the **Boat Safety Unit (BSU)**. The Shore Gateway (SGW) is assumed to be continuously mains/USB-powered and is not battery-constrained; its power draw is included briefly for reference (e.g., for solar-shore-station sizing).

---

## 2. Boat Safety Unit — Power Consumption Breakdown

### 2.1 Component Current Draw (at 3.3V rail, unless noted)

| Component | Operating Mode | Typical Current Draw |
|---|---|---|
| ESP32-WROOM-32 | Active (Wi-Fi off, CPU running) | 80 mA |
| ESP32-WROOM-32 | Active (LoRa SPI transaction + CPU) | 130–160 mA |
| ESP32-WROOM-32 | Light Sleep | 0.8–2 mA |
| ESP32-WROOM-32 | Deep Sleep | 10 µA (0.01 mA) |
| NEO-M8N GPS | Acquisition/Tracking | 45 mA |
| NEO-M8N GPS | Power-Save (cyclic) mode | 12–18 mA |
| NEO-M8N GPS | Backup (RTC only, via coin cell) | ~30 µA (from coin cell, not main battery) |
| SX1276 LoRa | TX (17 dBm) | 120 mA (peak, for ~50-200ms burst) |
| SX1276 LoRa | RX (continuous) | 10–12 mA |
| SX1276 LoRa | Sleep | 0.2 µA |
| MPU6050 | Active (sampling) | 3.6–4 mA |
| MPU6050 | Sleep | 5 µA |
| Status LEDs (each, when on) | Active | 5–8 mA (with 330Ω resistor at 3.3V) |
| Buzzer (active, via driver) | Active | 30 mA |

### 2.2 Operating Profile Definition

The BSU is assumed to operate in a **duty-cycled mode**:
- GPS + IMU active continuously (for safety monitoring) in power-save modes where possible
- LoRa transmits a telemetry burst every **30 seconds** (normal operation)
- Each LoRa TX burst: ESP32 wakes to active mode (~160 mA combined), transmits for ~200 ms
- Between bursts, ESP32 + peripherals operate in a reduced-power "monitoring" state

### 2.3 Power Consumption per Cycle (30-second cycle)

| Phase | Duration | Combined Current | Energy (mAh) |
|---|---|---|---|
| Active TX burst (ESP32 active + GPS tracking + LoRa TX + IMU) | 0.5 s | ~310 mA | 0.0431 mAh |
| Monitoring (ESP32 light sleep w/ periodic IMU sampling, GPS power-save, LoRa RX/sleep) | 29.5 s | ~35 mA (avg.) | 0.2868 mAh |
| **Total per 30s cycle** | **30 s** | — | **0.3299 mAh** |

### 2.4 Average Current Draw

```
Average current = Total energy per cycle / cycle duration (in hours)
                = 0.3299 mAh / (30/3600 h)
                = 0.3299 / 0.008333
                = 39.6 mA (average)
```

---

## 3. Battery Life Estimates

### 3.1 Battery Specification

- **Cell:** Li-Ion 18650, 3.7V nominal, **3200 mAh** rated capacity
- **Usable capacity (accounting for protection cutoff at ~3.0V and aging):** ~85% of rated = **2720 mAh**

### 3.2 Normal Operation (30s telemetry cycle)

```
Battery life (hours) = Usable capacity / Average current
                     = 2720 mAh / 39.6 mA
                     = 68.7 hours
                     ≈ 2.86 days
```

### 3.3 Extended Operation (60s telemetry cycle, GPS in deeper power-save)

If the telemetry interval is extended to 60 seconds and GPS is placed into a more aggressive power-save cycle (averaging ~10 mA instead of 15 mA):

| Phase | Duration | Combined Current | Energy (mAh) |
|---|---|---|---|
| Active TX burst | 0.5 s | ~310 mA | 0.0431 mAh |
| Monitoring | 59.5 s | ~28 mA (avg.) | 0.4628 mAh |
| **Total per 60s cycle** | **60 s** | — | **0.5059 mAh** |

```
Average current = 0.5059 mAh / (60/3600 h) = 30.4 mA

Battery life = 2720 mAh / 30.4 mA = 89.5 hours ≈ 3.7 days
```

### 3.4 SOS / Emergency Mode

During SOS mode, the unit transmits high-priority bursts every 5 seconds with all sensors fully active and buzzer/LEDs engaged:

| Phase | Duration | Combined Current | Energy (mAh) |
|---|---|---|---|
| Active TX + buzzer + LEDs | 0.5 s | ~370 mA (310 + 30 buzzer + 30 LEDs) | 0.0514 mAh |
| Monitoring (full active, GPS tracking) | 4.5 s | ~130 mA | 0.1625 mAh |
| **Total per 5s cycle** | **5 s** | — | **0.2139 mAh** |

```
Average current = 0.2139 mAh / (5/3600 h) = 153.9 mA

Battery life in continuous SOS mode = 2720 mAh / 153.9 mA = 17.7 hours
```

This provides **~17–18 hours of continuous high-frequency emergency beaconing** even if SOS is triggered after the battery has been substantially depleted — sufficient for most rescue-response timeframes.

### 3.5 Summary Table

| Operating Mode | Telemetry Interval | Avg. Current | Estimated Runtime |
|---|---|---|---|
| Normal (recommended) | 30 s | 39.6 mA | ~2.9 days |
| Extended (power-saving) | 60 s | 30.4 mA | ~3.7 days |
| SOS / Emergency | 5 s | 153.9 mA | ~17.7 hours |
| Deep Sleep (device stowed, SOS-wake only) | N/A | ~0.05 mA | >5 years (battery shelf-life limited) |

For a multi-day fishing trip (typical small-scale fishing trips: 8–24 hours at sea), the BSU comfortably operates for **2.5–3+ days** on a single charge under normal telemetry, providing significant margin even without daily recharging.

---

## 4. Charging Calculations

### 4.1 Charging Specification

- **Charger IC:** TP4056, configured for **1A** charge current (0.3C rate for 3200 mAh cell — safe and recommended for 18650 cells)
- **Input:** USB-C, 5V

### 4.2 Charging Time Estimate

Using the standard CC-CV (constant current, constant voltage) Li-Ion charging profile:

```
Constant Current (CC) phase:
  Charges from ~3.0V to ~4.0V (≈ 80% capacity)
  Time ≈ (0.8 × 3200 mAh) / 1000 mA = 2.56 hours

Constant Voltage (CV) phase:
  Charges remaining ~20% capacity (current tapers from 1A to ~0.1A)
  Time ≈ 1.0 - 1.5 hours (empirical, due to current taper)

Total charging time ≈ 3.5 - 4 hours (0% to 100%)
```

### 4.3 Charging Efficiency

```
Charger efficiency (TP4056 linear charger): ~85-90%
Energy delivered to battery = Input energy × efficiency
At 5V × 1A input = 5W input power
Effective charging power to battery ≈ 4.25 - 4.5 W
```

### 4.4 Practical Recharge Scenarios

| Scenario | Battery State Before | Charging Time (approx.) |
|---|---|---|
| Full charge (0% → 100%) | Fully depleted | 3.5–4 hours |
| Daily top-up after 8-hour trip (Normal mode: ~13.2 mAh/hr × 8h ≈ 106 mAh used, ~4% of capacity) | ~96% remaining | ~10–15 minutes |
| Daily top-up after 24-hour trip (~317 mAh used, ~12% of capacity) | ~88% remaining | ~30–40 minutes |
| Full recharge via power bank (10,000mAh, 5V/1A output) | Fully depleted | 3.5–4 hours; power bank can recharge ~3 BSUs fully before depletion (accounting for power bank's own efficiency losses) |

### 4.5 Recommendation

Given typical fishing trip durations (8–24 hours), the recommended usage pattern is:
1. Charge fully overnight before departure (≈4 hours, easily done via solar-charged power bank or shore power)
2. Operate in Normal mode (30s telemetry interval) throughout the trip
3. Top-up charge upon return (typically <30 minutes for a 24-hour trip)

This ensures the BSU never approaches critical battery levels, and the **17.7-hour SOS reserve** (Section 3.4) provides substantial safety margin even in worst-case low-battery emergency scenarios.

---

## 5. Shore Gateway — Power Reference

| Component | Current Draw |
|---|---|
| ESP32 DevKit (active, LoRa RX continuous) | ~90 mA |
| SX1276 (RX continuous) | ~12 mA |
| Status LEDs (avg., intermittent) | ~5 mA |
| **Total (continuous)** | **~107 mA @ 5V ≈ 0.535 W** |

For off-grid shore stations, a small solar panel (5W) with a 10,000mAh power bank/USB power management board provides ample continuous power, with significant daily energy surplus for charging Boat Unit batteries when boats dock.
