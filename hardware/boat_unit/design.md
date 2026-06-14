# Boat Safety Unit (BSU) — Hardware Design

## 1. Complete Hardware Description

The Boat Safety Unit (BSU) is the on-vessel hardware node of the Ocean Guardian AI system. It is built around an ESP32-WROOM-32 module acting as the central controller, interfacing with a GPS receiver, motion sensor, LoRa transceiver, manual SOS button, audible/visual alert peripherals, and a Li-Ion battery power subsystem with USB-C charging.

### Core Components

| # | Component | Function |
|---|------------|----------|
| 1 | ESP32-WROOM-32 | Main microcontroller — sensor polling, anomaly detection, LoRa packet assembly, power management |
| 2 | u-blox NEO-M8N GPS module | Provides position (lat/lon), speed, heading, and UTC time via UART (NMEA 0183) |
| 3 | Semtech SX1276 LoRa transceiver | Long-range (sub-GHz ISM band) wireless link to Shore Gateway |
| 4 | InvenSense MPU6050 (6-axis IMU) | Accelerometer + gyroscope for motion/orientation monitoring and capsize/fall detection |
| 5 | SOS push button | Manual emergency trigger, momentary, normally-open, panel-mount, IP67 rated |
| 6 | Piezo buzzer (5V, ~85 dB) | Audible alert for SOS confirmation, low battery, GPS fix loss |
| 7 | Status LEDs (×4) | Power, GPS Fix, LoRa Activity, SOS/Alert indicators |
| 8 | Li-Ion 18650 battery (3.7V, 3200 mAh) | Primary power source |
| 9 | TP4056 USB-C charging module with protection | Battery charging and protection circuitry |
| 10 | AMS1117-3.3 / MCP1700 LDO regulator | 3.3V rail for ESP32, GPS, LoRa, IMU |

### Functional Summary

- The ESP32 boots, initializes UART (GPS), SPI (LoRa), I2C (IMU), and GPIO (button, buzzer, LEDs).
- GPS data is parsed continuously; position/speed/heading are appended to outgoing telemetry packets.
- IMU data is sampled at 10–20 Hz; a rolling-window algorithm flags abnormal acceleration/orientation changes (free-fall, sudden tilt > 60°, sustained capsize orientation).
- Telemetry packets (position, motion summary, battery level, anomaly flags) are transmitted via LoRa every 10–30 seconds in normal operation.
- Pressing the SOS button immediately triggers a high-priority LoRa burst transmission (repeated 3× with short delay for reliability), activates the buzzer in a distinct pattern, and lights the red SOS LED.
- The device enters light-sleep between transmission cycles to extend battery life, waking on timer or GPIO interrupt (SOS button / IMU interrupt pin if used).

## 2. Pin Mapping

### ESP32-WROOM-32 Pin Assignment

| ESP32 Pin (GPIO) | Connected To | Signal | Notes |
|---|---|---|---|
| GPIO1 (TX0) | — | Reserved (USB Serial/Debug) | Used for programming/debug UART |
| GPIO3 (RX0) | — | Reserved (USB Serial/Debug) | Used for programming/debug UART |
| GPIO16 (RX2) | NEO-M8N TX | GPS UART RX | UART2, 9600 baud default |
| GPIO17 (TX2) | NEO-M8N RX | GPS UART TX | UART2 (optional, for config commands) |
| GPIO18 | SX1276 SCK | SPI Clock | VSPI |
| GPIO19 | SX1276 MISO | SPI MISO | VSPI |
| GPIO23 | SX1276 MOSI | SPI MOSI | VSPI |
| GPIO5 | SX1276 NSS (CS) | SPI Chip Select | Active low |
| GPIO14 | SX1276 RST | LoRa Reset | Active low pulse to reset module |
| GPIO26 | SX1276 DIO0 | LoRa IRQ (TX/RX done) | Interrupt input |
| GPIO27 | SX1276 DIO1 | LoRa IRQ (optional, RX timeout) | Interrupt input (optional) |
| GPIO21 (SDA) | MPU6050 SDA | I2C Data | I2C address 0x68 |
| GPIO22 (SCL) | MPU6050 SCL | I2C Clock | 400 kHz fast mode |
| GPIO4 | MPU6050 INT | Motion interrupt (optional) | Wake-on-motion |
| GPIO35 | SOS Button | Digital input | Active-low, internal pull-up enabled, RTC GPIO (can wake from deep sleep) |
| GPIO25 | Buzzer driver (via NPN transistor) | Digital output | PWM capable for tone generation |
| GPIO13 | Status LED — Power (Green) | Digital output | Through 330Ω resistor |
| GPIO12 | Status LED — GPS Fix (Blue) | Digital output | Through 330Ω resistor |
| GPIO15 | Status LED — LoRa TX (Yellow) | Digital output | Through 330Ω resistor |
| GPIO2 | Status LED — SOS/Alert (Red) | Digital output | Through 330Ω resistor; also onboard ESP32 LED pin |
| GPIO34 (ADC1_CH6) | Battery voltage sense | Analog input | Through 2:1 resistor divider from battery+ |
| GPIO33 | Charge status (TP4056 CHRG/STDBY, optional) | Digital input | Pull-up, reads charger LED logic output |
| EN | TP4056 / Power switch | Enable/Reset | Tied to power rail switching circuit |
| 3V3 | All 3.3V peripherals VCC | Power rail | From LDO output |
| GND | Common ground | Ground | Star ground topology recommended |

### SX1276 Module Pinout (typical breakout, e.g., RA-02/RFM95)

| SX1276 Pin | ESP32 Connection |
|---|---|
| VCC | 3.3V |
| GND | GND |
| SCK | GPIO18 |
| MISO | GPIO19 |
| MOSI | GPIO23 |
| NSS | GPIO5 |
| RST | GPIO14 |
| DIO0 | GPIO26 |
| DIO1 | GPIO27 (optional) |
| ANT | 50Ω antenna trace to SMA connector |

### NEO-M8N GPS Pinout

| NEO-M8N Pin | ESP32 Connection |
|---|---|
| VCC | 3.3V (module has onboard regulator if 5V variant) |
| GND | GND |
| TX | GPIO16 (RX2) |
| RX | GPIO17 (TX2) |
| PPS | Unused (optional future use) |

### MPU6050 Pinout

| MPU6050 Pin | ESP32 Connection |
|---|---|
| VCC | 3.3V |
| GND | GND |
| SCL | GPIO22 |
| SDA | GPIO21 |
| INT | GPIO4 (optional) |
| AD0 | GND (sets I2C address to 0x68) |

## 3. Schematic Description

### Sheet 1 — Power Supply

- USB-C connector (USB 2.0, power-only pins CC1/CC2 terminated with 5.1kΩ resistors to GND for default 5V/500mA-3A profile per USB-PD pull-down convention) feeds VBUS into TP4056 charging module input (VIN).
- TP4056 module (with integrated MCP73831-equivalent or dedicated TP4056 IC, plus DW01A + FS8205A protection IC) charges the 3.7V Li-Ion 18650 cell connected at BAT+/BAT-.
- TP4056 OUT (battery output, protected) feeds into an AMS1117-3.3 LDO regulator: VIN pin to battery+ (via power switch), 10µF input capacitor, 22µF output capacitor, GND common.
- Regulator 3.3V output (VOUT) distributes to a power rail with 100nF decoupling capacitors placed at each IC's VCC pin.
- A SPDT slide switch is placed between battery+ and the LDO input for manual power on/off.
- A resistor divider (100kΩ / 100kΩ) from battery+ to GND, with center tap to GPIO34, allows battery voltage monitoring (divides 4.2V max down to 2.1V, within ESP32 ADC range).

### Sheet 2 — ESP32 Core

- ESP32-WROOM-32 module placed centrally.
- EN pin pulled high via 10kΩ resistor to 3.3V with 100nF capacitor to GND (standard reset debounce).
- Boot mode strapping: GPIO0 pulled high via 10kΩ (normal boot), with tactile button to GND for manual flash-mode entry (optional, can be jumper-only for production).
- 3.3V and GND planes connected to module VCC/GND pins (multiple GND pins per WROOM-32 datasheet, all connected).
- Onboard antenna PCB trace clearance maintained per WROOM-32 module footprint guidelines (no copper/components within keep-out zone).

### Sheet 3 — LoRa (SX1276) Section

- SX1276 breakout module connected via SPI (described in pin mapping).
- 50Ω microstrip trace from SX1276 ANT pad to a u.FL connector or SMA edge connector, allowing external antenna attachment (helical or whip antenna tuned to 433/868/915 MHz depending on regional regulation).
- RST line includes a 100nF capacitor to GND for power-on reset stability (optional, depending on module).
- DIO0/DIO1 lines pulled with no resistor (push-pull outputs from SX1276); connected directly to ESP32 GPIO with short traces (<5 cm) to minimize noise pickup.

### Sheet 4 — Sensors & GPS

- NEO-M8N module connected via UART2 as described; module's onboard antenna or external active patch antenna via U.FL connector.
- Backup battery pin (V_BCKP) on NEO-M8N connected to a small 3V coin cell (CR1220) holder for faster GPS fix retention (optional but recommended for "warm start" performance).
- MPU6050 breakout connected via I2C with 4.7kΩ pull-up resistors on SDA/SCL to 3.3V (if not already present on breakout module).

### Sheet 5 — User Interface (SOS, Buzzer, LEDs)

- SOS button: one terminal to GPIO35, other terminal to GND. Internal pull-up enabled in firmware (GPIO35 supports input-only with internal pull-up via software on ESP32, verify pull-up availability — if GPIO35 lacks internal pull-up on given revision, add external 10kΩ pull-up to 3.3V).
- Buzzer driver: GPIO25 → 1kΩ base resistor → NPN transistor (2N2222 or BC547) base; transistor collector to buzzer negative terminal, buzzer positive to 3.3V/5V (depending on buzzer rating); transistor emitter to GND; flyback diode (1N4148) across buzzer terminals if buzzer is inductive/electromagnetic type.
- Each status LED: GPIO → 330Ω resistor → LED anode; LED cathode → GND.

## 4. PCB Layout Description

### Board Specifications

- **Form factor:** Single-sided component placement, 2-layer PCB (top: signal + components, bottom: ground plane + power traces)
- **Dimensions:** 80 mm × 60 mm (fits within enclosure internal cavity, see enclosure design)
- **Thickness:** 1.6 mm, FR-4, 1 oz copper
- **Surface finish:** HASL (lead-free) for cost efficiency

### Layout Zones

1. **Power Zone (bottom-left corner):** USB-C connector placed at board edge for external access; TP4056 charging circuit and battery connector (JST-PH 2-pin) placed adjacent. LDO regulator placed close to ESP32 power input to minimize trace length.
2. **MCU Zone (center):** ESP32-WROOM-32 module placed centrally with its antenna section oriented toward the board edge, with a copper-free keep-out zone (no ground plane, no traces, no components) underneath and around the module's PCB antenna per Espressif's reference layout guidelines.
3. **RF Zone (top-right corner):** SX1276 LoRa module placed near board edge with controlled-impedance 50Ω trace to SMA/u.FL connector, kept away from ESP32 antenna zone (minimum 15mm separation) to reduce mutual RF interference.
4. **GPS Zone (top-left corner):** NEO-M8N module placed with ground plane cutout beneath its antenna section (if using patch antenna on module); positioned away from SX1276 and ESP32 RF sections to minimize cross-coupling.
5. **Sensor/IO Zone (bottom-right):** MPU6050 placed flat, oriented to match the boat's reference axes (X-axis aligned with bow-stern direction) for accurate orientation sensing. SOS button header, buzzer driver circuit, and status LED positions broken out to board edges for connection to enclosure-mounted panel components via short wire harnesses (JST-XH connectors recommended).

### Ground & Power Planes

- Bottom layer primarily a solid ground plane, with cutouts only beneath RF antenna sections (ESP32 module, GPS antenna, SX1276 if using onboard chip antenna).
- 3.3V power distributed via a wide top-layer trace (≥1mm) with star topology from LDO output, supplemented by stitching vias to bottom-layer ground for thermal/EMI management.
- Decoupling capacitors (100nF) placed within 2mm of each IC's VCC pin; bulk capacitors (10–22µF) near LDO output and battery input.

### Connectors (Edge-Mounted)

- USB-C connector: board edge, accessible through enclosure cutout with gasket.
- SMA/u.FL for LoRa antenna: board edge, routed to external waterproof antenna mount.
- GPS antenna connector (if external): board edge or top-mounted u.FL with cable to enclosure-top patch antenna.
- JST-PH battery connector: internal, positioned near battery compartment.
- JST-XH headers (×3–4): for SOS button, buzzer, and LED harnesses routed to enclosure panel.

## 5. Power Design

### Power Architecture

```
USB-C (5V) → TP4056 Charger → 18650 Li-Ion (3.7V nominal, 4.2V max)
                                      │
                                      ▼
                          Power Switch (SPDT)
                                      │
                                      ▼
                          AMS1117-3.3 LDO (3.3V)
                                      │
                    ┌─────────┬───────┴────────┬──────────┐
                    ▼         ▼                ▼          ▼
                 ESP32     NEO-M8N          SX1276     MPU6050
              (80-260mA)  (~45mA active)  (TX:120mA   (~4mA)
                                            RX:12mA)
```

### Charging Specifications

- **Input:** USB-C, 5V / up to 1A (TP4056 default charge current set via R_PROG resistor; recommend 1A for 3200mAh cell at 0.3C rate)
- **Charge termination:** TP4056 terminates at 4.2V ±1% with C/10 cutoff current detection
- **Protection:** Integrated DW01A + FS8205A provides over-voltage, over-current, over-discharge (cutoff ~2.4V), and short-circuit protection

### Regulation

- **LDO selection:** AMS1117-3.3 (dropout ~1.1V at 800mA; battery range 3.0V–4.2V comfortably supports 3.3V output)
- **Alternative for efficiency:** A buck converter (e.g., TPS62203 or MP2307-based module) can replace the LDO to improve efficiency from ~60-70% (LDO, depending on battery voltage) to >90%, extending battery life — recommended for production revision

### Estimated Current Draw by Mode

| Mode | ESP32 | GPS | LoRa | IMU | Total (approx.) |
|---|---|---|---|---|---|
| Active TX (LoRa burst) | 160 mA | 45 mA | 120 mA | 4 mA | ~330 mA |
| Idle (sensors active, no TX) | 80 mA | 45 mA | 12 mA (RX) | 4 mA | ~140 mA |
| Light sleep (periodic wake) | 1–10 mA | 15 mA (backup) | 0.2 µA | 4 mA (or 0 if powered off) | ~20–30 mA |
| Deep sleep (SOS-only wake) | 10 µA | 0 (powered down) | 0.2 µA | 0 (powered down via MOSFET) | ~0.05 mA |

(Detailed battery life calculations are provided in `hardware/documentation/power_budget.md`.)

## 6. Manufacturing Notes

1. **PCB Fabrication:** 2-layer FR-4, 1.6mm thickness, HASL finish, minimum trace/space 6/6 mil (achievable by all standard hackathon-budget PCB houses, e.g., JLCPCB, PCBWay).
2. **Assembly:** Mixed SMD + THT. ESP32-WROOM-32, SX1276 breakout, and NEO-M8N are recommended as pre-certified breakout modules (soldered via castellated edge pads or header pins) rather than bare ICs, to reduce assembly complexity and avoid RF certification overhead for a hackathon timeline.
3. **Antenna Handling:** Use externally-mounted, waterproof whip antennas for both LoRa (tuned to regional ISM band — 865-867 MHz for India per WPC de-licensed band) and GPS (active patch antenna with LNA), connected via u.FL-to-SMA pigtails passing through waterproof cable glands in the enclosure.
4. **Conformal Coating:** Apply acrylic conformal coating (e.g., MG Chemicals 419D) over the assembled PCB (excluding connectors and antenna ports) to protect against humidity and salt spray — critical for marine deployment.
5. **Battery Mounting:** Use an 18650 holder with spring contacts, secured with adhesive/screws to the enclosure base; battery wiring through JST-PH connector for easy field replacement.
6. **Testing Jig:** Recommend a simple bed-of-nails or pogo-pin test fixture for post-assembly verification of 3.3V rail, GPS UART activity (TX pin toggling), LoRa SPI communication (read SX1276 version register = 0x12), and I2C ACK from MPU6050 (WHO_AM_I register = 0x68).
7. **Firmware Provisioning:** Each unit programmed with a unique Device ID (stored in ESP32 NVS/EEPROM) during final test, used as the LoRa packet identifier for multi-boat deployments.
