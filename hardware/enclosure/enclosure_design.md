# Ocean Guardian AI — Enclosure Design

## 1. Overview

The Boat Safety Unit (BSU) enclosure must withstand continuous exposure to salt water spray, rain, direct sunlight (UV), vibration from boat engines/waves, and occasional full submersion (e.g., if knocked overboard). The Shore Gateway (SGW) enclosure has reduced environmental requirements (typically sheltered installation) but still benefits from dust/splash protection.

---

## 2. Boat Safety Unit (BSU) Enclosure

### 2.1 Waterproof Rating Target

- **Target rating: IP68** (dust-tight, protected against continuous submersion up to 1m for 30 minutes)
- Achieved through: sealed gasket-based enclosure, cable glands for all external connections, potting/conformal coating on PCB as secondary protection

### 2.2 Dimensions

| Parameter | Dimension |
|---|---|
| External dimensions (L × W × H) | 120 mm × 90 mm × 45 mm |
| Internal cavity (L × W × H) | 110 mm × 80 mm × 38 mm |
| Wall thickness | 3 mm |
| PCB footprint clearance | 80 mm × 60 mm (PCB) + 5mm margin on all sides |
| Battery compartment | 70 mm × 20 mm × 20 mm (for single 18650 cell with holder) |
| Lid thickness | 4 mm (with integrated gasket channel) |

### 2.3 Materials

| Part | Material | Justification |
|---|---|---|
| Main enclosure body | ABS plastic (UV-stabilized) or Polycarbonate | Durable, impact-resistant, cost-effective, available in marine-grade UV-resistant grades |
| Lid/cover | Same as body, with recessed gasket channel | Material consistency for thermal expansion matching |
| Gasket | Closed-cell EPDM or silicone rubber, 3mm cross-section | Excellent water sealing, resistant to UV/ozone/saltwater degradation |
| Cable glands (×3-4) | Nylon, IP68-rated, M12 size | For LoRa antenna cable, GPS antenna cable, USB-C charging port access, and external SOS button/buzzer wiring (if externally mounted) |
| Fasteners | Stainless steel (A2/304 grade), M3 screws | Corrosion resistance for marine environment |
| External antenna mounts | Polycarbonate base with O-ring seal, SMA bulkhead connectors (nickel-plated) | Weatherproof RF connections |
| Internal mounting standoffs | M3 brass heat-set inserts (for ABS) or molded bosses (for injection-molded PC) | Secure PCB mounting without screw pull-out over time |

### 2.4 3D Printing Considerations (Hackathon Prototype)

For rapid prototyping at hackathon scale, the enclosure can be 3D printed:

- **Material:** PETG (better water/UV resistance than PLA, easier to print than ASA/ABS)
- **Wall thickness:** Increase to 3.5–4mm for adequate sealing surface and structural rigidity
- **Print orientation:** Body printed with the gasket channel face-up for clean dimensional accuracy
- **Post-processing:** Light sanding of gasket channel surfaces; application of a thin layer of silicone sealant in addition to the gasket for hackathon-grade waterproofing (acknowledging that FDM-printed parts are inherently more porous than injection-molded parts)
- **Alternative:** Use an off-the-shelf IP67/IP68 ABS junction box (widely available, e.g., 120x90x45mm "waterproof project box") and CNC/drill custom cutouts for connectors — significantly reduces risk of leak paths compared to a fully custom-printed enclosure

### 2.5 Mounting Structure

- **Boat mounting:** Two L-shaped stainless steel brackets bolted to the enclosure's external base via threaded inserts, allowing the unit to be securely mounted to the boat's gunwale, dashboard, or deck using stainless M5 bolts/wing nuts (for tool-free removal by fishermen)
- **Orientation marking:** A printed/embossed arrow on the enclosure top indicates the required forward-facing orientation, ensuring the MPU6050's axes align correctly with the boat's bow-stern and port-starboard directions for accurate capsize detection
- **Antenna mounting:** LoRa whip antenna mounted vertically via a bulkhead SMA connector on the enclosure's top face; GPS active antenna mounted on the enclosure's top face (facing sky) via a separate u.FL-to-SMA bulkhead or a dedicated GPS antenna puck mount with cable gland
- **SOS button mounting:** Panel-mounted IP67 SOS button installed on the enclosure's front face (most accessible to crew), wired internally via a short JST-XH harness to the PCB; the button's own panel-mount design provides the primary waterproof seal at this penetration point
- **Buzzer placement:** Mounted internally near a series of small drilled weep-holes (1-2mm, angled downward to prevent water ingress) covered with a thin acoustically-transparent waterproof membrane (e.g., Gore-Tex acoustic vent or similar PTFE membrane patch) to allow sound to escape while maintaining the IP68 rating
- **Status LED visibility:** LEDs mounted directly beneath the enclosure lid, with the lid material in that region either: (a) using clear/translucent polycarbonate inserts (if 3D printing with multi-material capability), or (b) drilled holes fitted with clear epoxy-filled light pipes for waterproof light transmission

### 2.6 Internal Layout

```
┌─────────────────────────────────────────────────┐
│  TOP VIEW (Lid removed)                          │
│                                                   │
│  [GPS Antenna     ┌─────────────────────┐        │
│   Bulkhead]       │                     │        │
│                   │   Main PCB          │  [LoRa │
│  [Status LED      │   (80x60mm)         │   Ant. │
│   Window]         │                     │  Bulk- │
│                   └─────────────────────┘  head] │
│                                                   │
│  ┌──────────────┐         ┌─────────────────┐    │
│  │ 18650 Battery │        │ USB-C Cable Gland│    │
│  │  + Holder     │        │ (charging access)│    │
│  └──────────────┘         └─────────────────┘    │
│                                                   │
│  [SOS Button - front edge, panel mount]          │
│  [Buzzer - mounted near weep-hole vent, rear]    │
└─────────────────────────────────────────────────┘
```

### 2.7 Sealing & Assembly Notes

- Lid secured with 6× M3 stainless screws around the perimeter, compressing the EPDM gasket into the channel
- All cable gland penetrations tightened to manufacturer torque spec to ensure proper compression seal
- A small amount of silica gel desiccant packet placed inside the enclosure to absorb residual humidity from assembly
- Pressure-equalizing valve (optional, Gore-Tex vent) can be added if internal/external temperature differentials cause condensation issues during prolonged sun exposure

---

## 3. Shore Gateway (SGW) Enclosure

### 3.1 Waterproof Rating Target

- **Target rating: IP54** (protected against dust and splashing water — adequate for sheltered shore installations such as harbor offices or covered porches)

### 3.2 Dimensions

| Parameter | Dimension |
|---|---|
| External dimensions (L × W × H) | 100 mm × 68 mm × 50 mm |
| Internal cavity | 90 mm × 58 mm × 42 mm |
| Wall thickness | 2.5 mm |

### 3.3 Materials

- **Body/Lid:** Standard ABS junction box (off-the-shelf, widely available)
- **Gasket:** Foam rubber gasket (included with most standard ABS junction boxes)
- **Cable entry:** Single cable gland or grommet for the LoRa antenna SMA bulkhead; USB-C cable routed through a grommeted cutout

### 3.4 Mounting Structure

- **Wall mounting:** Two keyhole-shaped mounting tabs molded/printed on the rear face of the enclosure, allowing it to be hung on screws driven into a wall
- **Antenna mounting:** SMA bulkhead connector on the top face for the external fiberglass omnidirectional antenna, ideally with a short pigtail allowing the antenna itself to be mounted higher (e.g., on a mast or roof edge) for maximum range
- **LED visibility window:** Clear acrylic insert or drilled+epoxy-filled light pipes on the front face for the three status LEDs

### 3.5 Assembly Notes

- PCB mounted on standoffs (M3) molded into the enclosure base
- USB-C cable enters through a rubber grommet on the side face, connecting to the host PC/Raspberry Pi
- No special humidity protection required given indoor/sheltered installation, but conformal coating on the PCB is still recommended as a low-cost precaution

---

## 4. General Assembly Notes (Both Units)

1. Apply conformal coating to all PCBs **before** final enclosure assembly (allow 24-hour cure time).
2. Test-fit all cable glands and connectors **before** applying any sealant — verify clearances against the 3D-printed or off-the-shelf enclosure tolerances.
3. For the BSU, perform a **water immersion test** (submerge sealed, powered-off unit in a bucket of water for 10 minutes) before field deployment to verify seal integrity.
4. Label each unit's exterior with its unique Device ID (corresponding to the LoRa packet identifier) using a UV-resistant label or engraving, for field identification and maintenance tracking.
5. Include a small clear instruction label near the SOS button: "PRESS AND HOLD FOR EMERGENCY — Releases distress signal with GPS location."
