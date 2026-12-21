(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const SKY_CENTER = 210;
  const SKY_RADIUS = 162;

  const SYSTEM_STYLES = {
    GPS: { prefix: "G", color: "#0f766e", shape: "circle" },
    BDS: { prefix: "B", color: "#2563eb", shape: "diamond" },
    GLONASS: { prefix: "R", color: "#c26a0c", shape: "triangle" },
    GALILEO: { prefix: "E", color: "#7c3aed", shape: "square" },
    QZSS: { prefix: "J", color: "#db2777", shape: "circle" },
    SBAS: { prefix: "S", color: "#64748b", shape: "diamond" },
    OTHER: { prefix: "?", color: "#475569", shape: "circle" }
  };

  const G = window.GnssTracker;
  const tracker = G.sharedTracker || G.createGnssTracker();

  const SAT_FILTER_STORAGE_KEY = "gpsdoSatSystemFilter";
  const FILTERABLE_SYSTEMS = ["GPS", "BDS", "GLONASS", "GALILEO", "QZSS", "SBAS"];
  const SYSTEM_DISPLAY_NAMES = {
    GPS: "GPS",
    BDS: "BDS",
    GLONASS: "GLONASS",
    GALILEO: "Galileo",
    QZSS: "QZSS",
    SBAS: "SBAS"
  };

  const elements = {
    satSummary: document.getElementById("satSummary"),
    satFilterBanner: document.getElementById("satFilterBanner"),
    satFilterBannerText: document.getElementById("satFilterBannerText"),
    satResetFilterBtn: document.getElementById("satResetFilterBtn"),
    satBody: document.getElementById("satBody"),
    skyPlot: document.getElementById("satSkyPlot"),
    inspectInfo: document.getElementById("satInspectInfo"),
    unpositionedWrap: document.getElementById("satUnpositionedWrap"),
    unpositionedList: document.getElementById("satUnpositionedList"),
    navStreamState: document.getElementById("navStreamState"),
    posLatLon: document.getElementById("navPosLatLon"),
    posCoordsDms: document.getElementById("navPosCoordsDms"),
    posAltValue: document.getElementById("navPosAltValue"),
    posAltDetail: document.getElementById("navPosAltDetail"),
    velSpeedValue: document.getElementById("navVelSpeedValue"),
    velSpeedDetail: document.getElementById("navVelSpeedDetail"),
    velEnuValue: document.getElementById("navVelEnuValue"),
    velEnuDetail: document.getElementById("navVelEnuDetail"),
    velHeadingValue: document.getElementById("navVelHeadingValue"),
    posUtcDetail: document.getElementById("navPosUtcDetail"),
    posAccValue: document.getElementById("navPosAccValue"),
    posDopDetail: document.getElementById("navPosDopDetail"),
    worldMap: document.getElementById("navWorldMap"),
    worldMapCaption: document.getElementById("navMapCaption"),
    openGoogleMapsLink: document.getElementById("navOpenGoogleMapsLink"),
    navigationTab: document.getElementById("navigationTab")
  };

  function loadSatFilter() {
    try {
      const raw = window.localStorage?.getItem(SAT_FILTER_STORAGE_KEY);
      if (!raw || raw === "ALL") return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      const valid = parsed.filter((item) => FILTERABLE_SYSTEMS.includes(item));
      if (valid.length === 0 || valid.length >= FILTERABLE_SYSTEMS.length) {
        return null;
      }
      return new Set(valid);
    } catch (_err) {
      return null;
    }
  }

  function saveSatFilter() {
    try {
      if (!state.satFilter || state.satFilter.size === 0 || state.satFilter.size >= FILTERABLE_SYSTEMS.length) {
        window.localStorage?.setItem(SAT_FILTER_STORAGE_KEY, "ALL");
      } else {
        const ordered = FILTERABLE_SYSTEMS.filter((sys) => state.satFilter.has(sys));
        window.localStorage?.setItem(SAT_FILTER_STORAGE_KEY, JSON.stringify(ordered));
      }
    } catch (_err) {
      // Ignore storage quota/private mode errors.
    }
  }

  function formatActiveFilterNames() {
    if (!state.satFilter || state.satFilter.size === 0) return "All";
    return FILTERABLE_SYSTEMS
      .filter((sys) => state.satFilter.has(sys))
      .map((sys) => SYSTEM_DISPLAY_NAMES[sys] || sys)
      .join(", ");
  }

  const state = {
    connected: false,
    satFilter: loadSatFilter(),
    selectedKey: null,
    hoveredKey: null,
    lastSatellites: [],
    lastFiltered: [],
    lastRenderHadFreshData: false,
    emptySatHint: "Waiting for NMEA GSV or binary satellite frames",
    skyMarkersGroup: null,
    worldMapOverlayGroup: null,
    renderTimer: null
  };

  function isConnected() {
    return window.gpsdoSerialIsConnected?.() === true;
  }

  function svgEl(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
    }
    if (text !== undefined) {
      node.textContent = String(text);
    }
    return node;
  }

  function satKey(sat) {
    return `${sat.system}:${sat.svid}`;
  }

  function formatDms(deg, posHemi, negHemi) {
    const hemi = deg >= 0 ? posHemi : negHemi;
    const totalTenths = Math.round(Math.abs(deg) * 36000);
    const d = Math.floor(totalTenths / 36000);
    const rem = totalTenths % 36000;
    const m = Math.floor(rem / 600);
    const s = (rem % 600) / 10;
    return `${d}°${String(m).padStart(2, "0")}'${s.toFixed(1).padStart(4, "0")}"${hemi}`;
  }

  function formatCompassDir(deg) {
    if (!Number.isFinite(deg)) return "";
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const norm = ((deg % 360) + 360) % 360;
    return dirs[Math.round(norm / 45) % 8];
  }

  function formatSignedVelocity(v) {
    if (!Number.isFinite(v)) return "--";
    const rounded = Math.abs(v) < 0.005 ? 0 : v;
    const sign = rounded > 0 ? "+" : "";
    return `${sign}${rounded.toFixed(2)}`;
  }

  function isValidCalendarUtc(u) {
    return Boolean(
      u &&
      Number.isFinite(u.year) && u.year >= 1980 && u.year <= 2199 &&
      Number.isFinite(u.month) && u.month >= 1 && u.month <= 12 &&
      Number.isFinite(u.day) && u.day >= 1 && u.day <= 31 &&
      Number.isFinite(u.hour) && u.hour >= 0 && u.hour <= 23 &&
      Number.isFinite(u.min) && u.min >= 0 && u.min <= 59 &&
      Number.isFinite(u.sec) && u.sec >= 0 && u.sec <= 60
    );
  }

  function formatUtcSummary(fix, timeUtc) {
    const pad2 = (n) => String(n).padStart(2, "0");
    if (timeUtc && timeUtc.hasData && isValidCalendarUtc(timeUtc) && (timeUtc.active || !fix.utcTime)) {
      const datePart = `${timeUtc.year}-${pad2(timeUtc.month)}-${pad2(timeUtc.day)}`;
      const timePart = `${pad2(timeUtc.hour)}:${pad2(timeUtc.min)}:${pad2(timeUtc.sec)}`;
      return `${datePart} ${timePart} UTC`;
    }
    if (!fix.utcTime || fix.utcTime.length < 6) return "";
    const hh = fix.utcTime.slice(0, 2);
    const mm = fix.utcTime.slice(2, 4);
    const ss = fix.utcTime.slice(4, 6);
    let dateStr = "";
    if (fix.utcFullDate) {
      dateStr = `${fix.utcFullDate} `;
    } else if (fix.utcDate && fix.utcDate.length === 6) {
      dateStr = `${fix.utcDate.slice(0, 2)}.${fix.utcDate.slice(2, 4)}.${fix.utcDate.slice(4, 6)} `;
    }
    return `${dateStr}${hh}:${mm}:${ss} UTC`;
  }

  function formatFixQualityLabel(fix, navStatus) {
    return G.formatFixQualityLabel(fix, navStatus);
  }

  function renderNavTelemetry(snap) {
    if (!elements.navStreamState) return;
    const fix = snap.fix || {};
    const staleSuffix = fix.hasData && !fix.active ? " · stale" : "";
    const ecefCoordText =
      Number.isFinite(fix.ecefX) && Number.isFinite(fix.ecefY) && Number.isFinite(fix.ecefZ)
        ? `ECEF ${fix.ecefX.toFixed(1)}, ${fix.ecefY.toFixed(1)}, ${fix.ecefZ.toFixed(1)} m`
        : "";

    if (fix.lat !== null && fix.lon !== null) {
      elements.posLatLon.textContent = `${fix.lat.toFixed(6)}°, ${fix.lon.toFixed(6)}°`;
      const dmsText = `${formatDms(fix.lat, "N", "S")} · ${formatDms(fix.lon, "E", "W")}`;
      elements.posCoordsDms.textContent =
        `${dmsText}${ecefCoordText ? ` · ${ecefCoordText}` : ""}${staleSuffix}`;
    } else if (ecefCoordText) {
      elements.posLatLon.textContent = "--";
      elements.posCoordsDms.textContent = `${ecefCoordText}${staleSuffix}`;
    } else {
      elements.posLatLon.textContent = "--";
      elements.posCoordsDms.textContent = fix.fixQuality === 0 ? "No GNSS fix yet" : "Waiting for GNSS fix";
    }

    if (fix.alt !== null) {
      elements.posAltValue.textContent = `${fix.alt.toFixed(1)} m`;
      if (fix.height !== null && fix.sepGeoid !== null) {
        const gSign = fix.sepGeoid > 0 ? "+" : "";
        elements.posAltDetail.textContent =
          `Ellipsoid ${fix.height.toFixed(1)} m · Geoid ${gSign}${fix.sepGeoid.toFixed(1)} m${staleSuffix}`;
      } else if (fix.sepGeoid !== null) {
        const gSign = fix.sepGeoid > 0 ? "+" : "";
        elements.posAltDetail.textContent = `Geoid ${gSign}${fix.sepGeoid.toFixed(1)} m${staleSuffix}`;
      } else {
        elements.posAltDetail.textContent = `MSL altitude (${fix.source || "NMEA"})${staleSuffix}`;
      }
    } else if (fix.height !== null) {
      elements.posAltValue.textContent = `${fix.height.toFixed(1)} m`;
      elements.posAltDetail.textContent = `Ellipsoid height (${fix.source || "NAV-SOL"})${staleSuffix}`;
    } else {
      elements.posAltValue.textContent = "--";
      elements.posAltDetail.textContent = "Ellipsoid & geoid separation";
    }

    if (fix.speed2D !== null) {
      const kmh = fix.speed2D * 3.6;
      elements.velSpeedValue.textContent = `${fix.speed2D.toFixed(2)} m/s · ${kmh.toFixed(1)} km/h`;
      const parts = [];
      if (fix.speed3D !== null) parts.push(`3D: ${fix.speed3D.toFixed(2)} m/s`);
      if (fix.sAcc !== null) parts.push(`±${fix.sAcc.toFixed(2)} m/s (1σ)`);
      if (parts.length === 0) parts.push("NMEA RMC/VTG ground speed");
      elements.velSpeedDetail.textContent = `${parts.join(" · ")}${staleSuffix}`;
    } else {
      elements.velSpeedValue.textContent = "--";
      elements.velSpeedDetail.textContent = "NMEA RMC/VTG or binary PVT";
    }

    const ecefVelText =
      Number.isFinite(fix.ecefVX) && Number.isFinite(fix.ecefVY) && Number.isFinite(fix.ecefVZ)
        ? `ECEF ${formatSignedVelocity(fix.ecefVX)}, ${formatSignedVelocity(fix.ecefVY)}, ${formatSignedVelocity(fix.ecefVZ)} m/s`
        : "";
    const vecActive = Boolean(fix.pvActive || fix.solActive);
    const vecStale = fix.hasData && !vecActive ? " · stale" : "";
    if (fix.velN !== null && fix.velE !== null && fix.velU !== null) {
      elements.velEnuValue.textContent =
        `N ${formatSignedVelocity(fix.velN)} · E ${formatSignedVelocity(fix.velE)} · U ${formatSignedVelocity(fix.velU)} m/s`;
      const velSource = fix.pvActive || !fix.solActive ? (fix.source || "Binary PVT") : (fix.solSource || "CASIC NAV-SOL");
      elements.velEnuDetail.textContent =
        `${velSource} ENU${ecefVelText ? ` · ${ecefVelText}` : " components"}${vecStale}`;
    } else if (ecefVelText) {
      elements.velEnuValue.textContent =
        `X ${formatSignedVelocity(fix.ecefVX)} · Y ${formatSignedVelocity(fix.ecefVY)} · Z ${formatSignedVelocity(fix.ecefVZ)} m/s`;
      const ecefSource = fix.solSource || fix.source || "CASIC NAV-SOL";
      elements.velEnuDetail.textContent = `${ecefSource} ECEF velocity${vecStale}`;
    } else {
      elements.velEnuValue.textContent = "--";
      elements.velEnuDetail.textContent = "Requires binary PVT/velocity telemetry";
    }

    const fixLabel = formatFixQualityLabel(fix, snap.navStatus);
    const cAccText = fix.cAcc !== null ? ` ±${fix.cAcc.toFixed(1)}°` : "";
    if (fix.heading !== null) {
      const dir = formatCompassDir(fix.heading);
      elements.velHeadingValue.textContent = `${fix.heading.toFixed(1)}° (${dir})${cAccText} · ${fixLabel}`;
    } else if (fix.hasData || (snap.navStatus && snap.navStatus.hasData)) {
      elements.velHeadingValue.textContent = `Heading -- · ${fixLabel}`;
    } else {
      elements.velHeadingValue.textContent = "--";
    }

    const utcStr = formatUtcSummary(fix, snap.timeUtc);
    const hasPerSysSv = fix.numSVGPS !== null;
    const totalUsedSv = fix.satsUsed !== null
      ? fix.satsUsed
      : (hasPerSysSv
        ? (fix.numSVGPS || 0) + (fix.numSVBDS || 0) + (fix.numSVGLN || 0) + (fix.numSVGAL || 0) + (fix.numSVQZSS || 0) + (fix.numSVSBAS || 0)
        : null);
    let svText = "";
    if (totalUsedSv !== null) {
      if (hasPerSysSv) {
        const galPart = fix.numSVGAL ? ` E:${fix.numSVGAL}` : "";
        const qzssPart = fix.numSVQZSS ? ` J:${fix.numSVQZSS}` : "";
        const sbasPart = fix.numSVSBAS ? ` S:${fix.numSVSBAS}` : "";
        svText = `Used ${totalUsedSv} SVs (G:${fix.numSVGPS} B:${fix.numSVBDS} R:${fix.numSVGLN}${galPart}${qzssPart}${sbasPart})`;
      } else {
        svText = `Used ${totalUsedSv} SVs`;
      }
    }
    const magText = fix.magVar !== null && fix.magVarDir ? `MagVar ${fix.magVar.toFixed(1)}°${fix.magVarDir}` : "";
    const dgpsBits = [];
    if (fix.dgpsAge !== null) dgpsBits.push(`${fix.dgpsAge.toFixed(1)}s`);
    if (fix.dgpsStation) dgpsBits.push(`#${fix.dgpsStation}`);
    const dgpsText = dgpsBits.length > 0 ? `DGPS ${dgpsBits.join(" ")}` : "";
    const utcParts = [utcStr, svText, magText, dgpsText].filter(Boolean);
    elements.posUtcDetail.textContent = utcParts.length > 0 ? utcParts.join(" · ") : "UTC time & satellites used";

    const gstH = fix.stdLat !== null && fix.stdLon !== null
      ? Math.hypot(fix.stdLat, fix.stdLon)
      : (fix.stdLat !== null ? fix.stdLat : (fix.stdLon !== null ? fix.stdLon : fix.gstSmjr));
    const gstV = fix.stdAlt;
    const hasPvAcc = fix.hAcc !== null || fix.vAcc !== null;
    const hasGstAcc = gstH !== null || gstV !== null;

    if (hasPvAcc) {
      const hTxt = fix.hAcc !== null ? `H ±${fix.hAcc.toFixed(1)} m` : "H --";
      const vTxt = fix.vAcc !== null ? `V ±${fix.vAcc.toFixed(1)} m` : "V --";
      elements.posAccValue.textContent = `${hTxt} · ${vTxt}`;
    } else if (hasGstAcc) {
      const hTxt = gstH !== null ? `H ±${gstH.toFixed(1)} m` : "H --";
      const vTxt = gstV !== null ? `V ±${gstV.toFixed(1)} m` : "V --";
      elements.posAccValue.textContent = `${hTxt} · ${vTxt}`;
    } else if (fix.pAcc !== null) {
      elements.posAccValue.textContent = `3D ±${fix.pAcc.toFixed(1)} m`;
    } else if (fix.hdop !== null || fix.pDop !== null || fix.vdop !== null) {
      const dopOnly = [];
      if (fix.gDop !== null) dopOnly.push(`GDOP ${fix.gDop.toFixed(1)}`);
      if (fix.pDop !== null) dopOnly.push(`PDOP ${fix.pDop.toFixed(1)}`);
      if (fix.hdop !== null) dopOnly.push(`HDOP ${fix.hdop.toFixed(1)}`);
      if (fix.vdop !== null) dopOnly.push(`VDOP ${fix.vdop.toFixed(1)}`);
      elements.posAccValue.textContent = dopOnly.join(" · ");
    } else {
      elements.posAccValue.textContent = "--";
    }

    const dopParts = [];
    if (fix.gDop !== null) dopParts.push(`GDOP ${fix.gDop.toFixed(1)}`);
    if (fix.pDop !== null) dopParts.push(`PDOP ${fix.pDop.toFixed(1)}`);
    if (fix.hdop !== null) dopParts.push(`HDOP ${fix.hdop.toFixed(1)}`);
    if (fix.vdop !== null) dopParts.push(`VDOP ${fix.vdop.toFixed(1)}`);
    if (fix.nDop !== null && fix.eDop !== null) {
      dopParts.push(`NDOP/EDOP ${fix.nDop.toFixed(1)}/${fix.eDop.toFixed(1)}`);
    }
    if (fix.tDop !== null) dopParts.push(`TDOP ${fix.tDop.toFixed(1)}`);
    if (fix.pAcc !== null && (hasPvAcc || hasGstAcc)) {
      dopParts.push(`3D σ ±${fix.pAcc.toFixed(1)} m`);
    }
    if (fix.gstActive || (!hasPvAcc && hasGstAcc)) {
      if (fix.stdLat !== null && fix.stdLon !== null) {
        dopParts.push(`σN/E ${fix.stdLat.toFixed(1)}/${fix.stdLon.toFixed(1)} m`);
      }
      if (fix.gstSmjr !== null && fix.gstSmnr !== null) {
        const ang = fix.gstOrient !== null ? `@${fix.gstOrient.toFixed(0)}°` : "";
        dopParts.push(`Ell ${fix.gstSmjr.toFixed(1)}×${fix.gstSmnr.toFixed(1)} m${ang}`);
      }
    }
    if (fix.source) dopParts.push(`Src: ${fix.source}`);
    elements.posDopDetail.textContent = dopParts.length > 0 ? dopParts.join(" · ") : "PDOP / HDOP & 1σ uncertainty";

    const validFix = G.hasValidFix(fix, snap.navStatus);
    if (!state.connected) {
      elements.navStreamState.textContent = "Idle";
      elements.navStreamState.className = "result neutral";
    } else if (fix.active && validFix && fix.lat !== null && fix.lon !== null) {
      const modeTag = fixLabel && fixLabel !== "--" && fixLabel !== "Waiting" ? fixLabel : "Live";
      elements.navStreamState.textContent = fix.source ? `${modeTag} · ${fix.source}` : modeTag;
      elements.navStreamState.className = "result pass";
    } else if (fix.active) {
      const noFixTag = fixLabel && fixLabel !== "--" && fixLabel !== "Waiting" ? fixLabel : "No Fix";
      elements.navStreamState.textContent = fix.source ? `${noFixTag} · ${fix.source}` : noFixTag;
      elements.navStreamState.className = "result warn";
    } else {
      elements.navStreamState.textContent = fix.hasData ? "Stale" : "Listening";
      elements.navStreamState.className = fix.hasData ? "result warn" : "result neutral";
    }

    renderWorldMap(fix, snap.navStatus);
  }

  function initWorldMap() {
    const svg = elements.worldMap;
    if (!svg) return;
    svg.textContent = "";

    svg.appendChild(svgEl("image", {
      href: "world-map.webp",
      x: 0,
      y: 0,
      width: 360,
      height: 180,
      preserveAspectRatio: "none"
    }));

    const grid = svgEl("g", { class: "world-map-grid" });
    for (const lat of [-60, -30, 0, 30, 60]) {
      const y = 90 - lat;
      const isEq = lat === 0;
      grid.appendChild(svgEl("line", {
        x1: 0,
        y1: y,
        x2: 360,
        y2: y,
        stroke: "#ffffff",
        "stroke-opacity": isEq ? "0.34" : "0.18",
        "stroke-width": isEq ? "0.65" : "0.45",
        ...(isEq ? {} : { "stroke-dasharray": "2 2" })
      }));
    }
    for (const lon of [-120, -60, 0, 60, 120]) {
      const x = lon + 180;
      const isPrime = lon === 0;
      grid.appendChild(svgEl("line", {
        x1: x,
        y1: 0,
        x2: x,
        y2: 180,
        stroke: "#ffffff",
        "stroke-opacity": isPrime ? "0.34" : "0.18",
        "stroke-width": isPrime ? "0.65" : "0.45",
        ...(isPrime ? {} : { "stroke-dasharray": "2 2" })
      }));
    }

    const overlay = svgEl("g", { class: "world-map-overlay" });
    svg.appendChild(grid);
    svg.appendChild(overlay);
    state.worldMapOverlayGroup = overlay;
  }

  function buildGoogleMapsUrl(lat, lon) {
    return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lon.toFixed(6)}`;
  }

  function updateGoogleMapsLink(lat, lon, statusNote) {
    const link = elements.openGoogleMapsLink;
    if (!link) return;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      link.hidden = true;
      link.removeAttribute("href");
      return;
    }
    const url = buildGoogleMapsUrl(lat, lon);
    link.href = url;
    link.hidden = false;
    const stateLabel = statusNote ? statusNote.replace(/^\s*·\s*/, "").trim() : "";
    link.title = `Open ${lat.toFixed(6)}, ${lon.toFixed(6)} in Google Maps (new tab)${stateLabel ? ` — ${stateLabel}` : ""}`;
  }

  function renderWorldMap(fix, navStatus) {
    if (!state.worldMapOverlayGroup) return;
    state.worldMapOverlayGroup.textContent = "";

    if (fix.lat === null || fix.lon === null || !Number.isFinite(fix.lat) || !Number.isFinite(fix.lon)) {
      if (elements.worldMapCaption) {
        elements.worldMapCaption.textContent = fix.fixQuality === 0 || fix.posValid === 0
          ? "No fix"
          : "Waiting for fix";
      }
      updateGoogleMapsLink(null, null);
      return;
    }

    const lat = Math.max(-90, Math.min(90, fix.lat));
    const lon = fix.lon === 180 ? 180 : ((((fix.lon + 180) % 360) + 360) % 360) - 180;
    const mx = lon + 180;
    const my = 90 - lat;
    const validFix = G.hasValidFix(fix, navStatus);
    const isLiveFix = Boolean(state.connected && fix.active && validFix);
    const pinColor = isLiveFix ? "#10b981" : "#f59e0b";

    const g = state.worldMapOverlayGroup;
    g.appendChild(svgEl("line", {
      x1: 0,
      y1: my.toFixed(2),
      x2: 360,
      y2: my.toFixed(2),
      stroke: pinColor,
      "stroke-opacity": "0.55",
      "stroke-width": "0.6",
      "stroke-dasharray": "2.5 2"
    }));
    g.appendChild(svgEl("line", {
      x1: mx.toFixed(2),
      y1: 0,
      x2: mx.toFixed(2),
      y2: 180,
      stroke: pinColor,
      "stroke-opacity": "0.55",
      "stroke-width": "0.6",
      "stroke-dasharray": "2.5 2"
    }));
    g.appendChild(svgEl("circle", {
      cx: mx.toFixed(2),
      cy: my.toFixed(2),
      r: 9,
      fill: pinColor,
      "fill-opacity": "0.28",
      stroke: pinColor,
      "stroke-opacity": "0.7",
      "stroke-width": "0.8"
    }));
    const pin = svgEl("circle", {
      cx: mx.toFixed(2),
      cy: my.toFixed(2),
      r: 3.6,
      fill: pinColor,
      stroke: "#ffffff",
      "stroke-width": "1.2"
    });
    const latText = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}`;
    const lonText = `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? "E" : "W"}`;
    let statusNote = "";
    if (!state.connected) {
      statusNote = " · disconnected";
    } else if (!fix.active) {
      statusNote = " · stale";
    } else if (!validFix) {
      statusNote = " · no fix";
    }
    pin.appendChild(svgEl("title", null, `${latText}, ${lonText}${statusNote}`));
    g.appendChild(pin);

    if (elements.worldMapCaption) {
      elements.worldMapCaption.textContent = `${latText}, ${lonText}${statusNote}`;
    }
    updateGoogleMapsLink(lat, lon, statusNote);
  }

  function initSkyPlot() {
    const svg = elements.skyPlot;
    if (!svg) return;
    svg.textContent = "";

    const cx = SKY_CENTER;
    const cy = SKY_CENTER;
    const R = SKY_RADIUS;

    const grid = svgEl("g", { class: "sky-grid" });

    // Background sky dome
    grid.appendChild(svgEl("circle", {
      cx,
      cy,
      r: R,
      fill: "#f9fbfc",
      stroke: "#b9c6d4",
      "stroke-width": "1.25"
    }));

    // Azimuth radial lines every 30 deg
    for (let deg = 0; deg < 180; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const dx = R * Math.sin(rad);
      const dy = R * Math.cos(rad);
      const isCardinal = deg === 0 || deg === 90;
      grid.appendChild(svgEl("line", {
        x1: (cx - dx).toFixed(2),
        y1: (cy + dy).toFixed(2),
        x2: (cx + dx).toFixed(2),
        y2: (cy - dy).toFixed(2),
        stroke: isCardinal ? "#cbd5e1" : "#e2e8f0",
        "stroke-width": isCardinal ? "1.1" : "0.9"
      }));
    }

    // Concentric elevation rings: 60 deg, 30 deg
    for (const elev of [60, 30]) {
      const r = R * ((90 - elev) / 90);
      grid.appendChild(svgEl("circle", {
        cx,
        cy,
        r: r.toFixed(2),
        fill: "none",
        stroke: "#cbd5e1",
        "stroke-width": "1",
        "stroke-dasharray": "3 3"
      }));
    }

    // Horizon rim degree ticks every 30 deg
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const r1 = R;
      const r2 = R + (deg % 90 === 0 ? 5 : 3);
      grid.appendChild(svgEl("line", {
        x1: (cx + r1 * Math.sin(rad)).toFixed(2),
        y1: (cy - r1 * Math.cos(rad)).toFixed(2),
        x2: (cx + r2 * Math.sin(rad)).toFixed(2),
        y2: (cy - r2 * Math.cos(rad)).toFixed(2),
        stroke: "#94a3b8",
        "stroke-width": deg % 90 === 0 ? "1.4" : "1"
      }));
    }

    // Elevation ring labels along 45 deg NE axis
    const labelAngle = Math.PI / 4;
    for (const elev of [60, 30, 0]) {
      const r = R * ((90 - elev) / 90);
      const lx = cx + r * Math.sin(labelAngle) + 4;
      const ly = cy - r * Math.cos(labelAngle) - 3;
      grid.appendChild(svgEl("text", {
        x: lx.toFixed(1),
        y: ly.toFixed(1),
        fill: "#556272",
        "font-size": "10",
        "font-family": "\"Cascadia Mono\", Consolas, \"Liberation Mono\", monospace"
      }, `${elev}°`));
    }

    // Zenith center cross
    grid.appendChild(svgEl("line", { x1: cx - 5, y1: cy, x2: cx + 5, y2: cy, stroke: "#94a3b8", "stroke-width": "1.1" }));
    grid.appendChild(svgEl("line", { x1: cx, y1: cy - 5, x2: cx, y2: cy + 5, stroke: "#94a3b8", "stroke-width": "1.1" }));

    // Cardinal compass labels
    const compass = [
      { text: "N", x: cx, y: cy - R - 13, baseline: "auto", anchor: "middle", primary: true },
      { text: "E", x: cx + R + 15, y: cy + 4, baseline: "auto", anchor: "start", primary: false },
      { text: "S", x: cx, y: cy + R + 21, baseline: "auto", anchor: "middle", primary: false },
      { text: "W", x: cx - R - 15, y: cy + 4, baseline: "auto", anchor: "end", primary: false }
    ];
    for (const c of compass) {
      grid.appendChild(svgEl("text", {
        x: c.x,
        y: c.y,
        fill: c.primary ? "#0f766e" : "#334155",
        "font-size": "13",
        "font-weight": "700",
        "text-anchor": c.anchor
      }, c.text));
    }

    // Clicking empty sky clears pinned selection
    svg.addEventListener("click", (evt) => {
      if (evt.target === svg || evt.target.parentNode === grid) {
        if (state.selectedKey !== null) {
          state.selectedKey = null;
          updateActiveHighlight();
        }
      }
    });

    const markers = svgEl("g", { class: "sky-markers" });
    svg.appendChild(grid);
    svg.appendChild(markers);
    state.skyMarkersGroup = markers;
  }

  function formatPrRes(prRes) {
    if (!Number.isFinite(prRes)) return "";
    const rounded = Math.abs(prRes) < 0.05 ? 0 : prRes;
    const sign = rounded > 0 ? "+" : "";
    return `${sign}${rounded.toFixed(1)} m`;
  }

  function formatSatInspection(sat) {
    const cnoText = sat.cno > 0 ? `${sat.cno} dB-Hz` : "0 dB-Hz";
    const usedText = sat.used ? "Used in fix" : "Tracked";
    const extra = [];
    if (sat.unhealthy) {
      extra.push("UNHEALTHY");
    }
    if (Number.isFinite(sat.prRes)) {
      extra.push(`Res ${formatPrRes(sat.prRes)}`);
    }
    if (Number.isFinite(sat.quality)) {
      extra.push(`Q${sat.quality}`);
    }
    if (Number.isFinite(sat.chn)) {
      extra.push(`Ch ${sat.chn}`);
    }
    if (Number.isFinite(sat.svidRaw) && sat.svidRaw !== sat.svid) {
      extra.push(`Raw ${sat.svidRaw}`);
    }
    if (sat.elev !== null && sat.azim !== null) {
      return [
        `${sat.system} ${sat.svid}`,
        `El ${sat.elev}°`,
        `Az ${sat.azim}°`,
        cnoText,
        ...extra,
        `${usedText} (${sat.source})`
      ].join(" · ");
    }
    return [
      `${sat.system} ${sat.svid}`,
      "Awaiting ephemeris (no coordinates yet)",
      cnoText,
      ...extra,
      `${usedText} (${sat.source})`
    ].join(" · ");
  }

  function updateInspectionBanner() {
    if (!elements.inspectInfo) return;
    const activeKey = state.hoveredKey || state.selectedKey;
    const sat = activeKey ? state.lastFiltered.find((s) => satKey(s) === activeKey) : null;
    if (sat) {
      elements.inspectInfo.textContent = formatSatInspection(sat);
      elements.inspectInfo.classList.add("active");
    } else if (state.lastSatellites.length === 0) {
      elements.inspectInfo.textContent = state.emptySatHint;
      elements.inspectInfo.classList.remove("active");
    } else if (state.lastFiltered.length === 0) {
      elements.inspectInfo.textContent = `Filtered to ${formatActiveFilterNames()} — 0 matching (${state.lastSatellites.length} hidden by filter)`;
      elements.inspectInfo.classList.remove("active");
    } else {
      const plottable = state.lastFiltered.filter(
        (s) => s.elev !== null && s.azim !== null && Number.isFinite(s.elev) && Number.isFinite(s.azim)
      );
      const unpositioned = state.lastFiltered.filter((s) => s.elev === null || s.azim === null);
      if (plottable.length > 0) {
        elements.inspectInfo.textContent = "Hover or click a satellite to inspect";
      } else if (unpositioned.length > 0) {
        const noun = unpositioned.length === 1 ? "satellite" : "satellites";
        elements.inspectInfo.textContent = `Acquiring ${unpositioned.length} ${noun} (awaiting ephemeris & fix for coordinates)`;
      } else {
        elements.inspectInfo.textContent = "Satellites have no elevation/azimuth yet";
      }
      elements.inspectInfo.classList.remove("active");
    }
  }

  function updateActiveHighlight() {
    const activeKey = state.hoveredKey || state.selectedKey;
    if (elements.satBody) {
      elements.satBody.querySelectorAll("tr[data-sat-key]").forEach((tr) => {
        tr.classList.toggle("sat-row-active", tr.dataset.satKey === activeKey);
      });
    }
    if (state.skyMarkersGroup) {
      state.skyMarkersGroup.querySelectorAll("g.sky-marker").forEach((g) => {
        const ring = g.querySelector(".sky-focus-ring");
        if (ring) {
          ring.setAttribute("visibility", g.dataset.satKey === activeKey ? "visible" : "hidden");
        }
      });
    }
    if (elements.unpositionedList) {
      elements.unpositionedList.querySelectorAll(".unpositioned-chip").forEach((btn) => {
        const isActive = btn.dataset.satKey === activeKey;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(btn.dataset.satKey === state.selectedKey));
      });
    }
    updateInspectionBanner();
  }

  function renderSkyPlot(filtered) {
    if (!state.skyMarkersGroup) return;
    state.skyMarkersGroup.textContent = "";

    const activeKey = state.hoveredKey || state.selectedKey;
    const plottable = [];
    const unpositioned = [];

    for (const s of filtered) {
      if (s.elev !== null && s.azim !== null && Number.isFinite(s.elev) && Number.isFinite(s.azim)) {
        plottable.push(s);
      } else {
        unpositioned.push(s);
      }
    }

    // Render unpositioned satellites chip list
    if (elements.unpositionedWrap && elements.unpositionedList) {
      if (unpositioned.length > 0) {
        elements.unpositionedWrap.hidden = false;
        elements.unpositionedList.textContent = "";
        unpositioned.sort((a, b) => (b.cno || 0) - (a.cno || 0) || a.svid - b.svid);
        for (const sat of unpositioned) {
          const key = satKey(sat);
          const style = SYSTEM_STYLES[sat.system] || { prefix: "?", color: "#475569" };
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "unpositioned-chip";
          if (sat.unhealthy) btn.classList.add("unhealthy");
          if (key === activeKey) btn.classList.add("active");
          btn.setAttribute("aria-pressed", String(key === state.selectedKey));
          btn.dataset.satKey = key;
          btn.title = formatSatInspection(sat);

          const glyph = document.createElement("span");
          glyph.className = "unpos-glyph";
          glyph.style.color = style.color;
          glyph.textContent = `${style.prefix}${sat.svid}`;

          const cno = document.createElement("span");
          cno.className = "unpos-cno";
          cno.textContent = sat.cno > 0 ? `${sat.cno} dB` : "0 dB";

          btn.appendChild(glyph);
          btn.appendChild(cno);
          if (sat.unhealthy) {
            const warnTag = document.createElement("span");
            warnTag.className = "unpos-unhealthy";
            warnTag.textContent = "!";
            warnTag.setAttribute("aria-label", "Unhealthy");
            btn.appendChild(warnTag);
          }

          btn.addEventListener("mouseenter", () => {
            state.hoveredKey = key;
            updateActiveHighlight();
          });
          btn.addEventListener("mouseleave", () => {
            if (state.hoveredKey === key) {
              state.hoveredKey = null;
              updateActiveHighlight();
            }
          });
          btn.addEventListener("click", () => {
            state.selectedKey = state.selectedKey === key ? null : key;
            updateActiveHighlight();
          });

          elements.unpositionedList.appendChild(btn);
        }
      } else {
        elements.unpositionedWrap.hidden = true;
        elements.unpositionedList.textContent = "";
      }
    }

    // Draw tracked first, used second, active/selected last so labels stay clear
    plottable.sort((a, b) => {
      const aAct = satKey(a) === activeKey ? 1 : 0;
      const bAct = satKey(b) === activeKey ? 1 : 0;
      if (aAct !== bAct) return aAct - bAct;
      if (a.used !== b.used) return (a.used ? 1 : 0) - (b.used ? 1 : 0);
      return (a.cno || 0) - (b.cno || 0);
    });

    for (const sat of plottable) {
      const key = satKey(sat);
      const style = SYSTEM_STYLES[sat.system] || { prefix: "?", color: "#475569", shape: "circle" };
      const clampedElev = Math.max(0, Math.min(90, sat.elev));
      const r = SKY_RADIUS * ((90 - clampedElev) / 90);
      const rad = (sat.azim * Math.PI) / 180;
      const x = SKY_CENTER + r * Math.sin(rad);
      const y = SKY_CENTER - r * Math.cos(rad);
      const isWeak = !sat.cno || sat.cno < 20;

      const g = svgEl("g", {
        class: "sky-marker",
        tabindex: "0",
        role: "button",
        "aria-label": formatSatInspection(sat),
        transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})`,
        opacity: sat.cno === 0 && !sat.used ? "0.62" : "1"
      });
      g.dataset.satKey = key;

      g.appendChild(svgEl("title", null, formatSatInspection(sat)));

      g.appendChild(svgEl("circle", {
        cx: 0,
        cy: 0,
        r: 13.5,
        class: "sky-focus-ring",
        visibility: key === activeKey ? "visible" : "hidden"
      }));

      const shapeAttrs = sat.used
        ? {
            fill: style.color,
            stroke: "#ffffff",
            "stroke-width": "1.6"
          }
        : {
            fill: "#ffffff",
            stroke: style.color,
            "stroke-width": "2",
            ...(isWeak ? { "stroke-dasharray": "2.5 1.8" } : {})
          };

      if (sat.unhealthy) {
        g.appendChild(svgEl("circle", {
          cx: 0,
          cy: 0,
          r: 10.5,
          fill: "none",
          stroke: "#b42318",
          "stroke-width": "1.6",
          "stroke-dasharray": "2.5 2"
        }));
      }

      if (style.shape === "diamond") {
        g.appendChild(svgEl("polygon", { points: "0,-8.5 8.5,0 0,8.5 -8.5,0", ...shapeAttrs }));
      } else if (style.shape === "triangle") {
        g.appendChild(svgEl("polygon", { points: "0,-8.5 8.5,6.5 -8.5,6.5", ...shapeAttrs }));
      } else if (style.shape === "square") {
        g.appendChild(svgEl("rect", { x: -6.5, y: -6.5, width: 13, height: 13, rx: 2, ...shapeAttrs }));
      } else {
        g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 7.5, ...shapeAttrs }));
      }

      const labelY = style.shape === "triangle" ? 16.5 : 18;
      g.appendChild(svgEl("text", {
        x: 0,
        y: labelY,
        "text-anchor": "middle",
        class: "sky-marker-label"
      }, `${style.prefix}${sat.svid}`));

      g.addEventListener("mouseenter", () => {
        state.hoveredKey = key;
        updateActiveHighlight();
      });
      g.addEventListener("mouseleave", () => {
        if (state.hoveredKey === key) {
          state.hoveredKey = null;
          updateActiveHighlight();
        }
      });
      g.addEventListener("click", (evt) => {
        evt.stopPropagation?.();
        state.selectedKey = state.selectedKey === key ? null : key;
        updateActiveHighlight();
      });
      g.addEventListener("keydown", (evt) => {
        if (evt.key === "Enter" || evt.key === " ") {
          evt.preventDefault();
          evt.stopPropagation?.();
          state.selectedKey = state.selectedKey === key ? null : key;
          updateActiveHighlight();
        }
      });

      state.skyMarkersGroup.appendChild(g);
    }
  }

  function renderTable(allSats, filtered) {
    elements.satBody.textContent = "";
    if (filtered.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 9;
      td.className = "empty-cell";
      td.textContent = allSats.length === 0
        ? state.emptySatHint
        : `No ${formatActiveFilterNames()} satellites in view (${allSats.length} hidden by active filter)`;
      tr.appendChild(td);
      elements.satBody.appendChild(tr);
      return;
    }

    const activeKey = state.hoveredKey || state.selectedKey;

    for (const sat of filtered) {
      const key = satKey(sat);
      const tr = document.createElement("tr");
      tr.dataset.satKey = key;
      tr.tabIndex = 0;
      if (sat.used) {
        tr.classList.add("sat-row-used");
      }
      if (key === activeKey) {
        tr.classList.add("sat-row-active");
      }

      const tdSys = document.createElement("td");
      tdSys.textContent = sat.system;
      tr.appendChild(tdSys);

      const tdPrn = document.createElement("td");
      tdPrn.textContent = String(sat.svid);
      if (Number.isFinite(sat.svidRaw) && sat.svidRaw !== sat.svid) {
        tdPrn.title = `Original satellite ID: ${sat.svidRaw}`;
      }
      tr.appendChild(tdPrn);

      const tdElev = document.createElement("td");
      tdElev.textContent = sat.elev !== null ? String(sat.elev) : "--";
      tr.appendChild(tdElev);

      const tdAzim = document.createElement("td");
      tdAzim.textContent = sat.azim !== null ? String(sat.azim) : "--";
      tr.appendChild(tdAzim);

      const tdSnr = document.createElement("td");
      const snrWrap = document.createElement("div");
      snrWrap.className = "snr-cell";
      const track = document.createElement("div");
      track.className = "snr-bar-track";
      const fill = document.createElement("div");
      const cno = Math.max(0, Math.min(55, sat.cno || 0));
      fill.className = cno < 20 ? "snr-bar-fill weak" : "snr-bar-fill";
      fill.style.width = `${Math.round((cno / 55) * 100)}%`;
      track.appendChild(fill);
      const val = document.createElement("span");
      val.textContent = sat.cno > 0 ? String(sat.cno) : "0";
      snrWrap.appendChild(track);
      snrWrap.appendChild(val);
      tdSnr.appendChild(snrWrap);
      tr.appendChild(tdSnr);

      const tdRes = document.createElement("td");
      if (Number.isFinite(sat.prRes)) {
        const rounded = Math.abs(sat.prRes) < 0.05 ? 0 : sat.prRes;
        const sign = rounded > 0 ? "+" : "";
        tdRes.textContent = `${sign}${rounded.toFixed(1)}`;
        if (Math.abs(rounded) >= 10) {
          tdRes.className = "tone-warn";
        }
      } else {
        tdRes.textContent = "--";
      }
      tr.appendChild(tdRes);

      const tdUsed = document.createElement("td");
      if (sat.unhealthy) {
        tdUsed.textContent = sat.used ? "Yes (Unhealthy)" : "No (Unhealthy)";
        tdUsed.className = sat.used ? "tone-warn" : "tone-bad";
      } else {
        tdUsed.textContent = sat.used ? "Yes" : "No";
        if (sat.used) {
          tdUsed.className = "tone-good";
        }
      }
      tr.appendChild(tdUsed);

      const tdCh = document.createElement("td");
      tdCh.textContent = Number.isFinite(sat.chn) ? String(sat.chn) : "--";
      tr.appendChild(tdCh);

      const tdSrc = document.createElement("td");
      tdSrc.textContent = Number.isFinite(sat.quality)
        ? `${sat.source} (Q${sat.quality})`
        : sat.source;
      tr.appendChild(tdSrc);

      tr.addEventListener("mouseenter", () => {
        state.hoveredKey = key;
        updateActiveHighlight();
      });
      tr.addEventListener("mouseleave", () => {
        if (state.hoveredKey === key) {
          state.hoveredKey = null;
          updateActiveHighlight();
        }
      });
      tr.addEventListener("click", () => {
        state.selectedKey = state.selectedKey === key ? null : key;
        updateActiveHighlight();
      });
      tr.addEventListener("keydown", (evt) => {
        if (evt.key === "Enter" || evt.key === " ") {
          evt.preventDefault();
          state.selectedKey = state.selectedKey === key ? null : key;
          updateActiveHighlight();
        }
      });

      elements.satBody.appendChild(tr);
    }
  }

  function formatSatSummary(allSats, filtered) {
    const usedSats = allSats.filter((s) => s.used);
    if (state.satFilter !== null) {
      const shownSats = filtered || [];
      const shownUsed = shownSats.filter((s) => s.used);
      const baseFiltered = `Shown: ${shownSats.length}/${allSats.length} · Used: ${shownUsed.length}/${usedSats.length} · Filter: ${formatActiveFilterNames()}`;
      const snrPool = (shownUsed.length > 0 ? shownUsed : shownSats).filter((s) => (s.cno || 0) > 0);
      if (snrPool.length > 0) {
        const avgSnr = snrPool.reduce((acc, s) => acc + s.cno, 0) / snrPool.length;
        return `${baseFiltered} · Avg C/N0: ${avgSnr.toFixed(1)} dB-Hz`;
      }
      return baseFiltered;
    }

    const base = `Visible: ${allSats.length} · Used in fix: ${usedSats.length}`;
    if (allSats.length === 0) {
      return base;
    }
    const counts = { GPS: [0, 0], BDS: [0, 0], GLONASS: [0, 0], GALILEO: [0, 0], QZSS: [0, 0], SBAS: [0, 0], OTHER: [0, 0] };
    for (const sat of allSats) {
      if (counts[sat.system]) {
        counts[sat.system][0] += 1;
        if (sat.used) counts[sat.system][1] += 1;
      }
    }
    const sysBreakdown = Object.entries(counts)
      .filter(([, [vis]]) => vis > 0)
      .map(([sys, [vis, used]]) => `${SYSTEM_STYLES[sys]?.prefix || sys}:${used}/${vis}`)
      .join(" ");

    const snrPool = (usedSats.length > 0 ? usedSats : allSats).filter((s) => (s.cno || 0) > 0);
    const avgSnr = snrPool.length > 0
      ? snrPool.reduce((acc, s) => acc + s.cno, 0) / snrPool.length
      : null;

    const parts = [base];
    if (sysBreakdown) parts.push(`(${sysBreakdown})`);
    if (avgSnr !== null) parts.push(`Avg C/N0: ${avgSnr.toFixed(1)} dB-Hz`);
    return parts.join(" · ");
  }

  function syncSatFilterUi(allSats, filtered) {
    const isAll = state.satFilter === null;
    document.querySelectorAll("[data-sat-filter]").forEach((item) => {
      const code = item.dataset.satFilter;
      const isActive = code === "ALL" ? isAll : (!isAll && state.satFilter.has(code));
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    if (elements.satFilterBanner && elements.satFilterBannerText) {
      if (isAll) {
        elements.satFilterBanner.hidden = true;
        elements.satFilterBannerText.textContent = "";
      } else {
        const names = formatActiveFilterNames();
        const total = (allSats || []).length;
        const shown = (filtered || []).length;
        const hiddenCount = Math.max(0, total - shown);
        elements.satFilterBannerText.textContent = total > 0
          ? `Constellation filter active (${names}): showing ${shown} of ${total} satellites · ${hiddenCount} hidden`
          : `Constellation filter active (${names}): other constellations will be hidden`;
        elements.satFilterBanner.hidden = false;
      }
    }
  }

  function resetSatFilter() {
    state.satFilter = null;
    state.selectedKey = null;
    state.hoveredKey = null;
    saveSatFilter();
    syncSatFilterUi(state.lastSatellites, state.lastSatellites);
    render();
  }

  function render() {
    if (state.renderTimer !== null) {
      window.clearTimeout(state.renderTimer);
      state.renderTimer = null;
    }
    if (!elements.satSummary || !elements.satBody) {
      return;
    }
    if (elements.navigationTab && elements.navigationTab.classList && !elements.navigationTab.classList.contains("active")) {
      return;
    }

    const snap = tracker.getSnapshot();
    state.connected = isConnected();

    renderNavTelemetry(snap);

    const allSats = snap.satellites;
    state.lastSatellites = allSats;
    if (allSats.length === 0 && snap.fix?.pvActive && typeof snap.fix.source === "string" && snap.fix.source.startsWith("ASBIN") && !snap.navSvinfoActive && !snap.fix.nmeaActive) {
      state.emptySatHint = "ASBIN PVT active without NAV-SVINFO (01:30) — enable 01:30 in ASBIN (Allystar) -> CFG-MSG (or NMEA GSV)";
    } else if (allSats.length === 0 && snap.navSvinfoActive) {
      state.emptySatHint = "NAV-SVINFO (01:30) received with 0 visible satellites";
    } else {
      state.emptySatHint = "Waiting for NMEA GSV or binary satellite frames";
    }

    const filtered =
      state.satFilter === null
        ? allSats
        : allSats.filter((s) => state.satFilter.has(s.system));
    state.lastFiltered = filtered;

    elements.satSummary.textContent = formatSatSummary(allSats, filtered);
    syncSatFilterUi(allSats, filtered);

    renderSkyPlot(filtered);
    renderTable(allSats, filtered);
    updateInspectionBanner();
    state.lastRenderHadFreshData = Boolean(snap.fix?.active || allSats.length > 0);
  }

  function scheduleRender() {
    if (state.renderTimer !== null) {
      return;
    }
    state.renderTimer = window.setTimeout(render, 300);
  }

  document.querySelectorAll("[data-sat-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.dataset.satFilter;
      if (code === "ALL") {
        state.satFilter = null;
      } else if (FILTERABLE_SYSTEMS.includes(code)) {
        const next = state.satFilter ? new Set(state.satFilter) : new Set();
        if (next.has(code)) {
          next.delete(code);
        } else {
          next.add(code);
        }
        state.satFilter = (next.size === 0 || next.size >= FILTERABLE_SYSTEMS.length) ? null : next;
      }
      state.selectedKey = null;
      state.hoveredKey = null;
      saveSatFilter();
      syncSatFilterUi(state.lastSatellites, state.lastSatellites);
      render();
    });
  });

  elements.satResetFilterBtn?.addEventListener("click", resetSatFilter);

  window.satellitesScheduleRender = scheduleRender;

  window.satellitesOnTabChange = function satellitesOnTabChange(tabId) {
    if (tabId === "navigationTab" || tabId === "satellitesTab") {
      render();
    }
  };

  window.satellitesOnConnectionChange = function satellitesOnConnectionChange() {
    render();
  };

  window.satellitesOnDataReset = function satellitesOnDataReset() {
    state.selectedKey = null;
    state.hoveredKey = null;
    render();
  };

  window.setInterval(() => {
    if (isConnected() || state.lastRenderHadFreshData) {
      scheduleRender();
    }
  }, 1500);

  syncSatFilterUi([], []);
  initWorldMap();
  initSkyPlot();
  render();
})();
