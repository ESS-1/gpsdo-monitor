# GPSDO Monitor

A zero-dependency, offline-capable **Web Serial** telemetry monitor, serial terminal, navigation viewer, and GNSS configurator for GPSDO units and standalone **ATGM336H / AT6558 (CASIC)** and **Allystar (ASBIN)** modules.

**Live App (no download required):** https://ess-1.github.io/gpsdo-monitor/

## Target Hardware & Firmware

This application is primarily designed as a companion web UI for the following GPSDO firmware projects:

- **BH3SAP GPSDO Firmware:** https://github.com/ESS-1/gpsdo-fw
- **MDO-1A GPSDO Firmware:** https://github.com/ESS-1/gpsdo-fw-mdo-1a

It can also be used directly with any standalone **ATGM336H / AT6558** or **Allystar** (Cynosure / TAU / HD series) GNSS module connected via a USB-UART adapter (or via a transparent UART passthrough / PC communication port): NMEA/CASIC/ASBIN parsing, satellite sky plot, world map, terminal, and full module configuration all work independently without GPSDO `$PGDOS` telemetry.

## Features

- **Monitor:** Live GPSDO `$PGDOS` status, frequency error (`PPB`) history chart, PWM/lock metrics, NMEA validity counters, and recent frame log.
- **Terminal:** Mixed NMEA, `$PGDOS`, TX, and binary (`CASIC` / `UBX` / `ASBIN`) packet log with protocol decoders, hex view, filters, quick command presets, and full-session streaming file recording (`Parsed text .log` or `Raw RX .bin`).
- **CASIC (ATGM) Control (`ATGM33xx / AT6558`):**
  - TCXO clock, frequency drift, and 1PPS diagnostics (`MON-VER`, `NAV-TIMEUTC`, `TIM-TP`)
  - GNSS constellations (`CFG-GNSS`), fix/output rate (`CFG-RATE`), NMEA sentence filter
  - Binary message control (`CFG-MSG`), navigation engine (`CFG-NAVX`), 1PPS time pulse (`CFG-TP`), timing/survey-in mode (`CFG-TMODE`), Flash/BBR save (`CFG-CFG`), and receiver reset (`CFG-RST`)
  - JSON configuration profile export & import onto UI with pending-change highlighting
- **Allystar Control (`ASBIN · 0xF1 0xD9`):**
  - Full ASBIN `CFG-*` configuration (`CFG-NAVSAT` multi-band mask, `CFG-PRT` 8B/20B, `CFG-MSG`, `CFG-RATE`, `CFG-ELEV`, `CFG-DOP`, `CFG-SPDHOLD`, `CFG-HEIGHT`, `CFG-SBAS`, `CFG-NMEA` / `CFG-NMEAVER`, `CFG-PPS` 15B & 5B, `CFG-SURVEY`, `CFG-FIXEDECEF`, `CFG-FIXEDLLA`, `CFG-INF`, `CFG-CFG` NVRAM Save/Load/Clear, `CFG-SIMPLERST` / `CFG-RST`)
  - Live `MON-VER`, `NAV-CLOCK`, `NAV-TIME`, `NAV-TIMEUTC`, and `NAV-SVIN` diagnostics, plus JSON profile export & import
- **Navigation:** Live coordinates, speed/heading, DOP values, world position map, SVG sky plot, and per-constellation satellite SNR/status table.
- **100% Offline & Client-Side:** No external CDNs, fonts, API calls, or backend required. All serial data stays locally in the browser.

## Usage

### Browser Requirements

Requires a Chromium-based desktop browser with **Web Serial API** support (Google Chrome, Microsoft Edge, Brave, Opera).

### Running Online

Open **https://ess-1.github.io/gpsdo-monitor/** in a supported browser, select the baud rate (default `115200`), and click **Connect**. No installation required — all serial data is processed locally in your browser.

### Running Locally

Just open `index.html` directly in your browser, select the baud rate (default `115200`), and click **Connect**.

Alternatively, if you prefer serving it over loopback HTTP (or if your browser restricts Web Serial on `file://`):

```bash
node serve-local.js
```

Then open `http://127.0.0.1:8183/`.

## License

This project is licensed under the [MIT License](LICENSE).
