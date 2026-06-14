# Ocean Guardian AI — Manufacturing Readiness Report

## 1. PCB Manufacturing Readiness Report

### 1.1 Design Status Summary

| Item | Boat Safety Unit (BSU) | Shore Gateway (SGW) |
|---|---|---|
| Schematic design | Complete (5 sheets — Power, MCU Core, LoRa, Sensors/GPS, UI) | Complete (4 sheets — Power, MCU Core, LoRa, Status LEDs) |
| PCB layout | Complete (2-layer, 80x60mm) | Complete (2-layer, 70x50mm) |
| Component footprints | Standard module/breakout footprints (KiCad/EasyEDA libraries) | Standard module/breakout footprints |
| Gerber/drill files | Ready for generation from layout | Ready for generation from layout |
| Design Rule Check (DRC) | To be run against fab house rules (6/6 mil min trace/space) | To be run against fab house rules |
| RF antenna keep-out zones | Defined per ESP32-WROOM-32 reference design; SX1276 and GPS antenna sections isolated | Defined per ESP32-WROOM-32 reference design |
| BOM finalization | Complete (see `bom.md`) | Complete (see `bom.md`) |

### 1.2 Fabrication Specifications

| Parameter | Specification |
|---|---|
| Layer count | 2 |
| Board thickness | 1.6 mm |
| Copper weight | 1 oz (35 µm) |
| Minimum trace/space | 6 mil / 6 mil |
| Minimum drill size | 0.3 mm |
| Surface finish | HASL (lead-free) |
| Solder mask color | Green (standard, low-cost) |
| Silkscreen | White, top side (component references, polarity marks, Device ID label area) |
| Tolerances | ±0.1 mm board outline; ±10% impedance for RF traces (50Ω target) |

### 1.3 Recommended Fabrication Houses

- JLCPCB, PCBWay, or equivalent — selected for fast turnaround (48–72 hours), low minimum order quantities (5–10 boards), and integrated SMT assembly services suitable for hackathon timelines.

### 1.4 Pre-Fabrication Checklist

- [ ] Run electrical rules check (ERC) on schematic
- [ ] Run design rules check (DRC) against fab house capability file
- [ ] Verify all module footprints (ESP32-WROOM-32, NEO-M8N, SX1276 breakout, MPU6050 breakout) against actual purchased module dimensions (breakout boards vary slightly between suppliers — confirm pin pitch is 2.54mm/0.1" for header-mounted modules)
- [ ] Verify antenna keep-out zones against ESP32-WROOM-32 datasheet recommended layout
- [ ] Confirm SMA/u.FL connector footprints match selected connector part numbers
- [ ] Generate Gerber (RS-274X), drill (Excellon), and pick-and-place files
- [ ] Generate PDF schematic and assembly drawings for manual assembly reference

### 1.5 Readiness Status

**Status: READY FOR FABRICATION** — Both BSU and SGW designs are complete at the schematic and layout description level. Conversion to manufacturable Gerber files requires execution in EDA software (KiCad recommended, open-source and widely supported by fab houses) following the schematic and layout descriptions provided in `boat_unit/design.md` and `shore_gateway/design.md`.

---

## 2. Assembly Process

### 2.1 Assembly Sequence (per unit)

1. **PCB Inspection:** Visually inspect bare PCB for manufacturing defects (shorts, opens, mask misalignment) using a multimeter continuity check on key power rails.
2. **SMD/THT Passive Components:** Solder resistors, capacitors, and the NPN transistor first (lowest profile components first, standard best practice).
3. **Connectors:** Solder JST connectors (battery, button/buzzer/LED harnesses), USB-C connector, and SMA/u.FL connectors.
4. **Power Subsystem:** Solder/mount the TP4056 charging module and AMS1117 LDO regulator (or pre-assembled breakout modules via header pins).
5. **Module Headers:** Solder header pins/sockets for ESP32-WROOM-32, SX1276 breakout, NEO-M8N GPS, and MPU6050 breakout (using sockets allows for module replacement/debugging without desoldering).
6. **Module Insertion:** Insert breakout modules into headers, ensuring correct orientation (verify pin 1 markings against schematic).
7. **Status LEDs:** Solder LEDs in correct polarity (verify against silkscreen flat-edge/cathode markings).
8. **Initial Power-On Test:** Before connecting any sensitive modules, apply power via USB-C with modules removed; verify 3.3V rail measures 3.3V ±5% at multiple test points using a multimeter.
9. **Module-by-Module Bring-Up:** Insert and test each module individually (ESP32 first, then GPS, then LoRa, then IMU) — flash a basic test firmware after each addition to verify communication.
10. **Battery Connection:** Connect 18650 battery via JST-PH connector; verify charging behavior by connecting USB-C and observing TP4056 charge status LED (red = charging, blue/green = charge complete, per module variant).
11. **Conformal Coating:** Once all functional tests pass, apply conformal coating (mask connectors and antenna ports with Kapton tape first).
12. **Enclosure Integration:** Mount PCB into enclosure on standoffs, route antenna cables through bulkhead connectors, connect external SOS button/buzzer harnesses, seal enclosure with gasket and screws.
13. **Final Labeling:** Apply Device ID label and orientation marking.

### 2.2 Assembly Tools Required

- Soldering iron (temperature-controlled, fine tip) + solder (lead-free, 0.5mm)
- Flux pen, isopropyl alcohol, lint-free wipes (cleanup)
- Multimeter (continuity, voltage measurement)
- USB-C cable + 5V power source (for bring-up testing)
- Anti-static wrist strap / mat (for ESP32 and sensitive ICs)
- Hot air station (optional, for any SMD rework)
- Torque-appropriate screwdriver set (for enclosure assembly)

### 2.3 Estimated Assembly Time

| Task | Time per unit |
|---|---|
| PCB component soldering | 45–60 minutes |
| Module bring-up and testing | 30–45 minutes |
| Conformal coating (incl. cure time) | 15 minutes active + 24h cure |
| Enclosure integration and sealing | 20–30 minutes |
| **Total active assembly time** | **~2 hours per BSU** |

---

## 3. Testing Process

### 3.1 Component-Level Tests

| Test | Method | Pass Criteria |
|---|---|---|
| Power rail verification | Multimeter at 3.3V test points | 3.3V ± 0.165V (5%) |
| Battery charging | Connect USB-C, monitor TP4056 status LED | LED transitions from charging to full within expected time (see power budget) |
| Battery protection | Discharge to cutoff voltage (simulated via load), verify protection IC disconnects | Output disconnects at ~2.4V cell voltage |
| ESP32 boot | Flash blink-test firmware via USB | Onboard LED blinks; serial monitor shows boot messages |
| GPS communication | Read NMEA sentences via UART2 in serial monitor | Valid NMEA strings received (GPGGA, GPRMC); GPS fix acquired within 60s outdoors (cold start) |
| LoRa SPI communication | Read SX1276 version register (0x42) via SPI | Returns expected value (0x12 for SX1276) |
| LoRa TX/RX | Loopback test between BSU and SGW at known distance | Packets received with valid CRC; RSSI logged |
| IMU communication | Read MPU6050 WHO_AM_I register via I2C | Returns 0x68 |
| IMU calibration | Place unit flat and stationary, read accelerometer values | Z-axis ≈ 1g (±0.05g), X/Y ≈ 0g (±0.05g); apply offset calibration in firmware |
| SOS button | Press button, observe firmware-detected GPIO interrupt | Interrupt fires; LoRa SOS packet transmitted within 1 second |
| Buzzer | Trigger via firmware test command | Audible tone produced at expected frequency/pattern |
| Status LEDs | Cycle each LED via firmware test command | All 4 LEDs illuminate correctly with correct colors |
| Battery voltage ADC | Compare ADC reading (converted via divider ratio) against multimeter measurement of battery voltage | Within ±3% of actual battery voltage |

### 3.2 System-Level Tests

| Test | Method | Pass Criteria |
|---|---|---|
| End-to-end telemetry | Power on BSU, monitor SGW serial output for incoming JSON packets | Packets received at expected interval (30s) with valid GPS/IMU/battery data |
| Range test | Place BSU at increasing distances from SGW (open water/coastal LOS) | Reliable packet reception (>90% delivery) up to target range (5-12 km depending on terrain/antenna height) |
| SOS response time | Trigger SOS, measure time from button press to SGW packet reception | < 2 seconds end-to-end |
| Capsize detection | Tilt/invert unit to simulate capsize, monitor for anomaly flag in transmitted packet | Anomaly flag set within 1 IMU sampling cycle (≤100ms detection latency) |
| Battery runtime | Full charge, run in Normal mode (30s interval), monitor until shutdown | Runtime within ±15% of calculated estimate (~2.9 days, see power budget) |
| Water ingress test | Submerge sealed enclosure (powered off) in water for 10 minutes, then dry and power on | No water ingress visible; unit powers on and functions normally |
| Thermal test | Operate unit in direct sunlight (simulated, e.g., 50-60°C ambient) for 2 hours | No thermal shutdown; battery/regulator within safe operating temperature ranges |
| Vibration test | Mount unit on a vibrating platform (simulating boat engine vibration) for 30 minutes | No loose connections, no false SOS triggers, GPS/LoRa continue functioning |

### 3.3 Field Validation (Recommended Pre-Deployment)

- Conduct a short on-water trial with 2-3 BSUs aboard actual fishing vessels and 1 SGW at the shore station, over a real fishing trip duration (4-8 hours), to validate range, battery life, GPS accuracy in motion, and false-positive rate of the capsize detection algorithm under normal boat motion (waves, turns, engine starts).

---

## 4. Future Improvements

1. **Buck Converter Power Stage:** Replace the AMS1117 LDO with a high-efficiency buck converter (e.g., TPS62203-based module) to improve battery life by an estimated 20-30%, particularly important as battery voltage drops below 3.6V where LDO dropout losses increase.

2. **Custom PCB Antenna for LoRa:** Replace the external whip antenna with a PCB-trace or chip antenna design to reduce enclosure penetrations and improve waterproofing, at the cost of some range reduction (would require RF design validation/tuning).

3. **Edge AI on ESP32:** Implement a lightweight on-device ML model (e.g., TensorFlow Lite Micro) for capsize/anomaly detection directly on the ESP32, reducing dependency on shore-side processing for time-critical alerts and enabling faster local buzzer/LED response.

4. **Mesh Networking:** Implement a LoRa mesh protocol (e.g., based on Meshtastic or a custom multi-hop scheme) allowing Boat Units to relay each other's signals when out of direct range of the Shore Gateway, extending effective coverage area significantly.

5. **Solar Charging Integration:** Add a small (1-2W) solar panel with an MPPT charge controller IC (e.g., CN3065) to the BSU enclosure's top face, enabling indefinite operation for boats that spend multiple days at sea.

6. **Multi-Gateway Triangulation:** With multiple Shore Gateways deployed along a coastline, implement RSSI-based or TDOA-based triangulation to provide a position estimate fallback if GPS fails (e.g., antenna damage, signal blockage).

7. **Waterproof Connector Upgrade:** Move from cable-gland-based sealing to fully potted/molded connector assemblies (e.g., IP68 circular connectors) for higher long-term reliability in continuous marine exposure.

8. **Battery Fuel Gauge IC:** Add a dedicated fuel gauge IC (e.g., MAX17048) for more accurate battery percentage reporting via I2C, replacing the simple resistor-divider ADC approach which is less accurate due to Li-Ion discharge curve non-linearity.

9. **Regulatory Certification Path:** For commercial deployment, pursue ETSI/FCC/WPC certification for the LoRa module's RF emissions and conduct formal IP68 testing (IEC 60529) on the production enclosure design.

10. **Distress Confirmation Loop:** Add a small e-ink or LCD display and/or haptic feedback to confirm SOS transmission success to the crew, closing the feedback loop on whether the distress signal was successfully relayed.
