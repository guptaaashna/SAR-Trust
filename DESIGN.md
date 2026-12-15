# SAR-Trust Design System

## 1. Visual Identity

SAR-Trust combines an **aerospace mission-control platform** with an **enterprise cybersecurity operations centre (SOC)**. The interface avoids generic admin templates, bright gradients, emojis, and toy styling in favor of crisp telemetry panels, hairline borders, high-contrast monospace readouts, and restrained glowing status indicators.

## 2. Color Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Deep Space Canvas | `#070B14` | Primary application background |
| Elevated Panel | `#0B1221` | Sidebar, top bar, secondary containers |
| Card Surface | `#111D30` | Telemetry cards, charts, tables |
| Cyan Accent | `#00D9FF` | Primary actions, active telemetry, orbital paths |
| Purple Accent | `#8B5CF6` | SAR fallback indicators, ML anomaly/forecast accents |
| Secure Green | `#10B981` | Nominal subsystems, verified signatures, Ground primary |
| Warning Amber | `#F59E0B` | Degradation, early warning, down-weighted SAR |
| Threat Red | `#EF4444` | Attacks, replay failures, quarantine, ABSTAIN mode |

## 3. Typography

- **Display / Headings:** `Space Grotesk` — geometric technical headings and page titles.
- **UI / Body:** `Inter` — clean, legible labels and analytical descriptions.
- **Telemetry / Crypto / IDs:** `JetBrains Mono` — timestamps, hashes, coordinates, packet JSON, and tabular metrics (`tabular-nums`).

## 4. Layout & Navigation

- **Collapsible Left Sidebar:** Custom SAR-Trust vector emblem, 8 primary navigation routes, active scenario badge, and quick collapse toggle.
- **Top Mission Bar:** UTC Mission Clock, active scenario selector, **Start / Pause / Resume / Reset** simulation controls, current operating mode pill (`GROUND` / `SAR FALLBACK` / `ABSTAIN`), and interactive Notification Centre drawer.
- **Persistent Simulation Notice:** Subtle, clear badge indicating simulated telemetry/forecasts for prototype transparency.
