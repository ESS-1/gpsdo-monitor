(function (global) {
  "use strict";

  const OBSERVE_WINDOW_MS = 4500;

  const NAV_SYSTEM_MASK = {
    GPS: 0x01,
    BDS: 0x02,
    GLONASS: 0x04
  };

  const ALL_SAT_SYSTEMS = ["GPS", "BDS", "GLONASS", "GALILEO", "QZSS", "SBAS", "OTHER"];
  const PRIMARY_SAT_SYSTEMS = ["GPS", "BDS", "GLONASS", "GALILEO"];

  function mapTalkerToSystem(talker, prn) {
    if (talker === "GP") {
      if (typeof prn === "number" && ((prn >= 33 && prn <= 64) || (prn >= 120 && prn <= 158))) {
        return "SBAS";
      }
      return "GPS";
    }
    if (talker === "BD" || talker === "GB") return "BDS";
    if (talker === "GL") return "GLONASS";
    if (talker === "GA") return "GALILEO";
    if (talker === "GQ") return "QZSS";
    if (talker === "GS") return "SBAS";
    if (talker === "GN" && typeof prn === "number") {
      if (prn >= 1 && prn <= 32) return "GPS";
      if (prn >= 33 && prn <= 64) return "SBAS";
      if (prn >= 65 && prn <= 96) return "GLONASS";
      if (prn >= 101 && prn <= 119) return "GALILEO";
      if (prn >= 120 && prn <= 140) return "SBAS";
      if (prn >= 141 && prn <= 158) return "BDS";
      if (prn >= 161 && prn <= 192) return "BDS";
      if (prn >= 193 && prn <= 200) return "QZSS";
      if (prn >= 201 && prn <= 263) return "BDS";
      if (prn >= 301 && prn <= 336) return "GALILEO";
      if (prn >= 401 && prn <= 464) return "BDS";
    }
    return null;
  }

  function nmeaCoordToDecimal(coord, hemi) {
    if (!coord || coord.length < 4) return null;
    const dot = coord.indexOf(".");
    if (dot < 2) return null;
    const degDigits = dot - 2;
    const deg = parseInt(coord.slice(0, degDigits), 10);
    const min = parseFloat(coord.slice(degDigits));
    if (!Number.isFinite(deg) || !Number.isFinite(min)) return null;
    let dec = deg + min / 60;
    if (hemi === "S" || hemi === "W") dec *= -1;
    return dec;
  }

  function makeEmptyFixState() {
    return {
      lat: null,
      lon: null,
      alt: null,
      height: null,
      sepGeoid: null,
      ecefX: null,
      ecefY: null,
      ecefZ: null,
      ecefVX: null,
      ecefVY: null,
      ecefVZ: null,
      pAcc: null,
      iTOW: null,
      numSV: null,
      hdop: null,
      vdop: null,
      pDop: null,
      hAcc: null,
      vAcc: null,
      velN: null,
      velE: null,
      velU: null,
      speed2D: null,
      speed3D: null,
      heading: null,
      sAcc: null,
      cAcc: null,
      fixQuality: null,
      gsaFixType: null,
      posValid: null,
      velValid: null,
      satsUsed: null,
      numSVGPS: null,
      numSVBDS: null,
      numSVGLN: null,
      numSVGAL: null,
      numSVQZSS: null,
      numSVSBAS: null,
      utcTime: null,
      utcDate: null,
      utcFullDate: null,
      dgpsAge: null,
      dgpsStation: null,
      magVar: null,
      magVarDir: null,
      gstRms: null,
      gstSmjr: null,
      gstSmnr: null,
      gstOrient: null,
      stdLat: null,
      stdLon: null,
      stdAlt: null,
      gstUpdatedAt: 0,
      updatedAt: 0
    };
  }

  function createGnssTracker() {
    const state = {
      observedSystemsAt: { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0 },
      observedNmeaAt: {},
      gsaUsedAt: { GPS: new Map(), BDS: new Map(), GLONASS: new Map(), GALILEO: new Map(), QZSS: new Map(), SBAS: new Map() },
      gsaSlotPrns: { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [] },
      gsaEpochAt: { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0 },
      gsaMixedSlots: [],
      gsaMixedEpochAt: 0,
      nmeaPrRes: { GPS: null, BDS: null, GLONASS: null, GALILEO: null, QZSS: null, SBAS: null },
      nmeaMixedResCursor: null,
      gsvBuilders: {},
      nmeaSatellites: { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [], OTHER: [] },
      nmeaSatUpdatedAt: { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0, OTHER: 0 },
      binSatellites: { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [], OTHER: [] },
      binSatUpdatedAt: { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0, OTHER: 0 },
      lastBinSvinfoAt: 0,
      lastUbxNavSatAt: 0,
      hwModel: "",
      swVersion: "",
      antennaStatus: "",
      operatingMode: null,
      versionText: "",
      txtLines: [],
      runTimeMs: null,
      runTimeUpdatedAt: 0,
      navStatus: null,
      navStatusUpdatedAt: 0,
      timeUtc: null,
      timeUtcUpdatedAt: 0,
      navTime: null,
      navTimeUpdatedAt: 0,
      clock: null,
      clockUpdatedAt: 0,
      timTp: null,
      timTpUpdatedAt: 0,
      timTm2: null,
      timTm2UpdatedAt: 0,
      navSvin: null,
      navSvinUpdatedAt: 0,
      navTimels: null,
      navTimelsUpdatedAt: 0,
      ubxRf: null,
      ubxRfUpdatedAt: 0,
      nmeaFix: makeEmptyFixState(),
      binPv: makeEmptyFixState(),
      binPvUpdatedAt: 0,
      binPvSource: "",
      binSvCounts: null,
      binSvCountsUpdatedAt: 0,
      binSol: null,
      binSolUpdatedAt: 0,
      binSolSource: "",
      dop: null,
      dopUpdatedAt: 0
    };

    function markSystem(sys, now) {
      if (sys && Object.prototype.hasOwnProperty.call(state.observedSystemsAt, sys)) {
        state.observedSystemsAt[sys] = now;
      }
    }

    function updateVersionText() {
      const parts = [state.hwModel, state.swVersion].filter(Boolean);
      if (parts.length > 0) {
        state.versionText = parts.join(" · ");
      }
    }

    function recordGsaPrns(sys, prns, now) {
      if (!sys || !state.gsaUsedAt[sys]) return;
      if (now - (state.gsaEpochAt[sys] || 0) > 150) {
        state.gsaUsedAt[sys].clear();
        state.gsaSlotPrns[sys] = [];
      }
      state.gsaEpochAt[sys] = now;
      for (const prn of prns) {
        state.gsaUsedAt[sys].set(prn, now);
        state.gsaSlotPrns[sys].push(prn);
      }
    }

    function feedNmeaPayload(payload) {
      const now = Date.now();
      const fields = payload.split(",");
      const head = fields[0] || "";

      if (head === "PCAS06" || (head.endsWith("TXT") && fields.length >= 5)) {
        const text = fields.slice(head === "PCAS06" ? 1 : 4).join(",").trim();
        if (text.length > 0) {
          if (/^(?:IC=|MOD=|HW=|HW\s+)/i.test(text)) {
            state.hwModel = text;
            updateVersionText();
          } else if (/^(?:SW=|FWVER=|ROM CORE\b|ROM BASE\b)/i.test(text)) {
            state.swVersion = text;
            updateVersionText();
          } else if (/^ANTENNA\b/i.test(text) || /^ANTSTATUS=/i.test(text)) {
            state.antennaStatus = text.replace(/^ANTSTATUS=/i, "ANTENNA ");
          } else if (/^MO=[GBRE]+$/i.test(text)) {
            const mo = text.slice(3).toUpperCase();
            state.operatingMode = {
              raw: mo,
              gps: mo.includes("G"),
              bds: mo.includes("B"),
              glonass: mo.includes("R"),
              source: "$GPTXT MO"
            };
          } else if (head === "PCAS06" || /^(?:CASIC|u-blox|ALLYSTAR|CYNOSURE|TAU\d|HD\d)/i.test(text)) {
            if (!state.swVersion && !state.hwModel && !state.versionText) {
              state.versionText = text;
            }
          }
          state.txtLines.unshift({ time: new Date(now).toLocaleTimeString(), text });
          if (state.txtLines.length > 10) {
            state.txtLines.pop();
          }
        }
      }

      if (head.length < 5) {
        return;
      }

      const talker = head.slice(0, 2);
      const sentence = head.slice(2);
      state.observedNmeaAt[sentence] = now;

      if (talker === "GP") markSystem("GPS", now);
      if (talker === "BD" || talker === "GB") markSystem("BDS", now);
      if (talker === "GL") markSystem("GLONASS", now);
      if (talker === "GA") markSystem("GALILEO", now);
      if (talker === "GQ") markSystem("QZSS", now);
      if (talker === "GS") markSystem("SBAS", now);

      const mapNmeaSystemId = (sysId) => {
        if (sysId === 1) return "GPS";
        if (sysId === 2) return "GLONASS";
        if (sysId === 3) return "GALILEO";
        if (sysId === 4) return "BDS";
        if (sysId === 5) return state.gsaSlotPrns.QZSS.length > 0 ? "QZSS" : "BDS";
        if (sysId === 6) return "QZSS";
        return null;
      };

      if (sentence === "GSA") {
        // NMEA 4.10 systemId may appear in field 18: 1=GPS, 2=GLONASS, 3=Galileo, 4=BDS, 5=QZSS/BDS, 6=QZSS
        let sys = (talker === "GN" || talker === "GP") ? null : mapTalkerToSystem(talker);
        if (!sys && fields.length >= 19 && /^\d+$/.test(fields[18].trim())) {
          sys = mapNmeaSystemId(parseInt(fields[18].trim(), 10));
        }
        const prns = [];
        for (let i = 3; i <= 14 && i < fields.length; i += 1) {
          const prn = parseInt(fields[i], 10);
          if (Number.isFinite(prn) && prn > 0) {
            prns.push(prn);
          }
        }
        if (sys) {
          markSystem(sys, now);
          recordGsaPrns(sys, prns, now);
        } else {
          if (now - state.gsaMixedEpochAt > 150) {
            state.gsaMixedSlots = [];
          }
          state.gsaMixedEpochAt = now;
          const buckets = { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [] };
          const resolverTalker = talker === "GP" ? "GP" : "GN";
          for (const prn of prns) {
            const guessed = mapTalkerToSystem(resolverTalker, prn);
            state.gsaMixedSlots.push({ sys: guessed || null, prn });
            if (guessed && buckets[guessed]) {
              buckets[guessed].push(prn);
            }
          }
          for (const key of ["GPS", "BDS", "GLONASS", "GALILEO", "QZSS", "SBAS"]) {
            if (buckets[key].length > 0) {
              markSystem(key, now);
              recordGsaPrns(key, buckets[key], now);
            }
          }
        }
        if (fields[2]) {
          const fixType = parseInt(fields[2], 10);
          if (fixType >= 1 && fixType <= 3) {
            state.nmeaFix.gsaFixType = fixType;
          }
        }
        if (fields[15]) {
          const pdop = parseFloat(fields[15]);
          if (Number.isFinite(pdop)) {
            state.nmeaFix.pDop = pdop;
          }
        }
        if (fields[16]) {
          const hdop = parseFloat(fields[16]);
          if (Number.isFinite(hdop)) {
            state.nmeaFix.hdop = hdop;
          }
        }
        if (fields[17]) {
          const vdop = parseFloat(fields[17]);
          if (Number.isFinite(vdop)) {
            state.nmeaFix.vdop = vdop;
          }
        }
        state.nmeaFix.updatedAt = now;
        return;
      }

      if (sentence === "GRS" && fields.length >= 15) {
        // $xxGRS,hhmmss.ss,mode,r1..r12[,systemId,signalId]
        let sys = (talker === "GN" || talker === "GP") ? null : mapTalkerToSystem(talker);
        if (!sys && fields.length >= 16 && /^\d+$/.test((fields[15] || "").trim())) {
          sys = mapNmeaSystemId(parseInt(fields[15].trim(), 10));
        }
        const utcTag = (fields[1] || "").trim();
        if (!sys && talker === "GN" && state.gsaMixedSlots.length > 0 && now - state.gsaMixedEpochAt <= OBSERVE_WINDOW_MS) {
          const prevCursor = state.nmeaMixedResCursor;
          const sameEpoch = Boolean(prevCursor && utcTag && prevCursor.utcTag === utcTag && (now - prevCursor.updatedAt) <= 150);
          const offset = sameEpoch ? prevCursor.count : 0;
          if (!sameEpoch) {
            for (const key of ["GPS", "BDS", "GLONASS", "GALILEO", "QZSS", "SBAS"]) {
              state.nmeaPrRes[key] = { utcTag, count: 0, updatedAt: now, residuals: new Map() };
            }
          }
          for (let i = 0; i < 12 && (3 + i) < fields.length; i += 1) {
            const slot = state.gsaMixedSlots[offset + i];
            if (!slot || !slot.sys) continue;
            const rawRes = (fields[3 + i] || "").trim();
            if (!rawRes) continue;
            const val = parseFloat(rawRes);
            if (Number.isFinite(val)) {
              if (!state.nmeaPrRes[slot.sys]) {
                state.nmeaPrRes[slot.sys] = { utcTag, count: 0, updatedAt: now, residuals: new Map() };
              }
              state.nmeaPrRes[slot.sys].updatedAt = now;
              state.nmeaPrRes[slot.sys].residuals.set(slot.prn, val);
            }
          }
          state.nmeaMixedResCursor = {
            utcTag,
            count: offset + 12,
            updatedAt: now
          };
          return;
        }
        if (!sys) {
          sys = talker === "GP"
            ? "GPS"
            : (state.gsaSlotPrns.GPS.length > 0
              ? "GPS"
              : (["BDS", "GLONASS", "GALILEO", "QZSS", "SBAS"].find((k) => state.gsaSlotPrns[k].length > 0) || "GPS"));
        }
        const slotPrns = state.gsaSlotPrns[sys] || [];
        if (slotPrns.length > 0) {
          const prev = state.nmeaPrRes[sys];
          const sameEpoch = Boolean(prev && utcTag && prev.utcTag === utcTag && (now - prev.updatedAt) <= 150);
          const offset = sameEpoch ? prev.count : 0;
          const residuals = sameEpoch ? prev.residuals : new Map();
          for (let i = 0; i < 12 && (3 + i) < fields.length; i += 1) {
            const prn = slotPrns[offset + i];
            if (!prn) continue;
            const rawRes = (fields[3 + i] || "").trim();
            if (!rawRes) continue;
            const val = parseFloat(rawRes);
            if (Number.isFinite(val)) {
              residuals.set(prn, val);
            }
          }
          state.nmeaPrRes[sys] = {
            utcTag,
            count: offset + 12,
            updatedAt: now,
            residuals
          };
        }
        return;
      }

      if (sentence === "GSV" && fields.length >= 4) {
        const totalMsgs = parseInt(fields[1], 10);
        const msgNum = parseInt(fields[2], 10);
        if (!Number.isFinite(totalMsgs) || !Number.isFinite(msgNum) || totalMsgs < 1 || msgNum < 1) {
          return;
        }
        const sys = (talker === "GN" || talker === "GP") ? null : mapTalkerToSystem(talker);
        const builderKey = head;
        const existingBuilder = state.gsvBuilders[builderKey];
        if (msgNum === 1 || !existingBuilder || existingBuilder.totalMsgs !== totalMsgs) {
          state.gsvBuilders[builderKey] = {
            totalMsgs,
            parts: new Map()
          };
        }
        const builder = state.gsvBuilders[builderKey];
        const partItems = [];
        for (let i = 4; i + 3 < fields.length; i += 4) {
          const svid = parseInt(fields[i], 10);
          if (!Number.isFinite(svid) || svid <= 0) continue;
          const elev = parseInt(fields[i + 1], 10);
          const azim = parseInt(fields[i + 2], 10);
          const cno = parseInt(fields[i + 3], 10);
          const satSys = sys || mapTalkerToSystem(talker, svid);
          if (!satSys) continue;
          markSystem(satSys, now);
          const usedTs = state.gsaUsedAt[satSys]?.get(svid) || 0;
          partItems.push({
            system: satSys,
            svid,
            elev: Number.isFinite(elev) ? elev : null,
            azim: Number.isFinite(azim) ? azim : null,
            cno: Number.isFinite(cno) ? cno : 0,
            used: now - usedTs <= OBSERVE_WINDOW_MS,
            source: "NMEA"
          });
        }
        if (msgNum <= totalMsgs) {
          builder.parts.set(msgNum, partItems);
        }
        if (builder.parts.size >= totalMsgs) {
          const allItems = [];
          for (let partIdx = 1; partIdx <= totalMsgs; partIdx += 1) {
            const chunk = builder.parts.get(partIdx);
            if (chunk) allItems.push(...chunk);
          }
          const grouped = { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [] };
          for (const sat of allItems) {
            if (grouped[sat.system]) {
              grouped[sat.system].push(sat);
            }
          }
          if (sys && grouped[sys]) {
            state.nmeaSatellites[sys] = grouped[sys];
            state.nmeaSatUpdatedAt[sys] = now;
          } else {
            if (talker === "GP" && allItems.length === 0) {
              state.nmeaSatellites.GPS = [];
              state.nmeaSatUpdatedAt.GPS = now;
            }
            for (const key of ["GPS", "BDS", "GLONASS", "GALILEO", "QZSS", "SBAS"]) {
              if (grouped[key].length > 0) {
                state.nmeaSatellites[key] = grouped[key];
                state.nmeaSatUpdatedAt[key] = now;
              }
            }
          }
          delete state.gsvBuilders[builderKey];
        }
        return;
      }

      if (sentence === "GGA" && fields.length >= 10) {
        if (fields[1]) {
          state.nmeaFix.utcTime = fields[1];
        }
        const lat = nmeaCoordToDecimal(fields[2], fields[3]);
        const lon = nmeaCoordToDecimal(fields[4], fields[5]);
        if (lat !== null && lon !== null) {
          state.nmeaFix.lat = lat;
          state.nmeaFix.lon = lon;
        }
        const qual = parseInt(fields[6], 10);
        if (Number.isFinite(qual)) state.nmeaFix.fixQuality = qual;
        const sats = parseInt(fields[7], 10);
        if (Number.isFinite(sats)) state.nmeaFix.satsUsed = sats;
        const hdop = parseFloat(fields[8]);
        if (Number.isFinite(hdop)) state.nmeaFix.hdop = hdop;
        const alt = parseFloat(fields[9]);
        if (Number.isFinite(alt)) state.nmeaFix.alt = alt;
        if (fields.length >= 12) {
          const sep = parseFloat(fields[11]);
          if (Number.isFinite(sep)) {
            state.nmeaFix.sepGeoid = sep;
          }
        }
        if (Number.isFinite(state.nmeaFix.alt) && Number.isFinite(state.nmeaFix.sepGeoid)) {
          state.nmeaFix.height = state.nmeaFix.alt + state.nmeaFix.sepGeoid;
        }
        if (fields.length >= 14 && fields[13]) {
          const age = parseFloat(fields[13]);
          state.nmeaFix.dgpsAge = Number.isFinite(age) && age >= 0 ? age : null;
        } else {
          state.nmeaFix.dgpsAge = null;
        }
        if (fields.length >= 15 && fields[14] && fields[14].trim() !== "") {
          state.nmeaFix.dgpsStation = fields[14].trim();
        } else {
          state.nmeaFix.dgpsStation = null;
        }
        state.nmeaFix.updatedAt = now;
        return;
      }

      if (sentence === "RMC" && fields.length >= 10) {
        if (fields[1]) {
          state.nmeaFix.utcTime = fields[1];
        }
        if (fields[9]) {
          state.nmeaFix.utcDate = fields[9];
        }
        const active = fields[2] === "A";
        if (active) {
          const lat = nmeaCoordToDecimal(fields[3], fields[4]);
          const lon = nmeaCoordToDecimal(fields[5], fields[6]);
          if (lat !== null && lon !== null) {
            state.nmeaFix.lat = lat;
            state.nmeaFix.lon = lon;
          }
          const knots = parseFloat(fields[7]);
          if (Number.isFinite(knots)) {
            state.nmeaFix.speed2D = knots * 0.514444444;
          }
          const cog = parseFloat(fields[8]);
          if (Number.isFinite(cog)) {
            state.nmeaFix.heading = cog;
          }
          if (state.nmeaFix.fixQuality === null || state.nmeaFix.fixQuality === 0) {
            state.nmeaFix.fixQuality = 1;
          }
        } else if (fields[2] === "V") {
          state.nmeaFix.fixQuality = 0;
        }
        if (fields.length >= 12 && fields[10] && (fields[11] === "E" || fields[11] === "W")) {
          const mv = parseFloat(fields[10]);
          if (Number.isFinite(mv) && mv >= 0 && mv <= 180) {
            state.nmeaFix.magVar = mv;
            state.nmeaFix.magVarDir = fields[11];
          } else {
            state.nmeaFix.magVar = null;
            state.nmeaFix.magVarDir = null;
          }
        } else {
          state.nmeaFix.magVar = null;
          state.nmeaFix.magVarDir = null;
        }
        state.nmeaFix.updatedAt = now;
        return;
      }

      if (sentence === "VTG" && fields.length >= 8) {
        const cog = parseFloat(fields[1]);
        if (Number.isFinite(cog)) {
          state.nmeaFix.heading = cog;
        }
        const kmh = parseFloat(fields[7]);
        const knots = parseFloat(fields[5]);
        if (Number.isFinite(kmh)) {
          state.nmeaFix.speed2D = kmh / 3.6;
        } else if (Number.isFinite(knots)) {
          state.nmeaFix.speed2D = knots * 0.514444444;
        }
        state.nmeaFix.updatedAt = now;
        return;
      }

      if (sentence === "GLL" && fields.length >= 7) {
        if (fields[5]) {
          state.nmeaFix.utcTime = fields[5];
        }
        if (fields[6] === "A") {
          const lat = nmeaCoordToDecimal(fields[1], fields[2]);
          const lon = nmeaCoordToDecimal(fields[3], fields[4]);
          if (lat !== null && lon !== null) {
            state.nmeaFix.lat = lat;
            state.nmeaFix.lon = lon;
          }
          if (state.nmeaFix.fixQuality === null || state.nmeaFix.fixQuality === 0) {
            state.nmeaFix.fixQuality = 1;
          }
        } else if (fields[6] === "V" && (state.nmeaFix.fixQuality === null || state.nmeaFix.fixQuality === 1)) {
          state.nmeaFix.fixQuality = 0;
        }
        state.nmeaFix.updatedAt = now;
        return;
      }

      if (sentence === "ZDA" && fields.length >= 5) {
        if (fields[1]) {
          state.nmeaFix.utcTime = fields[1];
        }
        const day = parseInt(fields[2], 10);
        const month = parseInt(fields[3], 10);
        const year = parseInt(fields[4], 10);
        if (Number.isFinite(day) && Number.isFinite(month) && Number.isFinite(year) && year >= 1980 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
          const pad2 = (n) => String(n).padStart(2, "0");
          state.nmeaFix.utcFullDate = `${year}-${pad2(month)}-${pad2(day)}`;
          state.nmeaFix.utcDate = `${pad2(day)}${pad2(month)}${String(year).slice(-2)}`;
        }
        state.nmeaFix.updatedAt = now;
        return;
      }

      if (sentence === "GST" && fields.length >= 9) {
        if (fields[1]) {
          state.nmeaFix.utcTime = fields[1];
        }
        const numOrNull = (s) => {
          const v = parseFloat(s);
          return Number.isFinite(v) && v >= 0 ? v : null;
        };
        const orientVal = parseFloat(fields[5]);
        state.nmeaFix.gstRms = numOrNull(fields[2]);
        state.nmeaFix.gstSmjr = numOrNull(fields[3]);
        state.nmeaFix.gstSmnr = numOrNull(fields[4]);
        state.nmeaFix.gstOrient = Number.isFinite(orientVal) ? orientVal : null;
        state.nmeaFix.stdLat = numOrNull(fields[6]);
        state.nmeaFix.stdLon = numOrNull(fields[7]);
        state.nmeaFix.stdAlt = numOrNull(fields[8]);
        state.nmeaFix.gstUpdatedAt = now;
        state.nmeaFix.updatedAt = now;
      }
    }

    function feedAsbinDecoded(decoded, now) {
      if (decoded.type === "NAV-SVINFO") {
        state.lastBinSvinfoAt = now;
        const grouped = { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [], OTHER: [] };
        const usedCounts = { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0 };
        let totalUsed = 0;
        for (const sat of decoded.data.satellites || []) {
          const targetSys = Object.prototype.hasOwnProperty.call(grouped, sat.system) ? sat.system : "OTHER";
          grouped[targetSys].push({ ...sat, system: targetSys, source: "ASBIN" });
          markSystem(targetSys, now);
          if (sat.used) {
            if (Object.prototype.hasOwnProperty.call(usedCounts, targetSys)) {
              usedCounts[targetSys] += 1;
            }
            totalUsed += 1;
          }
        }
        for (const sys of ALL_SAT_SYSTEMS) {
          state.binSatellites[sys] = grouped[sys];
          state.binSatUpdatedAt[sys] = now;
        }
        state.binSvCounts = {
          total: totalUsed,
          gps: usedCounts.GPS,
          bds: usedCounts.BDS,
          glonass: usedCounts.GLONASS,
          galileo: usedCounts.GALILEO,
          qzss: usedCounts.QZSS,
          sbas: usedCounts.SBAS
        };
        state.binSvCountsUpdatedAt = now;
      } else if (decoded.type === "NAV-POSLLH") {
        const pos = decoded.data;
        const valid = Math.abs(pos.lat) > 1e-6 || Math.abs(pos.lon) > 1e-6;
        state.binPvUpdatedAt = now;
        state.binPvSource = "ASBIN NAV-POSLLH";
        state.binPv.updatedAt = now;
        state.binPv.iTOW = Number.isFinite(pos.iTOW) ? pos.iTOW : state.binPv.iTOW;
        state.binPv.posValid = valid ? 7 : 0;
        state.binPv.fixQuality = valid ? 7 : 0;
        if (valid) {
          state.binPv.lat = pos.lat;
          state.binPv.lon = pos.lon;
          state.binPv.height = pos.height;
          state.binPv.sepGeoid = pos.sepGeoid;
          state.binPv.alt = pos.alt;
          state.binPv.hAcc = pos.hAcc;
          state.binPv.vAcc = pos.vAcc;
        }
      } else if (decoded.type === "NAV-POSECEF") {
        const ecef = decoded.data;
        if (!state.binSol) state.binSol = makeEmptyFixState();
        state.binSol.iTOW = Number.isFinite(ecef.iTOW) ? ecef.iTOW : state.binSol.iTOW;
        state.binSol.ecefX = ecef.ecefX;
        state.binSol.ecefY = ecef.ecefY;
        state.binSol.ecefZ = ecef.ecefZ;
        state.binSol.pAcc = ecef.pAcc;
        state.binSolUpdatedAt = now;
        state.binSolSource = "ASBIN NAV-POSECEF";
      } else if (decoded.type === "NAV-VELECEF") {
        const vel = decoded.data;
        if (!state.binSol) state.binSol = makeEmptyFixState();
        state.binSol.iTOW = Number.isFinite(vel.iTOW) ? vel.iTOW : state.binSol.iTOW;
        state.binSol.ecefVX = vel.ecefVX;
        state.binSol.ecefVY = vel.ecefVY;
        state.binSol.ecefVZ = vel.ecefVZ;
        state.binSol.sAcc = vel.sAcc;
        state.binSolUpdatedAt = now;
        if (!state.binSolSource) state.binSolSource = "ASBIN NAV-VELECEF";
      } else if (decoded.type === "NAV-VELNED") {
        const vel = decoded.data;
        state.binPvUpdatedAt = now;
        if (!state.binPvSource) state.binPvSource = "ASBIN NAV-VELNED";
        state.binPv.updatedAt = now;
        state.binPv.iTOW = Number.isFinite(vel.iTOW) ? vel.iTOW : state.binPv.iTOW;
        state.binPv.velValid = 1;
        state.binPv.velN = vel.velN;
        state.binPv.velE = vel.velE;
        state.binPv.velU = vel.velU;
        state.binPv.speed2D = vel.speed2D;
        state.binPv.speed3D = vel.speed3D;
        state.binPv.heading = vel.heading;
        state.binPv.sAcc = vel.sAcc;
        state.binPv.cAcc = vel.cAcc;
      } else if (decoded.type === "NAV-DOP") {
        state.dop = decoded.data;
        state.dopUpdatedAt = now;
      } else if (decoded.type === "NAV-TIMEUTC") {
        state.timeUtc = { ...decoded.data, protocol: "ASBIN" };
        state.timeUtcUpdatedAt = now;
      } else if (decoded.type === "NAV-TIME") {
        state.navTime = decoded.data;
        state.navTimeUpdatedAt = now;
      } else if (decoded.type === "NAV-CLOCK") {
        state.clock = { ...decoded.data, protocol: "ASBIN" };
        state.clockUpdatedAt = now;
      } else if (decoded.type === "TIM-TP") {
        state.timTp = { ...decoded.data, protocol: "ASBIN" };
        state.timTpUpdatedAt = now;
      } else if (decoded.type === "NAV-SVIN") {
        state.navSvin = decoded.data;
        state.navSvinUpdatedAt = now;
      } else if (decoded.type === "NAV-AUTO") {
        const auto = decoded.data;
        state.binPv.autoFixState = auto.fixState;
        if (auto.lat !== null && auto.lon !== null && now - state.binPvUpdatedAt > 500) {
          state.binPvUpdatedAt = now;
          state.binPvSource = "ASBIN NAV-AUTO";
          state.binPv.updatedAt = now;
          state.binPv.lat = auto.lat;
          state.binPv.lon = auto.lon;
          if (auto.alt !== null) state.binPv.alt = auto.alt;
          state.binPv.posValid = auto.fixState > 0 ? 7 : 0;
          state.binPv.fixQuality = auto.fixState > 0 ? 7 : 0;
        }
        const validCalendar =
          Number.isFinite(auto.year) && auto.year >= 1980 && auto.year <= 2199 &&
          Number.isFinite(auto.month) && auto.month >= 1 && auto.month <= 12 &&
          Number.isFinite(auto.day) && auto.day >= 1 && auto.day <= 31 &&
          Number.isFinite(auto.hour) && auto.hour >= 0 && auto.hour <= 23 &&
          Number.isFinite(auto.min) && auto.min >= 0 && auto.min <= 59 &&
          Number.isFinite(auto.sec) && auto.sec >= 0 && auto.sec <= 60;
        const hasFreshTimeUtc = state.timeUtc && state.timeUtc.source !== "ASBIN NAV-AUTO" && (now - state.timeUtcUpdatedAt <= 2500);
        if (validCalendar && !hasFreshTimeUtc) {
          state.timeUtc = {
            year: auto.year,
            month: auto.month,
            day: auto.day,
            hour: auto.hour,
            min: auto.min,
            sec: auto.sec,
            valid: auto.fixState > 0 ? 0x07 : 0x00,
            protocol: "ASBIN",
            source: "ASBIN NAV-AUTO"
          };
          state.timeUtcUpdatedAt = now;
        }
      } else if (decoded.type === "MON-VER") {
        if (decoded.data.hwVersion) state.hwModel = decoded.data.hwVersion;
        if (decoded.data.swVersion) state.swVersion = decoded.data.swVersion;
        updateVersionText();
      }
    }

    function feedCasicDecoded(decoded, now) {
      if (decoded.type === "NAV-SVINFO") {
        state.lastBinSvinfoAt = now;
        const sys = decoded.data.system;
        markSystem(sys, now);
        state.binSatellites[sys] = decoded.data.satellites.map((s) => ({
          ...s,
          source: "CASIC"
        }));
        state.binSatUpdatedAt[sys] = now;
      } else if (decoded.type === "NAV-STATUS") {
        state.navStatus = decoded.data;
        state.navStatusUpdatedAt = now;
      } else if (decoded.type === "NAV-TIMEUTC") {
        state.timeUtc = { ...decoded.data, protocol: "CASIC" };
        state.timeUtcUpdatedAt = now;
      } else if (decoded.type === "NAV-PV") {
        const pv = decoded.data;
        if (pv.system & NAV_SYSTEM_MASK.GPS) markSystem("GPS", now);
        if (pv.system & NAV_SYSTEM_MASK.BDS) markSystem("BDS", now);
        if (pv.system & NAV_SYSTEM_MASK.GLONASS) markSystem("GLONASS", now);

        state.binPvUpdatedAt = now;
        state.binPvSource = "CASIC NAV-PV";
        state.binPv.posValid = pv.posValid;
        state.binPv.velValid = pv.velValid;
        state.binPv.satsUsed = pv.numSV;
        state.binPv.numSVGPS = pv.numSVGPS;
        state.binPv.numSVBDS = pv.numSVBDS;
        state.binPv.numSVGLN = pv.numSVGLN;
        state.binPv.pDop = pv.pDop;
        state.binPv.updatedAt = now;

        if (pv.posValid > 0 && pv.lat !== null && pv.lon !== null) {
          state.binPv.lat = pv.lat;
          state.binPv.lon = pv.lon;
          state.binPv.height = pv.height;
          state.binPv.sepGeoid = pv.sepGeoid;
          state.binPv.alt = pv.alt;
          state.binPv.hAcc = pv.hAcc;
          state.binPv.vAcc = pv.vAcc;
          state.binPv.fixQuality = pv.posValid;
        } else if (pv.posValid === 0) {
          state.binPv.fixQuality = 0;
        }

        if (pv.velValid > 0) {
          state.binPv.velN = pv.velN;
          state.binPv.velE = pv.velE;
          state.binPv.velU = pv.velU;
          state.binPv.speed2D = pv.speed2D;
          state.binPv.speed3D = pv.speed3D;
          state.binPv.heading = pv.heading;
          state.binPv.sAcc = pv.sAcc;
          state.binPv.cAcc = pv.cAcc;
        }
      } else if (decoded.type === "NAV-DOP") {
        state.dop = decoded.data;
        state.dopUpdatedAt = now;
      } else if (decoded.type === "NAV-SOL") {
        const sol = decoded.data;
        if (sol.system & NAV_SYSTEM_MASK.GPS) markSystem("GPS", now);
        if (sol.system & NAV_SYSTEM_MASK.BDS) markSystem("BDS", now);
        if (sol.system & NAV_SYSTEM_MASK.GLONASS) markSystem("GLONASS", now);
        state.binSol = sol;
        state.binSolUpdatedAt = now;
        state.binSolSource = "CASIC NAV-SOL";
      } else if (decoded.type === "NAV-CLOCK") {
        state.clock = { ...decoded.data, protocol: "CASIC" };
        state.clockUpdatedAt = now;
      } else if (decoded.type === "TIM-TP") {
        state.timTp = { ...decoded.data, protocol: "CASIC" };
        state.timTpUpdatedAt = now;
      } else if (decoded.type === "MON-VER") {
        if (decoded.data.hwVersion) state.hwModel = decoded.data.hwVersion;
        if (decoded.data.swVersion) state.swVersion = decoded.data.swVersion;
        updateVersionText();
      }
    }

    function mapUbxFixToPosValid(pvt) {
      if (!pvt) return 0;
      if (pvt.fixType === 5) return 9; // Time Only
      if (!pvt.gnssFixOk && pvt.fixType === 0) return 0;
      if (pvt.fixType === 1) return 4; // DR
      if (pvt.fixType === 2) return 6; // 2D
      if (pvt.fixType === 3) return 7; // 3D
      if (pvt.fixType === 4) return 8; // GNSS+DR
      return pvt.gnssFixOk ? 7 : 0;
    }

    function feedUbxDecoded(decoded, now) {
      if (decoded.type === "NAV-SAT" || decoded.type === "NAV-SVINFO") {
        const isNavSat = decoded.type === "NAV-SAT";
        if (!isNavSat && state.lastUbxNavSatAt > 0 && now - state.lastUbxNavSatAt <= OBSERVE_WINDOW_MS) {
          return;
        }
        if (isNavSat) {
          state.lastUbxNavSatAt = now;
        }
        state.lastBinSvinfoAt = now;
        const grouped = { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [], OTHER: [] };
        const usedCounts = { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0 };
        let totalUsed = 0;
        for (const sat of decoded.data.satellites || []) {
          const targetSys = Object.prototype.hasOwnProperty.call(grouped, sat.system) ? sat.system : "OTHER";
          grouped[targetSys].push({ ...sat, system: targetSys, source: "UBX" });
          markSystem(targetSys, now);
          if (sat.used) {
            if (Object.prototype.hasOwnProperty.call(usedCounts, targetSys)) {
              usedCounts[targetSys] += 1;
            }
            totalUsed += 1;
          }
        }
        for (const sys of ALL_SAT_SYSTEMS) {
          state.binSatellites[sys] = grouped[sys];
          state.binSatUpdatedAt[sys] = now;
        }
        state.binSvCounts = {
          total: totalUsed,
          gps: usedCounts.GPS,
          bds: usedCounts.BDS,
          glonass: usedCounts.GLONASS,
          galileo: usedCounts.GALILEO,
          qzss: usedCounts.QZSS,
          sbas: usedCounts.SBAS
        };
        state.binSvCountsUpdatedAt = now;
      } else if (decoded.type === "NAV-PVT") {
        const pv = decoded.data;
        const posValid = mapUbxFixToPosValid(pv);
        state.binPvUpdatedAt = now;
        state.binPvSource = "UBX NAV-PVT";
        state.binPv.updatedAt = now;
        state.binPv.iTOW = Number.isFinite(pv.iTOW) ? pv.iTOW : state.binPv.iTOW;
        state.binPv.posValid = posValid;
        state.binPv.velValid = pv.gnssFixOk && pv.fixType >= 1 && pv.fixType <= 4 ? 1 : 0;
        state.binPv.fixQuality = posValid;
        state.binPv.ubxFixType = pv.fixType;
        state.binPv.ubxDiffSoln = pv.diffSoln;
        state.binPv.ubxCarrSoln = pv.carrSoln;
        state.binPv.satsUsed = pv.numSV;
        state.binPv.pDop = pv.pDop;
        if (pv.gnssFixOk || pv.fixType >= 2) {
          state.binPv.lat = pv.lat;
          state.binPv.lon = pv.lon;
          state.binPv.height = pv.height;
          state.binPv.alt = pv.alt;
          state.binPv.sepGeoid = pv.sepGeoid;
          state.binPv.hAcc = pv.hAcc;
          state.binPv.vAcc = pv.vAcc;
          state.binPv.velN = pv.velN;
          state.binPv.velE = pv.velE;
          state.binPv.velU = pv.velU;
          state.binPv.speed2D = pv.speed2D;
          state.binPv.speed3D = pv.speed3D;
          state.binPv.heading = pv.heading;
          state.binPv.sAcc = pv.sAcc;
          state.binPv.cAcc = pv.cAcc;
        }
        const validCalendar =
          Number.isFinite(pv.year) && pv.year >= 1980 && pv.year <= 2199 &&
          Number.isFinite(pv.month) && pv.month >= 1 && pv.month <= 12 &&
          Number.isFinite(pv.day) && pv.day >= 1 && pv.day <= 31;
        const hasDedicatedUtc = state.timeUtc && state.timeUtc.source !== "UBX NAV-PVT" && (now - state.timeUtcUpdatedAt <= 2500);
        if (validCalendar && !hasDedicatedUtc) {
          state.timeUtc = {
            iTOW: pv.iTOW,
            tAccNs: pv.tAcc,
            nano: pv.nano,
            ms: Math.max(0, Math.min(999, Math.round(pv.nano / 1e6))),
            year: pv.year,
            month: pv.month,
            day: pv.day,
            hour: pv.hour,
            min: pv.min,
            sec: pv.sec,
            valid: pv.valid,
            protocol: "UBX",
            source: "UBX NAV-PVT"
          };
          state.timeUtcUpdatedAt = now;
        }
      } else if (decoded.type === "NAV-POSLLH") {
        const pos = decoded.data;
        const valid = Math.abs(pos.lat) > 1e-6 || Math.abs(pos.lon) > 1e-6;
        state.binPvUpdatedAt = now;
        if (!state.binPvSource) state.binPvSource = "UBX NAV-POSLLH";
        state.binPv.updatedAt = now;
        state.binPv.iTOW = Number.isFinite(pos.iTOW) ? pos.iTOW : state.binPv.iTOW;
        if (valid) {
          state.binPv.lat = pos.lat;
          state.binPv.lon = pos.lon;
          state.binPv.height = pos.height;
          state.binPv.sepGeoid = pos.sepGeoid;
          state.binPv.alt = pos.alt;
          state.binPv.hAcc = pos.hAcc;
          state.binPv.vAcc = pos.vAcc;
          if (state.binPv.posValid === null || state.binPv.posValid === 0) {
            state.binPv.posValid = 7;
            state.binPv.fixQuality = 7;
          }
        }
      } else if (decoded.type === "NAV-POSECEF") {
        const ecef = decoded.data;
        if (!state.binSol) state.binSol = makeEmptyFixState();
        state.binSol.iTOW = Number.isFinite(ecef.iTOW) ? ecef.iTOW : state.binSol.iTOW;
        state.binSol.ecefX = ecef.ecefX;
        state.binSol.ecefY = ecef.ecefY;
        state.binSol.ecefZ = ecef.ecefZ;
        state.binSol.pAcc = ecef.pAcc;
        state.binSolUpdatedAt = now;
        state.binSolSource = "UBX NAV-POSECEF";
      } else if (decoded.type === "NAV-VELECEF") {
        const vel = decoded.data;
        if (!state.binSol) state.binSol = makeEmptyFixState();
        state.binSol.iTOW = Number.isFinite(vel.iTOW) ? vel.iTOW : state.binSol.iTOW;
        state.binSol.ecefVX = vel.ecefVX;
        state.binSol.ecefVY = vel.ecefVY;
        state.binSol.ecefVZ = vel.ecefVZ;
        state.binSol.sAcc = vel.sAcc;
        state.binSolUpdatedAt = now;
        if (!state.binSolSource) state.binSolSource = "UBX NAV-VELECEF";
      } else if (decoded.type === "NAV-SOL") {
        const sol = decoded.data;
        const posValid = mapUbxFixToPosValid(sol);
        if (!state.binSol) state.binSol = makeEmptyFixState();
        state.binSol.iTOW = Number.isFinite(sol.iTOW) ? sol.iTOW : state.binSol.iTOW;
        state.binSol.posValid = posValid;
        state.binSol.velValid = sol.gnssFixOk && sol.fixType >= 1 && sol.fixType <= 4 ? 1 : 0;
        state.binSol.fixQuality = posValid;
        state.binSol.numSV = sol.numSV;
        state.binSol.pDop = sol.pDop;
        state.binSol.ecefX = sol.ecefX;
        state.binSol.ecefY = sol.ecefY;
        state.binSol.ecefZ = sol.ecefZ;
        state.binSol.pAcc = sol.pAcc;
        state.binSol.ecefVX = sol.ecefVX;
        state.binSol.ecefVY = sol.ecefVY;
        state.binSol.ecefVZ = sol.ecefVZ;
        state.binSol.sAcc = sol.sAcc;
        state.binSolUpdatedAt = now;
        state.binSolSource = "UBX NAV-SOL";
        const pvtFresh = state.binPvSource === "UBX NAV-PVT" && state.binPvUpdatedAt > 0 && (now - state.binPvUpdatedAt <= OBSERVE_WINDOW_MS);
        if (!pvtFresh) {
          state.binPv.posValid = posValid;
          state.binPv.fixQuality = posValid;
          state.binPv.ubxFixType = sol.fixType;
          state.binPv.ubxDiffSoln = sol.diffSoln;
          state.binPv.satsUsed = sol.numSV;
          state.binPv.pDop = sol.pDop;
        }
      } else if (decoded.type === "NAV-STATUS") {
        const st = decoded.data;
        const posValid = mapUbxFixToPosValid(st);
        const pvtFresh = state.binPvSource === "UBX NAV-PVT" && state.binPvUpdatedAt > 0 && (now - state.binPvUpdatedAt <= OBSERVE_WINDOW_MS);
        if (!pvtFresh) {
          state.binPv.posValid = posValid;
          state.binPv.fixQuality = posValid;
          state.binPv.ubxFixType = st.fixType;
          state.binPv.ubxDiffSoln = st.diffSoln;
          if (!state.binSol) state.binSol = makeEmptyFixState();
          state.binSol.posValid = posValid;
          state.binSolUpdatedAt = now;
          if (!state.binSolSource) state.binSolSource = "UBX NAV-STATUS";
        }
      } else if (decoded.type === "NAV-VELNED") {
        const vn = decoded.data;
        const pvtFresh = state.binPvSource === "UBX NAV-PVT" && state.binPvUpdatedAt > 0 && (now - state.binPvUpdatedAt <= OBSERVE_WINDOW_MS);
        if (!pvtFresh) {
          state.binPv.velN = vn.velN;
          state.binPv.velE = vn.velE;
          state.binPv.velU = vn.velU;
          state.binPv.speed2D = vn.speed2D;
          state.binPv.speed3D = vn.speed3D;
          state.binPv.heading = vn.heading;
          state.binPv.sAcc = vn.sAcc;
          state.binPv.cAcc = vn.cAcc;
          state.binPv.velValid = 1;
          state.binPvUpdatedAt = now;
          if (!state.binPvSource) state.binPvSource = "UBX NAV-VELNED";
        }
      } else if (decoded.type === "NAV-DOP") {
        state.dop = decoded.data;
        state.dopUpdatedAt = now;
      } else if (decoded.type === "NAV-TIMEUTC") {
        state.timeUtc = { ...decoded.data, protocol: "UBX" };
        state.timeUtcUpdatedAt = now;
      } else if (decoded.type === "NAV-TIMELS") {
        state.navTimels = { ...decoded.data, protocol: "UBX" };
        state.navTimelsUpdatedAt = now;
      } else if (decoded.type === "NAV-CLOCK") {
        state.clock = { ...decoded.data, protocol: "UBX" };
        state.clockUpdatedAt = now;
      } else if (decoded.type === "TIM-TP") {
        state.timTp = { ...decoded.data, protocol: "UBX" };
        state.timTpUpdatedAt = now;
      } else if (decoded.type === "TIM-TM2") {
        state.timTm2 = { ...decoded.data, protocol: "UBX" };
        state.timTm2UpdatedAt = now;
      } else if (decoded.type === "NAV-SVIN") {
        state.navSvin = { ...decoded.data, source: "NAV-SVIN", protocol: "UBX" };
        state.navSvinUpdatedAt = now;
      } else if (decoded.type === "TIM-SVIN") {
        const hasFreshNavSvin = state.navSvin?.source === "NAV-SVIN" && state.navSvinUpdatedAt > 0 && (now - state.navSvinUpdatedAt <= OBSERVE_WINDOW_MS);
        if (!hasFreshNavSvin) {
          state.navSvin = { ...decoded.data, source: "TIM-SVIN", protocol: "UBX" };
          state.navSvinUpdatedAt = now;
        }
      } else if (decoded.type === "MON-HW" || decoded.type === "MON-RF") {
        state.ubxRf = { ...decoded.data, protocol: "UBX" };
        state.ubxRfUpdatedAt = now;
        if (decoded.data.aStatusName) {
          state.antennaStatus = `ANTENNA ${decoded.data.aStatusName}`;
        }
      } else if (decoded.type === "MON-VER") {
        if (decoded.data.mod || decoded.data.hwVersion) {
          state.hwModel = decoded.data.mod || decoded.data.hwVersion;
        }
        if (decoded.data.fwVersion || decoded.data.swVersion) {
          state.swVersion = decoded.data.fwVersion || decoded.data.swVersion;
        }
        updateVersionText();
      }
    }

    function feedBinaryDecoded(decoded) {
      if (!decoded) return;
      const now = Date.now();
      if (decoded.data && Number.isFinite(decoded.data.runTimeMs)) {
        state.runTimeMs = decoded.data.runTimeMs;
        state.runTimeUpdatedAt = now;
      }
      if (decoded.protocol === "ASBIN") {
        feedAsbinDecoded(decoded, now);
        return;
      }
      if (decoded.protocol === "UBX") {
        feedUbxDecoded(decoded, now);
        return;
      }
      feedCasicDecoded(decoded, now);
    }

    function getSnapshot() {
      const now = Date.now();
      const observedSystems = {
        gps: now - state.observedSystemsAt.GPS <= OBSERVE_WINDOW_MS,
        bds: now - state.observedSystemsAt.BDS <= OBSERVE_WINDOW_MS,
        glonass: now - state.observedSystemsAt.GLONASS <= OBSERVE_WINDOW_MS,
        galileo: now - state.observedSystemsAt.GALILEO <= OBSERVE_WINDOW_MS,
        qzss: now - state.observedSystemsAt.QZSS <= OBSERVE_WINDOW_MS,
        sbas: now - state.observedSystemsAt.SBAS <= OBSERVE_WINDOW_MS
      };

      const observedNmea = {};
      for (const name of ["GGA", "GLL", "GSA", "GRS", "GSV", "RMC", "VTG", "ZDA", "TXT", "GST"]) {
        observedNmea[name] = now - (state.observedNmeaAt[name] || 0) <= OBSERVE_WINDOW_MS;
      }

      const satellites = [];
      for (const sys of ALL_SAT_SYSTEMS) {
        const binFresh = now - state.binSatUpdatedAt[sys] <= OBSERVE_WINDOW_MS;
        const nmeaFresh = now - state.nmeaSatUpdatedAt[sys] <= OBSERVE_WINDOW_MS;
        let list = [];
        if (binFresh && state.binSatellites[sys].length > 0) {
          list = state.binSatellites[sys];
        } else if (nmeaFresh) {
          list = state.nmeaSatellites[sys];
        }
        const prResEntry = state.nmeaPrRes[sys];
        const prResFresh = Boolean(prResEntry && now - prResEntry.updatedAt <= OBSERVE_WINDOW_MS);
        for (const sat of list) {
          const usedTs = state.gsaUsedAt[sys]?.get(sat.svid) || 0;
          const used =
            sat.source === "CASIC" || sat.source === "ASBIN" || sat.source === "UBX"
              ? sat.used
              : now - usedTs <= OBSERVE_WINDOW_MS;
          const prRes =
            sat.prRes !== null && sat.prRes !== undefined
              ? sat.prRes
              : (sat.source === "NMEA" && prResFresh ? (prResEntry.residuals.get(sat.svid) ?? null) : null);
          satellites.push({ ...sat, used, prRes });
        }
      }

      satellites.sort((a, b) => {
        const aUsed = a.used ? 1 : 0;
        const bUsed = b.used ? 1 : 0;
        if (aUsed !== bUsed) {
          return bUsed - aUsed;
        }
        if (a.system !== b.system) {
          const order = { GPS: 0, BDS: 1, GLONASS: 2, GALILEO: 3, QZSS: 4, SBAS: 5, OTHER: 6 };
          return (order[a.system] ?? 9) - (order[b.system] ?? 9);
        }
        return (b.cno || 0) - (a.cno || 0) || a.svid - b.svid;
      });

      const pvFresh = state.binPvUpdatedAt > 0 && now - state.binPvUpdatedAt <= OBSERVE_WINDOW_MS;
      const solFresh = state.binSolUpdatedAt > 0 && now - state.binSolUpdatedAt <= OBSERVE_WINDOW_MS;
      const dopFresh = state.dopUpdatedAt > 0 && now - state.dopUpdatedAt <= OBSERVE_WINDOW_MS;
      const nmeaFresh = state.nmeaFix.updatedAt > 0 && now - state.nmeaFix.updatedAt <= OBSERVE_WINDOW_MS;
      const hasSol = state.binSolUpdatedAt > 0 && state.binSol !== null;
      const hasPv = state.binPv.updatedAt > 0;
      const useBinPv = pvFresh || (hasPv && state.nmeaFix.updatedAt === 0 && !solFresh);
      const useBinSol = !useBinPv && (solFresh || (hasSol && state.nmeaFix.updatedAt === 0));
      const sol = state.binSol;
      const primary = useBinPv ? state.binPv : (useBinSol && sol ? sol : state.nmeaFix);
      const fallback = useBinPv ? (sol || state.nmeaFix) : (state.nmeaFix.updatedAt > 0 ? state.nmeaFix : state.binPv);
      const pick = (key) => {
        if (primary[key] !== null && primary[key] !== undefined) return primary[key];
        if (fallback[key] !== null && fallback[key] !== undefined) return fallback[key];
        if (sol && sol[key] !== null && sol[key] !== undefined) return sol[key];
        if (
          primary !== state.nmeaFix &&
          fallback !== state.nmeaFix &&
          state.nmeaFix[key] !== null &&
          state.nmeaFix[key] !== undefined
        ) {
          return state.nmeaFix[key];
        }
        return null;
      };

      const gsaCounts = { gps: 0, bds: 0, glonass: 0, galileo: 0, qzss: 0, sbas: 0 };
      let hasGsaCounts = false;
      for (const [sysKey, prop] of [["GPS", "gps"], ["BDS", "bds"], ["GLONASS", "glonass"], ["GALILEO", "galileo"], ["QZSS", "qzss"], ["SBAS", "sbas"]]) {
        if (state.gsaEpochAt[sysKey] > 0 && now - state.gsaEpochAt[sysKey] <= OBSERVE_WINDOW_MS) {
          let cnt = 0;
          for (const ts of state.gsaUsedAt[sysKey].values()) {
            if (now - ts <= OBSERVE_WINDOW_MS) cnt += 1;
          }
          gsaCounts[prop] = cnt;
          hasGsaCounts = true;
        }
      }

      const useDop = dopFresh || (state.dop !== null && !pvFresh && !nmeaFresh);
      const dopData = useDop ? state.dop : null;
      const pDopVal = dopFresh && dopData?.pDop !== null && dopData?.pDop !== undefined
        ? dopData.pDop
        : pick("pDop");
      const hDopVal = dopFresh && dopData?.hDop !== null && dopData?.hDop !== undefined
        ? dopData.hDop
        : pick("hdop");
      const vDopVal = dopFresh && dopData?.vDop !== null && dopData?.vDop !== undefined
        ? dopData.vDop
        : state.nmeaFix.vdop;
      const tDopVal = dopData?.tDop ?? null;
      const gDopVal = dopData?.gDop ?? (pDopVal !== null && tDopVal !== null ? Math.hypot(pDopVal, tDopVal) : null);

      const fixSource = useBinPv
        ? (state.binPvSource || "CASIC NAV-PV")
        : (useBinSol ? (state.binSolSource || "CASIC NAV-SOL") : (state.nmeaFix.updatedAt > 0 ? "NMEA" : ""));

      const svCountsFresh = state.binSvCountsUpdatedAt > 0 && now - state.binSvCountsUpdatedAt <= OBSERVE_WINDOW_MS;
      const svCounts = (svCountsFresh || (state.binSvCounts !== null && !nmeaFresh && !solFresh && state.binPv.satsUsed === null))
        ? state.binSvCounts
        : null;

      const fix = {
        hasData: hasPv || hasSol || state.nmeaFix.updatedAt > 0 || state.dopUpdatedAt > 0,
        pvActive: pvFresh,
        solActive: solFresh,
        dopActive: dopFresh,
        nmeaActive: nmeaFresh,
        active: pvFresh || solFresh || nmeaFresh,
        source: fixSource,
        solSource: state.binSolSource || "",
        lat: pick("lat"),
        lon: pick("lon"),
        alt: pick("alt"),
        height: pick("height"),
        sepGeoid: pick("sepGeoid"),
        ecefX: sol?.ecefX ?? null,
        ecefY: sol?.ecefY ?? null,
        ecefZ: sol?.ecefZ ?? null,
        ecefVX: sol?.ecefVX ?? null,
        ecefVY: sol?.ecefVY ?? null,
        ecefVZ: sol?.ecefVZ ?? null,
        pAcc: sol?.pAcc ?? null,
        iTOW: pick("iTOW") ?? dopData?.iTOW ?? null,
        gDop: gDopVal,
        hdop: hDopVal,
        vdop: vDopVal,
        pDop: pDopVal,
        nDop: dopData?.nDop ?? null,
        eDop: dopData?.eDop ?? null,
        tDop: tDopVal,
        hAcc: pick("hAcc"),
        vAcc: pick("vAcc"),
        velN: pick("velN"),
        velE: pick("velE"),
        velU: pick("velU"),
        speed2D: pick("speed2D"),
        speed3D: pick("speed3D"),
        heading: pick("heading"),
        sAcc: pick("sAcc"),
        cAcc: pick("cAcc"),
        fixQuality: pick("fixQuality"),
        gsaFixType: state.nmeaFix.gsaFixType,
        ubxDiffSoln: state.binPv.ubxDiffSoln ?? false,
        ubxCarrSoln: state.binPv.ubxCarrSoln ?? 0,
        posValid: pvFresh ? state.binPv.posValid : (sol ? sol.posValid : state.binPv.posValid),
        velValid: pvFresh ? state.binPv.velValid : (sol ? sol.velValid : state.binPv.velValid),
        satsUsed: (svCounts && svCountsFresh)
          ? svCounts.total
          : (useBinPv && state.binPv.satsUsed !== null
            ? state.binPv.satsUsed
            : (useBinSol && sol && sol.numSV !== null
              ? sol.numSV
              : (state.nmeaFix.satsUsed !== null
                ? state.nmeaFix.satsUsed
                : (svCounts ? svCounts.total : (hasGsaCounts ? null : pick("satsUsed")))))),
        numSVGPS: (svCounts && svCountsFresh)
          ? svCounts.gps
          : (useBinPv && state.binPv.numSVGPS !== null
            ? state.binPv.numSVGPS
            : (useBinSol && sol && sol.numSVGPS !== null
              ? sol.numSVGPS
              : (hasGsaCounts ? gsaCounts.gps : (svCounts ? svCounts.gps : (sol ? sol.numSVGPS : state.binPv.numSVGPS))))),
        numSVBDS: (svCounts && svCountsFresh)
          ? svCounts.bds
          : (useBinPv && state.binPv.numSVBDS !== null
            ? state.binPv.numSVBDS
            : (useBinSol && sol && sol.numSVBDS !== null
              ? sol.numSVBDS
              : (hasGsaCounts ? gsaCounts.bds : (svCounts ? svCounts.bds : (sol ? sol.numSVBDS : state.binPv.numSVBDS))))),
        numSVGLN: (svCounts && svCountsFresh)
          ? svCounts.glonass
          : (useBinPv && state.binPv.numSVGLN !== null
            ? state.binPv.numSVGLN
            : (useBinSol && sol && sol.numSVGLN !== null
              ? sol.numSVGLN
              : (hasGsaCounts ? gsaCounts.glonass : (svCounts ? svCounts.glonass : (sol ? sol.numSVGLN : state.binPv.numSVGLN))))),
        numSVGAL: (svCounts && svCountsFresh)
          ? svCounts.galileo
          : (useBinPv && Number.isFinite(state.binPv.numSVGAL)
            ? state.binPv.numSVGAL
            : (hasGsaCounts && gsaCounts.galileo > 0
              ? gsaCounts.galileo
              : (svCounts ? svCounts.galileo : null))),
        numSVQZSS: (svCounts && svCountsFresh)
          ? svCounts.qzss
          : (hasGsaCounts && gsaCounts.qzss > 0
            ? gsaCounts.qzss
            : (svCounts ? svCounts.qzss : null)),
        numSVSBAS: (svCounts && svCountsFresh)
          ? svCounts.sbas
          : (hasGsaCounts && gsaCounts.sbas > 0
            ? gsaCounts.sbas
            : (svCounts ? svCounts.sbas : null)),
        utcTime: state.nmeaFix.utcTime,
        utcDate: state.nmeaFix.utcDate,
        utcFullDate: state.nmeaFix.utcFullDate,
        dgpsAge: state.nmeaFix.dgpsAge,
        dgpsStation: state.nmeaFix.dgpsStation,
        magVar: state.nmeaFix.magVar,
        magVarDir: state.nmeaFix.magVarDir,
        gstRms: state.nmeaFix.gstRms,
        gstSmjr: state.nmeaFix.gstSmjr,
        gstSmnr: state.nmeaFix.gstSmnr,
        gstOrient: state.nmeaFix.gstOrient,
        stdLat: state.nmeaFix.stdLat,
        stdLon: state.nmeaFix.stdLon,
        stdAlt: state.nmeaFix.stdAlt,
        gstActive: state.nmeaFix.gstUpdatedAt > 0 && now - state.nmeaFix.gstUpdatedAt <= OBSERVE_WINDOW_MS,
        updatedAt: Math.max(state.binPv.updatedAt, state.binSolUpdatedAt, state.dopUpdatedAt, state.nmeaFix.updatedAt)
      };

      return {
        observedSystems,
        observedNmea,
        satellites,
        navSvinfoActive: state.lastBinSvinfoAt > 0 && now - state.lastBinSvinfoAt <= OBSERVE_WINDOW_MS,
        versionText: state.versionText,
        antennaStatus: state.antennaStatus,
        operatingMode: state.operatingMode ? { ...state.operatingMode } : null,
        txtLines: state.txtLines.slice(),
        runTime: {
          hasData: state.runTimeMs !== null,
          ms: state.runTimeMs,
          updatedAt: state.runTimeUpdatedAt,
          active: state.runTimeUpdatedAt > 0 && now - state.runTimeUpdatedAt <= OBSERVE_WINDOW_MS
        },
        navStatus: {
          ...(state.navStatus || {}),
          hasData: Boolean(state.navStatus),
          updatedAt: state.navStatusUpdatedAt,
          active: state.navStatusUpdatedAt > 0 && now - state.navStatusUpdatedAt <= OBSERVE_WINDOW_MS
        },
        timeUtc: {
          ...(state.timeUtc || {}),
          hasData: Boolean(state.timeUtc),
          updatedAt: state.timeUtcUpdatedAt,
          active: state.timeUtcUpdatedAt > 0 && now - state.timeUtcUpdatedAt <= OBSERVE_WINDOW_MS
        },
        navTime: {
          ...(state.navTime || {}),
          hasData: Boolean(state.navTime),
          updatedAt: state.navTimeUpdatedAt,
          active: state.navTimeUpdatedAt > 0 && now - state.navTimeUpdatedAt <= OBSERVE_WINDOW_MS
        },
        clock: {
          ...(state.clock || {}),
          hasData: Boolean(state.clock),
          updatedAt: state.clockUpdatedAt,
          active: state.clockUpdatedAt > 0 && now - state.clockUpdatedAt <= OBSERVE_WINDOW_MS
        },
        timTp: {
          ...(state.timTp || {}),
          hasData: Boolean(state.timTp),
          updatedAt: state.timTpUpdatedAt,
          active: state.timTpUpdatedAt > 0 && now - state.timTpUpdatedAt <= OBSERVE_WINDOW_MS
        },
        timTm2: {
          ...(state.timTm2 || {}),
          hasData: Boolean(state.timTm2),
          updatedAt: state.timTm2UpdatedAt,
          active: state.timTm2UpdatedAt > 0 && now - state.timTm2UpdatedAt <= OBSERVE_WINDOW_MS
        },
        navSvin: {
          ...(state.navSvin || {}),
          hasData: Boolean(state.navSvin),
          updatedAt: state.navSvinUpdatedAt,
          active: state.navSvinUpdatedAt > 0 && now - state.navSvinUpdatedAt <= OBSERVE_WINDOW_MS
        },
        navTimels: {
          ...(state.navTimels || {}),
          hasData: Boolean(state.navTimels),
          updatedAt: state.navTimelsUpdatedAt,
          active: state.navTimelsUpdatedAt > 0 && now - state.navTimelsUpdatedAt <= OBSERVE_WINDOW_MS
        },
        ubxRf: {
          ...(state.ubxRf || {}),
          hasData: Boolean(state.ubxRf),
          updatedAt: state.ubxRfUpdatedAt,
          active: state.ubxRfUpdatedAt > 0 && now - state.ubxRfUpdatedAt <= OBSERVE_WINDOW_MS
        },
        fix
      };
    }

    function reset() {
      state.observedSystemsAt = { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0 };
      state.observedNmeaAt = {};
      state.gsaUsedAt = { GPS: new Map(), BDS: new Map(), GLONASS: new Map(), GALILEO: new Map(), QZSS: new Map(), SBAS: new Map() };
      state.gsaSlotPrns = { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [] };
      state.gsaEpochAt = { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0 };
      state.gsaMixedSlots = [];
      state.gsaMixedEpochAt = 0;
      state.nmeaPrRes = { GPS: null, BDS: null, GLONASS: null, GALILEO: null, QZSS: null, SBAS: null };
      state.nmeaMixedResCursor = null;
      state.gsvBuilders = {};
      state.nmeaSatellites = { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [], OTHER: [] };
      state.nmeaSatUpdatedAt = { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0, OTHER: 0 };
      state.binSatellites = { GPS: [], BDS: [], GLONASS: [], GALILEO: [], QZSS: [], SBAS: [], OTHER: [] };
      state.binSatUpdatedAt = { GPS: 0, BDS: 0, GLONASS: 0, GALILEO: 0, QZSS: 0, SBAS: 0, OTHER: 0 };
      state.lastBinSvinfoAt = 0;
      state.lastUbxNavSatAt = 0;
      state.hwModel = "";
      state.swVersion = "";
      state.antennaStatus = "";
      state.operatingMode = null;
      state.versionText = "";
      state.txtLines = [];
      state.runTimeMs = null;
      state.runTimeUpdatedAt = 0;
      state.navStatus = null;
      state.navStatusUpdatedAt = 0;
      state.timeUtc = null;
      state.timeUtcUpdatedAt = 0;
      state.navTime = null;
      state.navTimeUpdatedAt = 0;
      state.clock = null;
      state.clockUpdatedAt = 0;
      state.timTp = null;
      state.timTpUpdatedAt = 0;
      state.timTm2 = null;
      state.timTm2UpdatedAt = 0;
      state.navSvin = null;
      state.navSvinUpdatedAt = 0;
      state.navTimels = null;
      state.navTimelsUpdatedAt = 0;
      state.ubxRf = null;
      state.ubxRfUpdatedAt = 0;
      state.nmeaFix = makeEmptyFixState();
      state.binPv = makeEmptyFixState();
      state.binPvUpdatedAt = 0;
      state.binPvSource = "";
      state.binSvCounts = null;
      state.binSvCountsUpdatedAt = 0;
      state.binSol = null;
      state.binSolUpdatedAt = 0;
      state.binSolSource = "";
      state.dop = null;
      state.dopUpdatedAt = 0;
    }

    return {
      feedNmeaPayload,
      feedBinaryDecoded,
      getSnapshot,
      reset
    };
  }

  function hasValidFix(fix, navStatus) {
    if (!fix && !navStatus) return false;
    if (fix && (fix.pvActive || fix.solActive) && fix.posValid !== null && fix.posValid !== undefined) {
      return fix.posValid >= 5;
    }
    if (fix && fix.nmeaActive) {
      if (fix.fixQuality !== null && fix.fixQuality !== undefined) {
        return fix.fixQuality > 0 && fix.gsaFixType !== 1;
      }
      if (fix.gsaFixType !== null && fix.gsaFixType !== undefined) {
        return fix.gsaFixType >= 2;
      }
      return fix.lat !== null && fix.lon !== null;
    }
    if (navStatus && navStatus.active && Number.isFinite(navStatus.posValid)) {
      return navStatus.posValid >= 5;
    }
    return false;
  }

  function formatFixQualityLabel(fix, navStatus) {
    const pvMap = {
      0: "No Fix",
      1: "Ext Pos",
      2: "Estimated",
      3: "Hold (Last Pos)",
      4: "DR",
      5: "Quick Fix",
      6: "2D Fix",
      7: "3D Fix",
      8: "GNSS+DR",
      9: "Time Only (Fixed)"
    };
    if (fix && (fix.pvActive || fix.solActive) && fix.posValid !== null && fix.posValid !== undefined) {
      if (fix.ubxCarrSoln === 2) return "RTK Fix";
      if (fix.ubxCarrSoln === 1) return "RTK Float";
      if (fix.ubxDiffSoln && fix.posValid >= 6 && fix.posValid <= 8) {
        return `DGPS (${pvMap[fix.posValid]})`;
      }
      return pvMap[fix.posValid] || `Valid (${fix.posValid})`;
    }
    if (fix && fix.fixQuality !== null && fix.fixQuality !== undefined) {
      const ggaMap = {
        0: "No Fix",
        1: "GNSS Fix",
        2: "DGPS",
        4: "RTK Fix",
        5: "RTK Float",
        6: "DR"
      };
      if (fix.fixQuality === 0 || fix.gsaFixType === 1) {
        return "No Fix";
      }
      if (fix.fixQuality === 1 && (fix.gsaFixType === 2 || fix.gsaFixType === 3)) {
        return `${fix.gsaFixType}D Fix`;
      }
      if (fix.fixQuality > 1 && (fix.gsaFixType === 2 || fix.gsaFixType === 3)) {
        return `${ggaMap[fix.fixQuality] || `Fix (${fix.fixQuality})`} (${fix.gsaFixType}D)`;
      }
      return ggaMap[fix.fixQuality] || `Fix (${fix.fixQuality})`;
    }
    if (fix && fix.gsaFixType === 1) {
      return "No Fix";
    }
    if (fix && (fix.gsaFixType === 2 || fix.gsaFixType === 3)) {
      return `${fix.gsaFixType}D Fix`;
    }
    if (navStatus && navStatus.hasData && Number.isFinite(navStatus.posValid)) {
      return pvMap[navStatus.posValid] || `Valid (${navStatus.posValid})`;
    }
    return fix && fix.hasData ? "Waiting" : "--";
  }

  const sharedTracker = createGnssTracker();

  global.GnssTracker = {
    OBSERVE_WINDOW_MS,
    mapTalkerToSystem,
    hasValidFix,
    formatFixQualityLabel,
    createGnssTracker,
    sharedTracker
  };
})(window);
