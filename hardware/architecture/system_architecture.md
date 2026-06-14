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

![alt text](shore_gateway_block_diagram.png)

## 2. Block Diagram

  ![alt text](boat_unit_block_diagram.png)

## 3. Data Flow Diagram

  ![alt text](data_flow_diagram.png)


## 4. Power Flow Diagram

   ![alt text](power_flow_diagram.png)

## 6. Component Interaction Diagram

  ![alt text](ocean_guardian_system_architecture.png)
  
```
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
