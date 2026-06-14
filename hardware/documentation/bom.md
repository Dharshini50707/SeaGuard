# Ocean Guardian AI — Bill of Materials (BOM)

All costs are approximate per-unit estimates in INR, based on typical hobbyist/distributor pricing (e.g., Robu.in, Robocraze, Mouser/LCSC equivalents) as of mid-2026. Quantities reflect a single Boat Safety Unit (BSU) and single Shore Gateway (SGW) unless otherwise noted. Costs should be re-verified against current supplier quotes before bulk procurement.

## Boat Safety Unit (BSU) — BOM

| # | Component | Manufacturer | Part Number | Quantity | Unit Cost (INR) | Total Cost (INR) | Purpose |
|---|---|---|---|---|---|---|---|
| 1 | ESP32-WROOM-32 Module | Espressif Systems | ESP32-WROOM-32E | 1 | 350 | 350 | Main MCU — sensor fusion, anomaly detection, LoRa packet handling |
| 2 | GPS Module | u-blox | NEO-M8N (breakout board) | 1 | 950 | 950 | Position, speed, heading, time |
| 3 | LoRa Transceiver Module | Ai-Thinker / HopeRF | RA-02 (SX1276, 433/868/915 MHz) | 1 | 450 | 450 | Long-range wireless telemetry link |
| 4 | 6-Axis IMU | InvenSense (TDK) | MPU-6050 (GY-521 breakout) | 1 | 120 | 120 | Accelerometer + gyroscope for motion/capsize detection |
| 5 | SOS Push Button (IP67, panel mount) | E-Switch / generic | PV6X-series equivalent (16mm, momentary, red) | 1 | 90 | 90 | Manual emergency trigger |
| 6 | Piezo Buzzer (5V, active, 85dB) | Murata / generic | HCM1612X (or equivalent) | 1 | 25 | 25 | Audible alert |
| 7 | LEDs (5mm, assorted colors) | Generic | T-1¾ 5mm LED | 4 | 2 | 8 | Status indicators (Power, GPS, LoRa, SOS) |
| 8 | Resistors (330Ω, 100kΩ, 1kΩ, etc.) | Generic | 1206/THT assorted | ~12 | 1 | 12 | LED current limiting, pull-ups, voltage divider |
| 9 | Li-Ion 18650 Battery (3200mAh) | Samsung / generic | INR18650-32E equivalent | 1 | 280 | 280 | Primary power source |
| 10 | 18650 Battery Holder | Generic | Single-cell spring holder | 1 | 25 | 25 | Battery mounting |
| 11 | TP4056 USB-C Charging Module (w/ protection) | Generic | TP4056 + DW01A/FS8205A module, USB-C variant | 1 | 60 | 60 | Battery charging and protection |
| 12 | AMS1117-3.3 LDO Regulator (or module) | AMS / generic | AMS1117-3.3 (TO-220 or breakout) | 1 | 15 | 15 | 3.3V regulation |
| 13 | NPN Transistor (2N2222/BC547) | Generic | BC547 | 1 | 3 | 3 | Buzzer driver switch |
| 14 | SPDT Slide Switch | Generic | SS-12F15 | 1 | 8 | 8 | Power on/off |
| 15 | JST-PH 2-pin Connector Set | Generic | JST-PH 2.0mm | 1 set | 10 | 10 | Battery connection |
| 16 | JST-XH Connector Set (3–4 pin) | Generic | JST-XH 2.5mm | 4 sets | 8 | 32 | SOS button, buzzer, LED harness connections |
| 17 | LoRa Antenna (868/915 MHz whip, SMA) | Generic | 3dBi whip antenna | 1 | 80 | 80 | LoRa RF transmission/reception |
| 18 | GPS Active Patch Antenna (U.FL) | Generic | GPS active antenna, 28dB LNA | 1 | 150 | 150 | GPS reception |
| 19 | u.FL to SMA Pigtail Cables | Generic | u.FL-SMA, 15cm | 2 | 40 | 80 | Antenna routing to enclosure exterior |
| 20 | Backup Coin Cell (CR1220) + Holder | Generic | CR1220 | 1 | 25 | 25 | GPS RTC/warm-start backup |
| 21 | Custom PCB (2-layer, 80x60mm) | JLCPCB/PCBWay | Custom Gerber | 1 | 150 | 150 | Main circuit board (price amortized for small-batch order) |
| 22 | Conformal Coating (spray, shared across units) | MG Chemicals | 419D | (shared) | — | 50 | Moisture/salt protection |
| 23 | Misc. wiring, headers, cable glands | Generic | Assorted | — | — | 100 | Internal wiring and waterproofing |

**Boat Safety Unit Subtotal: ≈ ₹2,798 per unit**

---

## Shore Gateway (SGW) — BOM

| # | Component | Manufacturer | Part Number | Quantity | Unit Cost (INR) | Total Cost (INR) | Purpose |
|---|---|---|---|---|---|---|---|
| 1 | ESP32 DevKit Module | Espressif (or DOIT/AZ-Delivery) | ESP32-WROOM-32 DevKit V1 | 1 | 400 | 400 | Main MCU — LoRa receive, USB serial forwarding |
| 2 | LoRa Transceiver Module | Ai-Thinker / HopeRF | RA-02 (SX1276, 868/915 MHz) | 1 | 450 | 450 | Receives telemetry from all Boat Units |
| 3 | LEDs (5mm, assorted colors) | Generic | T-1¾ 5mm LED | 3 | 2 | 6 | Status indicators (Power, RX, Host Link) |
| 4 | Resistors (330Ω) | Generic | THT 330Ω | 3 | 1 | 3 | LED current limiting |
| 5 | LoRa Antenna (868/915 MHz, 5-9dBi fiberglass) | Generic | Omnidirectional fiberglass antenna, SMA | 1 | 350 | 350 | Extended-range reception |
| 6 | Custom PCB (2-layer, 70x50mm) | JLCPCB/PCBWay | Custom Gerber | 1 | 120 | 120 | Main circuit board |
| 7 | USB-C Cable (for power + data) | Generic | USB-C to USB-A, 1m | 1 | 100 | 100 | Power and serial link to host PC/SBC |
| 8 | Enclosure (IP54, wall-mount) | Generic | ABS junction box, 100x68x50mm | 1 | 150 | 150 | Housing |
| 9 | Misc. wiring, mounting hardware | Generic | Assorted | — | — | 50 | Assembly hardware |

**Shore Gateway Subtotal: ≈ ₹1,629 per unit**

---

## System-Level Notes

- For a hackathon demonstration with 3 Boat Units and 1 Shore Gateway, total hardware cost ≈ **₹2,798 × 3 + ₹1,629 ≈ ₹9,993**.
- Bulk procurement (10+ units) is expected to reduce per-unit BSU cost by 15–25% through volume discounts on PCBs, batteries, and modules.
- A Raspberry Pi (or equivalent SBC) for the AI backend is not included in this BOM as it is considered part of the shore station infrastructure rather than the "hardware package" deliverable, but is referenced in the system architecture.
