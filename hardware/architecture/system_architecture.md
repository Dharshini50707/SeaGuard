# Ocean Guardian AI — System Architecture

## 1. System Overview

Ocean Guardian AI is an AI-powered predictive safety and emergency response system designed for small-scale fishermen operating in coastal and near-shore waters. The system consists of two primary hardware nodes:

1. **Boat Safety Unit (BSU)** — A ruggedized, waterproof, battery-powered device installed on each fishing vessel. It continuously monitors vessel motion, GPS position, and crew-triggered SOS events, transmitting telemetry over a long-range LoRa link to shore.
2. **Shore Gateway (SGW)** — A shore-based receiver unit installed at a harbor, lighthouse, or coastal control station. It receives LoRa packets from all boats within range, decodes them, and forwards data via USB-C/serial to a host computer or single-board computer (e.g., Raspberry Pi) running the AI prediction and emergency response backend.

The system is designed for low-cost mass deployment (target unit cost under ₹3,500 per Boat Unit), long battery autonomy (5+ days on a single charge), and robust operation in harsh marine environments (salt spray, humidity, vibration).

Key safety features:
- Automatic capsize/distress detection via accelerometer/gyroscope anomaly analysis (on-device pre-filtering, AI inference at shore/cloud)
- Manual SOS trigger with audible/visual confirmation
- Continuous GPS tracking with periodic position beacons
- Long-range (up to 8–12 km line-of-sight) LoRa communication, independent of cellular coverage
- Local buzzer and LED alerts for crew situational awareness

## 2. Block Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    BOAT SAFETY UNIT (BSU)                     │
│                                                                │
│  ┌──────────┐   ┌──────────────┐   ┌──────────────┐          │
│  │ NEO-M8N  │──>│              │<──│   MPU6050    │          │
│  │   GPS    │   │              │   │ (Accel/Gyro) │          │
│  └──────────┘   │              │   └──────────────┘          │
│                  │  ESP32-WROOM │                             │
│  ┌──────────┐   │     -32      │   ┌──────────────┐          │
│  │SOS Button│──>│  (Main MCU)  │──>│  Buzzer +    │          │
│  └──────────┘   │              │   │  Status LEDs │          │
│                  │              │   └──────────────┘          │
│                  └──────┬───────┘                             │
│                         │ SPI                                 │
│                  ┌──────▼───────┐                             │
│                  │  SX1276 LoRa │                             │
│                  │   Transceiver│                             │
│                  └──────┬───────┘                             │
│                         │ RF (433/868/915 MHz)                │
│  ┌──────────┐   ┌───────▼──────┐                             │
│  │ Li-Ion   │──>│  Power Mgmt  │                             │
│  │ Battery  │   │ (Charge/Boost│                             │
│  │ 3.7V     │<──│  /Protection)│<── USB-C Input               │
│  └──────────┘   └──────────────┘                             │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ LoRa RF Link (long range)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    SHORE GATEWAY (SGW)                        │
│                                                                │
│                  ┌──────────────┐   ┌──────────────┐          │
│                  │  SX1276 LoRa │──>│   ESP32      │          │
│                  │   Transceiver│   │  (Main MCU)  │          │
│                  └──────────────┘   └──────┬───────┘          │
│                                             │                  │
│                  ┌──────────────┐   ┌──────▼───────┐          │
│                  │ Status LEDs  │<──│   USB-C      │──> Host PC/│
│                  └──────────────┘   │   (Serial)   │   Raspberry│
│                                      └──────────────┘   Pi (AI  │
│                                                          Backend)│
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
              ┌─────────────────────────┐
              │  AI Prediction Engine    │
              │ (Anomaly detection,      │
              │  capsize prediction,     │
              │  emergency dispatch)     │
              └─────────────────────────┘
```

## 3. Data Flow Diagram

```
[Sensors on BSU]
   GPS (lat, lon, speed, heading, time)
   MPU6050 (ax, ay, az, gx, gy, gz)
   SOS Button (digital state)
        │
        ▼
[ESP32 Data Aggregation]
   - Sample sensors at fixed intervals (GPS: 1 Hz, IMU: 10 Hz)
   - Run on-device pre-filter (rolling variance of accel for
     fall/capsize heuristic)
   - Assemble compact telemetry packet (binary, ~32 bytes)
        │
        ▼
[Packet Structure]
   [Header][Device ID][Timestamp][Lat][Lon][Speed][Heading]
   [AccelMag][GyroMag][SOS Flag][AnomalyFlag][CRC]
        │
        ▼  (LoRa transmission, every 10–30 s, SOS = immediate)
[SX1276 @ BSU] ───── RF Channel ─────> [SX1276 @ SGW]
        │
        ▼
[ESP32 @ SGW]
   - Validate CRC
   - Tag with Gateway timestamp & RSSI/SNR
   - Forward as JSON/CSV over USB-C serial (115200 baud)
        │
        ▼
[Host AI Backend]
   - Stores telemetry in time-series DB
   - Runs ML model (LSTM/Random Forest) for anomaly &
     capsize-risk prediction using historical + live data
   - Triggers alerts: SMS/App notification to coast guard,
     family contacts, nearby vessels
        │
        ▼
[Emergency Response Dispatch]
   - Coordinates with local rescue services
   - Displays live boat positions on dashboard map
```

## 4. Communication Diagram

```
                BOAT UNIT 1          BOAT UNIT 2          BOAT UNIT N
                ┌─────────┐          ┌─────────┐          ┌─────────┐
                │ SX1276  │          │ SX1276  │          │ SX1276  │
                │ LoRa TX │          │ LoRa TX │   ...    │ LoRa TX │
                └────┬────┘          └────┬────┘          └────┬────┘
                     │                     │                     │
                     │   LoRa Star Topology (Sub-GHz ISM band)   │
                     │   Spreading Factor: SF7–SF10 (adaptive)   │
                     │   Bandwidth: 125 kHz                      │
                     │   TX Power: up to 17 dBm (20 mW eff.)     │
                     │   Range: 5–12 km (LOS, coastal terrain)   │
                     └─────────────┬───────────────────────────┘
                                    ▼
                         ┌────────────────────┐
                         │   SHORE GATEWAY     │
                         │   SX1276 LoRa RX    │
                         │   (single channel,  │
                         │   listens on shared │
                         │   freq, TDMA-style  │
                         │   slotting by       │
                         │   Device ID)        │
                         └─────────┬───────────┘
                                    │ USB-C (UART/CDC, 115200 baud)
                                    ▼
                         ┌────────────────────┐
                         │  Host PC / Raspberry│
                         │  Pi (AI Backend +   │
                         │  Internet uplink:   │
                         │  Wi-Fi/4G for cloud │
                         │  sync & dispatch)   │
                         └────────────────────┘

Note: Multiple Shore Gateways can be deployed along a coastline
and their data aggregated centrally to extend total coverage area.
```

## 5. Power Flow Diagram

```
BOAT SAFETY UNIT (BSU):

[USB-C 5V Input] ──> [TP4056 Li-Ion Charger IC]
                            │
                            ▼
                   [3.7V Li-Ion Battery, 3000–3500 mAh]
                            │
                            ▼
                   [Battery Protection Circuit
                    (over-discharge/over-current/
                     short-circuit, integrated in
                     charger module or separate IC)]
                            │
                            ▼
              [3.3V Buck/LDO Regulator (e.g., AMS1117-3.3
               or MCP1700, 3.3V @ up to 800 mA)]
                            │
        ┌──────────┬────────┴─────────┬──────────────┐
        ▼          ▼                  ▼              ▼
   ESP32-WROOM   NEO-M8N GPS      SX1276 LoRa     MPU6050 + 
   -32 (3.3V,    (3.3V, ~45mA     (3.3V, TX peak  Peripherals
   80–260mA      active)          ~120mA, RX      (SOS button,
   active,       ~15mA STBY       ~12mA)          buzzer 3-5V
   ~10µA deep                                     via MOSFET
   sleep)                                         switch, LEDs)


SHORE GATEWAY (SGW): (USB-C powered, mains-backed)

[USB-C 5V Input, wall adapter / power bank]
                            │
                            ▼
              [3.3V Buck Regulator (AMS1117-3.3 / similar,
               5V to 3.3V @ 1A)]
                            │
        ┌──────────┬────────┴─────────┐
        ▼          ▼                  ▼
     ESP32       SX1276 LoRa      Status LEDs
   (3.3V)        (3.3V)           (3.3V via
                                   resistor)
```

## 6. Component Interaction Diagram

```
                         ┌────────────────────────┐
                         │     ESP32-WROOM-32      │
                         │  (Dual-core, 240 MHz,   │
                         │   Wi-Fi/BT, 4MB Flash)  │
                         └─────────────────────────┘
        UART1 (TX/RX)│         │SPI (VSPI)        │GPIO/ADC/I2C
                     │         │                  │
        ┌────────────▼──┐  ┌───▼─────────┐  ┌─────▼──────────────┐
        │   NEO-M8N GPS  │  │ SX1276 LoRa │  │  I2C Bus (MPU6050)  │
        │  (9600 baud,   │  │ (SCK/MISO/  │  │  + GPIO (SOS Btn,   │
        │   NMEA 0183)   │  │ MOSI/CS/    │  │  Buzzer via MOSFET, │
        │                │  │ RST/IRQ)    │  │  Status LEDs)       │
        └────────────────┘  └─────────────┘  └─────────────────────┘

        Interaction Summary:
        - ESP32 polls NEO-M8N via UART for NMEA sentences (GPGGA,
          GPRMC) at 1 Hz; parses lat/lon/speed/heading.
        - ESP32 reads MPU6050 over I2C (addr 0x68) at 10–20 Hz for
          accelerometer/gyroscope data; runs lightweight anomaly
          detection (variance/threshold-based capsize heuristic).
        - SOS button (GPIO interrupt, active-low with pull-up)
          triggers immediate high-priority LoRa transmission and
          activates buzzer + red LED.
        - ESP32 packages telemetry and pushes to SX1276 over SPI for
          LoRa transmission; SX1276 DIO0 (IRQ) signals TX-done/RX-done
          to ESP32 via GPIO interrupt.
        - Status LEDs (Power/GPS Fix/LoRa TX/SOS) driven directly by
          ESP32 GPIO through current-limiting resistors.
        - Buzzer driven via NPN transistor/MOSFET switch from GPIO
          (since buzzer draws more current than GPIO can safely
          supply).
        - Power management IC (TP4056 + protection) interfaces with
          USB-C connector and Li-Ion cell; ESP32 monitors battery
          voltage via ADC through a resistor-divider for low-battery
          warning (LED + LoRa status flag).
```
