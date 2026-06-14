# Shore Gateway (SGW) — Hardware Design

## 1. Hardware Description

The Shore Gateway (SGW) is a mains/USB-powered receiver unit installed at a fixed shore location (harbor office, lighthouse, coastal watchtower) to receive LoRa telemetry from all Boat Safety Units within range and relay it to a host computer or single-board computer running the AI backend.

### Core Components

| # | Component | Function |
|---|------------|----------|
| 1 | ESP32 (DevKit module, e.g., ESP32-WROOM-32) | Main controller — receives LoRa packets, validates, timestamps, forwards via USB serial |
| 2 | SX1276 LoRa transceiver | Receives telemetry from Boat Units over the same RF channel/configuration |
| 3 | USB-C connector | Power input (5V) and data link (USB-CDC/Serial) to host PC/Raspberry Pi |
| 4 | Status LEDs (×3) | Power, LoRa RX activity, Host Link/Heartbeat |

### Functional Summary

- The SGW continuously listens on the configured LoRa frequency/spreading factor in receive mode.
- On packet reception, the ESP32 reads the payload from SX1276 via SPI, validates the CRC, appends a local timestamp and RSSI/SNR metadata.
- The packet is converted to a JSON-formatted line and sent over USB-C (USB-CDC virtual serial port, 115200 baud) to the connected host.
- A heartbeat LED blinks periodically to confirm the gateway firmware is running; a separate LED flashes on each successful LoRa reception; a third LED indicates active USB host connection (DTR signal detected).
- The gateway is designed to be powered continuously (wall adapter, PoE-to-USB adapter, or solar+battery shore power setup) since it does not require battery optimization like the boat unit.

## 2. Schematic Description

### Sheet 1 — Power

- USB-C connector (5V/up to 1A) provides power directly to the board.
- CC1/CC2 pins terminated with 5.1kΩ resistors to GND for default USB power profile negotiation.
- 5V rail routed to an AMS1117-3.3 LDO regulator (or the ESP32 dev module's onboard regulator, if using a complete ESP32 DevKit board — in which case the 5V is fed to the module's 5V/VIN pin directly).
- 3.3V output distributed to SX1276 and status LED circuitry; ESP32 module's own onboard regulator handles its internal 3.3V needs if a DevKit board is used.
- 100nF decoupling capacitors at each IC VCC pin; 10µF bulk capacitor at LDO output.

### Sheet 2 — ESP32 Core

- ESP32-WROOM-32 module (or complete DevKit-style board) with USB-to-UART bridge (CP2102/CH340) for programming and serial communication — if using a DevKit board, this is onboard; if using a bare module, an external USB-UART bridge IC must be added.
- EN pin pulled high via 10kΩ resistor with 100nF capacitor to GND for reset stability.
- GPIO0 pulled high via 10kΩ for normal boot mode; tactile switch to GND for flash mode (optional for production).

### Sheet 3 — LoRa (SX1276) Section

- SX1276 module connected via SPI:

| SX1276 Pin | ESP32 GPIO |
|---|---|
| VCC | 3.3V |
| GND | GND |
| SCK | GPIO18 |
| MISO | GPIO19 |
| MOSI | GPIO23 |
| NSS | GPIO5 |
| RST | GPIO14 |
| DIO0 | GPIO26 |
| DIO1 | GPIO27 |
| ANT | 50Ω trace to SMA connector |

- Identical SPI configuration to the Boat Unit to ensure firmware/library compatibility (same RadioHead/LoRa library configuration, differing only in TX/RX role and packet handling logic).
- SMA connector mounted at board edge for external antenna (recommend a higher-gain fiberglass omnidirectional antenna, 5–9 dBi, mounted at elevation for maximum range).

### Sheet 4 — Status LEDs

| Function | ESP32 GPIO | LED Color |
|---|---|---|
| Power/Heartbeat | GPIO2 | Green |
| LoRa RX Activity | GPIO15 | Yellow |
| Host Link (USB DTR) | GPIO13 | Blue |

- Each LED: GPIO → 330Ω resistor → LED anode → LED cathode → GND.

## 3. PCB Layout Description

### Board Specifications

- **Form factor:** 2-layer PCB, 1.6mm FR-4, HASL finish
- **Dimensions:** 70 mm × 50 mm (compact, fits a small wall-mount or desktop enclosure)
- **Mounting:** 4× M3 mounting holes at corners (3mm diameter, 3mm edge clearance)

### Layout Zones

1. **Power/USB Zone (left edge):** USB-C connector at board edge for easy cable access; if a discrete LDO is used, place it adjacent with input/output bulk capacitors.
2. **MCU Zone (center):** ESP32-WROOM-32 module or DevKit board placed centrally; if using a bare WROOM-32 module, maintain the antenna keep-out zone per Espressif reference design (no copper, ground plane cutout, or components beneath/around the module's integrated PCB antenna).
3. **RF Zone (right edge):** SX1276 module placed near the board edge with a 50Ω controlled-impedance microstrip trace to the SMA antenna connector, mounted on the opposite edge from the ESP32's antenna section to minimize RF coupling (minimum 15mm separation recommended).
4. **Indicator Zone (front edge):** Three status LEDs placed along the front-facing edge of the board for visibility through an enclosure window/light-pipe, with associated resistors placed adjacent.

### Ground & Power Planes

- Bottom layer: solid ground plane with cutout beneath ESP32 module's antenna section and beneath the SX1276's antenna trace if using a chip-antenna variant.
- 3.3V trace width ≥ 0.8mm for the LoRa module's supply line (SX1276 TX current can spike up to 120mA).
- Via stitching around the RF zone perimeter to improve ground continuity and reduce EMI radiation.

### Connectors

- USB-C: board edge, for power + serial data to host.
- SMA: board edge, for external LoRa antenna.
- Optional: 4-pin header (3.3V, GND, RX, TX) for direct UART connection to a host SBC (e.g., Raspberry Pi GPIO UART) as an alternative to USB, useful for headless deployments.

### Enclosure Integration

- The SGW PCB is intended for a simple wall-mountable enclosure (IP54 sufficient, since it is typically installed indoors or under shelter at the shore station), with cable glands for the antenna cable and USB cable, and a transparent window for the status LED indicators.
