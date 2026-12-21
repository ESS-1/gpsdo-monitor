(function (global) {
  "use strict";

  const CLASS_NAV = 0x01;
  const CLASS_TIM = 0x02;
  const CLASS_ACK = 0x05;
  const CLASS_CFG = 0x06;
  const CLASS_MON = 0x0a;

  const MSG_NAV_STATUS = 0x00;
  const MSG_NAV_DOP = 0x01;
  const MSG_NAV_SOL = 0x02;
  const MSG_NAV_PV = 0x03;
  const MSG_NAV_TIMEUTC = 0x10;
  const MSG_NAV_CLOCK = 0x11;
  const MSG_NAV_GPSINFO = 0x20;
  const MSG_NAV_BDSINFO = 0x21;
  const MSG_NAV_GLINFO = 0x22;

  const MSG_TIM_TP = 0x00;

  const MSG_ACK_NAK = 0x00;
  const MSG_ACK_ACK = 0x01;

  const MSG_CFG_PRT = 0x00;
  const MSG_CFG_MSG = 0x01;
  const MSG_CFG_RST = 0x02;
  const MSG_CFG_TP = 0x03;
  const MSG_CFG_RATE = 0x04;
  const MSG_CFG_CFG = 0x05;
  const MSG_CFG_TMODE = 0x06;
  const MSG_CFG_NAVX = 0x07;

  const MSG_MON_VER = 0x04;

  const PROTO_MASK = {
    BIN_IN: 0x01,
    TEXT_IN: 0x02,
    BIN_OUT: 0x10,
    TEXT_OUT: 0x20
  };

  const NAV_SYSTEM = {
    GPS: 0x01,
    BDS: 0x02,
    GLONASS: 0x04
  };

  const CFG_CFG_MODE = {
    CLEAR: 0x00,
    SAVE: 0x01,
    LOAD: 0x02
  };

  const DYN_MODELS = [
    { value: 0, label: "Portable" },
    { value: 1, label: "Stationary" },
    { value: 2, label: "Pedestrian" },
    { value: 3, label: "Automotive" },
    { value: 4, label: "Sea" },
    { value: 5, label: "Airborne (<1g)" },
    { value: 6, label: "Airborne (<2g)" },
    { value: 7, label: "Airborne (<4g)" }
  ];

  const FIX_MODES = [
    { value: 1, label: "2D only" },
    { value: 2, label: "3D only" },
    { value: 3, label: "Auto 2D/3D" }
  ];

  const CASIC_NAV_MESSAGES = [
    { key: "01:00", cls: CLASS_NAV, id: MSG_NAV_STATUS, name: "NAV-STATUS", desc: "Navigation fix status" },
    { key: "01:01", cls: CLASS_NAV, id: MSG_NAV_DOP, name: "NAV-DOP", desc: "Dilution of precision" },
    { key: "01:02", cls: CLASS_NAV, id: MSG_NAV_SOL, name: "NAV-SOL", desc: "ECEF PVT solution" },
    { key: "01:03", cls: CLASS_NAV, id: MSG_NAV_PV, name: "NAV-PV", desc: "Geodetic position & velocity" },
    { key: "01:10", cls: CLASS_NAV, id: MSG_NAV_TIMEUTC, name: "NAV-TIMEUTC", desc: "UTC time solution" },
    { key: "01:11", cls: CLASS_NAV, id: MSG_NAV_CLOCK, name: "NAV-CLOCK", desc: "Clock bias & drift" },
    { key: "01:20", cls: CLASS_NAV, id: MSG_NAV_GPSINFO, name: "NAV-GPSINFO", desc: "GPS satellites & SNR" },
    { key: "01:21", cls: CLASS_NAV, id: MSG_NAV_BDSINFO, name: "NAV-BDSINFO", desc: "BeiDou satellites & SNR" },
    { key: "01:22", cls: CLASS_NAV, id: MSG_NAV_GLINFO, name: "NAV-GLINFO", desc: "GLONASS satellites & SNR" },
    { key: "02:00", cls: CLASS_TIM, id: MSG_TIM_TP, name: "TIM-TP", desc: "Time pulse timing" },
    { key: "4E:07", cls: 0x4e, id: 0x07, name: "NMEA-GST", desc: "Position 1σ error stats" }
  ];

  // NMEA sentence keys inside CASIC CFG-MSG (class 0x4E = 'N')
  const CASIC_NMEA_MSG_MAP = {
    "4E:00": "GGA",
    "4E:01": "GLL",
    "4E:02": "GSA",
    "4E:03": "GSV",
    "4E:04": "RMC",
    "4E:05": "VTG",
    "4E:07": "GST",
    "4E:08": "ZDA",
    "4E:11": "TXT"
  };

  const SPEED_OF_LIGHT = 299792458;

  function viewOf(bytes) {
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  function buildPacket(cls, id, payload) {
    return global.GpsdoStream.buildCasicPacket(cls, id, payload || new Uint8Array(0));
  }

  function buildNmea(payload) {
    return global.GpsdoStream.buildNmeaCommand(payload);
  }

  // --- PCAS NMEA Command Builders ---

  function buildPcasSave() {
    return buildNmea("PCAS00");
  }

  function buildPcasBaud(baudRate) {
    const map = { 9600: 1, 19200: 2, 38400: 3, 57600: 4, 115200: 5 };
    const code = map[Number(baudRate)];
    if (!code) {
      return null;
    }
    return buildNmea(`PCAS01,${code}`);
  }

  function buildPcasRate(intervalMs) {
    const ms = Math.max(100, Math.min(10000, Math.round(Number(intervalMs) || 1000)));
    return buildNmea(`PCAS02,${ms}`);
  }

  function buildPcasNmeaMask(rates) {
    const r = rates || {};
    const fields = [
      r.GGA ? 1 : 0,
      r.GLL ? 1 : 0,
      r.GSA ? 1 : 0,
      r.GSV ? 1 : 0,
      r.RMC ? 1 : 0,
      r.VTG ? 1 : 0,
      r.ZDA ? 1 : 0,
      r.TXT ? 1 : 0
    ];
    const gst = r.GST ? 1 : 0;
    return buildNmea(`PCAS03,${fields.join(",")},0,0,,,0,${gst}`);
  }

  function buildPcasConstellations(systems) {
    const gps = Boolean(systems?.gps);
    const bds = Boolean(systems?.bds);
    const glonass = Boolean(systems?.glonass);
    const mask = (gps ? 1 : 0) | (bds ? 2 : 0) | (glonass ? 4 : 0);
    if (mask === 0) {
      return null;
    }
    return buildNmea(`PCAS04,${mask}`);
  }

  function buildPcasVersionQuery(mode) {
    return buildNmea(`PCAS06,${Number(mode) || 0}`);
  }

  function buildPcasReset(mode) {
    const code = Math.max(0, Math.min(3, Number(mode) || 0));
    return buildNmea(`PCAS10,${code}`);
  }

  // --- CASIC Binary Command Encoders ---

  function encodeCfgPrtPoll() {
    return buildPacket(CLASS_CFG, MSG_CFG_PRT);
  }

  function encodeCfgPrtSet(opts) {
    const buf = new Uint8Array(8);
    const dv = viewOf(buf);
    dv.setUint8(0, opts.portId ?? 0);
    dv.setUint8(1, opts.protoMask ?? (PROTO_MASK.BIN_IN | PROTO_MASK.TEXT_IN | PROTO_MASK.BIN_OUT | PROTO_MASK.TEXT_OUT));
    dv.setUint16(2, opts.mode ?? 0x08c0, true);
    dv.setUint32(4, opts.baudRate ?? 9600, true);
    return buildPacket(CLASS_CFG, MSG_CFG_PRT, buf);
  }

  function encodeCfgMsgPoll() {
    return buildPacket(CLASS_CFG, MSG_CFG_MSG);
  }

  function encodeCfgMsgSet(clsId, msgId, rate) {
    const buf = new Uint8Array(4);
    const dv = viewOf(buf);
    dv.setUint8(0, clsId & 0xff);
    dv.setUint8(1, msgId & 0xff);
    dv.setUint16(2, Math.max(0, Math.min(65535, Number(rate) || 0)), true);
    return buildPacket(CLASS_CFG, MSG_CFG_MSG, buf);
  }

  function encodeCfgRst(startMode) {
    const mode = Math.max(0, Math.min(3, Number(startMode) || 0));
    // Bit 9 (0x0200) clears saved config; keep it for Cold Start (2), clear all for Factory (3)
    const bbrMap = [0x0000, 0x0001, 0x01ff, 0xffff];
    const buf = new Uint8Array(4);
    const dv = viewOf(buf);
    dv.setUint16(0, bbrMap[mode], true);
    dv.setUint8(2, 0x01); // controlled software reset
    dv.setUint8(3, mode);
    return buildPacket(CLASS_CFG, MSG_CFG_RST, buf);
  }

  function encodeCfgTpPoll() {
    return buildPacket(CLASS_CFG, MSG_CFG_TP);
  }

  function encodeCfgTpSet(opts) {
    const buf = new Uint8Array(16);
    const dv = viewOf(buf);
    dv.setUint32(0, opts.intervalUs ?? 1000000, true);
    dv.setUint32(4, opts.widthUs ?? 100000, true);
    dv.setUint8(8, opts.enable ?? 1);
    dv.setUint8(9, opts.polar ?? 0);
    dv.setUint8(10, opts.timeRef ?? 0);
    dv.setUint8(11, opts.timeSource ?? 0);
    dv.setFloat32(12, opts.userDelay ?? 0, true);
    return buildPacket(CLASS_CFG, MSG_CFG_TP, buf);
  }

  function encodeCfgRatePoll() {
    return buildPacket(CLASS_CFG, MSG_CFG_RATE);
  }

  function encodeCfgRateSet(intervalMs) {
    const buf = new Uint8Array(4);
    const dv = viewOf(buf);
    dv.setUint16(0, Math.max(100, Math.min(10000, Math.round(Number(intervalMs) || 1000))), true);
    dv.setUint16(2, 0, true);
    return buildPacket(CLASS_CFG, MSG_CFG_RATE, buf);
  }

  function encodeCfgCfg(mode, mask) {
    const buf = new Uint8Array(4);
    const dv = viewOf(buf);
    dv.setUint16(0, mask ?? 0xffff, true);
    dv.setUint8(2, mode ?? CFG_CFG_MODE.SAVE); // 0=clear, 1=save, 2=load
    dv.setUint8(3, 0x00);
    return buildPacket(CLASS_CFG, MSG_CFG_CFG, buf);
  }

  function encodeCfgTmodePoll() {
    return buildPacket(CLASS_CFG, MSG_CFG_TMODE);
  }

  function encodeCfgTmodeSet(opts) {
    const buf = new Uint8Array(40);
    const dv = viewOf(buf);
    dv.setUint8(0, (Number(opts?.mode) || 0) & 0xff);
    dv.setFloat64(4, Number(opts?.fixedPosX) || 0, true);
    dv.setFloat64(12, Number(opts?.fixedPosY) || 0, true);
    dv.setFloat64(20, Number(opts?.fixedPosZ) || 0, true);
    dv.setFloat32(28, Math.max(0, Number(opts?.fixedPosVar) || 0), true);
    dv.setUint32(32, Math.max(0, Math.round(Number(opts?.svinMinDur) || 0)) >>> 0, true);
    dv.setFloat32(36, Math.max(0, Number(opts?.svinVarLimit) || 0), true);
    return buildPacket(CLASS_CFG, MSG_CFG_TMODE, buf);
  }

  function encodeMonVerPoll() {
    return buildPacket(CLASS_MON, MSG_MON_VER);
  }

  function encodeCfgNavxPoll() {
    return buildPacket(CLASS_CFG, MSG_CFG_NAVX);
  }

  function encodeCfgNavxSet(opts, baseRaw44) {
    const buf = new Uint8Array(44);
    if (baseRaw44 instanceof Uint8Array && baseRaw44.length >= 44) {
      buf.set(baseRaw44.slice(0, 44));
    } else {
      buf[4] = 0;    // dynModel: Portable
      buf[5] = 3;    // fixMode: Auto 2D/3D
      buf[6] = 4;    // minSVs
      buf[7] = 32;   // maxSVs
      buf[8] = 10;   // minCNO
      buf[11] = 5;   // minElev (I1, offset 11)
      buf[13] = 0x07; // navSystem (U1, offset 13): GPS+BDS+GLONASS
    }
    const dv = viewOf(buf);
    let mask = 0;

    if (opts.dynModel !== undefined) {
      dv.setUint8(4, Number(opts.dynModel) & 0xff);
      mask |= 0x0001;
    }
    if (opts.fixMode !== undefined) {
      dv.setUint8(5, Number(opts.fixMode) & 0xff);
      mask |= 0x0002;
    }
    if (opts.minSVs !== undefined || opts.maxSVs !== undefined) {
      if (opts.minSVs !== undefined) {
        dv.setUint8(6, Number(opts.minSVs) & 0xff);
      }
      if (opts.maxSVs !== undefined) {
        dv.setUint8(7, Number(opts.maxSVs) & 0xff);
      }
      mask |= 0x0004;
    }
    if (opts.minCNO !== undefined) {
      dv.setUint8(8, Number(opts.minCNO) & 0xff);
      mask |= 0x0008;
    }
    if (opts.iniFix3D !== undefined) {
      dv.setUint8(10, Number(opts.iniFix3D) ? 1 : 0);
      mask |= 0x0020;
    }
    if (opts.minElev !== undefined && opts.minElev !== null && typeof opts.minElev !== "boolean") {
      const rawElev = typeof opts.minElev === "string" ? opts.minElev.trim() : opts.minElev;
      if (rawElev !== "") {
        const elevVal = Number(rawElev);
        if (Number.isFinite(elevVal)) {
          dv.setInt8(11, Math.max(-90, Math.min(90, Math.round(elevVal))));
          mask |= 0x0040;
        }
      }
    }
    if (opts.drLimit !== undefined) {
      dv.setUint8(12, Number(opts.drLimit) & 0xff);
      mask |= 0x0080;
    }
    if (opts.navSystem !== undefined) {
      dv.setUint8(13, Number(opts.navSystem) & 0xff);
      mask |= 0x0100;
    }
    if (opts.staticHoldTh !== undefined) {
      const val = Number(opts.staticHoldTh);
      dv.setFloat32(40, Number.isFinite(val) && val >= 0 ? val : 0, true);
      mask |= 0x2000;
    }

    dv.setUint32(0, mask >>> 0, true);
    return buildPacket(CLASS_CFG, MSG_CFG_NAVX, buf);
  }

  // --- CASIC Binary Decoders ---

  function decodeUartMode(mode) {
    const val = Number(mode) & 0xffff;
    const charLenCode = (val >> 6) & 0x03;
    const parityCode = (val >> 9) & 0x07;
    const stopCode = (val >> 12) & 0x03;

    const dataBits = [5, 6, 7, 8][charLenCode];
    let parity = "N";
    if (parityCode === 0) parity = "E";
    else if (parityCode === 1) parity = "O";
    else if ((parityCode & 0x04) !== 0) parity = "N";
    else parity = "?";

    const stopBits = ["1", "1.5", "2", "0.5"][stopCode];
    return {
      raw: val,
      dataBits,
      parity,
      stopBits,
      label: `${dataBits}${parity}${stopBits}`
    };
  }

  function encodeUartMode(opts, baseMode = 0x08c0) {
    const dataBitsMap = { 5: 0, 6: 1, 7: 2, 8: 3 };
    const parityMap = { E: 0, O: 1, N: 4 };
    const stopBitsMap = { "1": 0, "1.5": 1, "2": 2 };

    const charCode = dataBitsMap[Number(opts?.dataBits)] ?? 3;
    const parityCode = parityMap[String(opts?.parity || "N").toUpperCase()] ?? 4;
    const stopCode = stopBitsMap[String(opts?.stopBits || "1")] ?? 0;

    const preserved = Number.isFinite(Number(baseMode)) ? (Number(baseMode) & ~0x3ec0) : 0;
    return (preserved | (charCode << 6) | (parityCode << 9) | (stopCode << 12)) & 0xffff;
  }

  function decodeBinaryFrame(frame) {
    if (!frame || !frame.ok || frame.protocol !== "CASIC") {
      return null;
    }
    const p = frame.payload;
    const dv = viewOf(p);

    if (frame.cls === CLASS_ACK && (frame.id === MSG_ACK_ACK || frame.id === MSG_ACK_NAK) && p.length >= 2) {
      return {
        type: frame.id === MSG_ACK_ACK ? "ACK-ACK" : "ACK-NAK",
        data: {
          acked: frame.id === MSG_ACK_ACK,
          targetCls: dv.getUint8(0),
          targetId: dv.getUint8(1)
        }
      };
    }

    if (frame.cls === CLASS_CFG && frame.id === MSG_CFG_PRT && p.length >= 8) {
      const protoMask = dv.getUint8(1);
      const mode = dv.getUint16(2, true);
      const uart = decodeUartMode(mode);
      return {
        type: "CFG-PRT",
        data: {
          portId: dv.getUint8(0),
          protoMask,
          binIn: (protoMask & PROTO_MASK.BIN_IN) !== 0,
          textIn: (protoMask & PROTO_MASK.TEXT_IN) !== 0,
          binOut: (protoMask & PROTO_MASK.BIN_OUT) !== 0,
          textOut: (protoMask & PROTO_MASK.TEXT_OUT) !== 0,
          mode,
          uartMode: uart.label,
          dataBits: uart.dataBits,
          parity: uart.parity,
          stopBits: uart.stopBits,
          baudRate: dv.getUint32(4, true)
        }
      };
    }

    if (frame.cls === CLASS_CFG && frame.id === MSG_CFG_MSG && p.length >= 4) {
      const items = [];
      for (let off = 0; off + 4 <= p.length; off += 4) {
        const clsId = dv.getUint8(off);
        const msgId = dv.getUint8(off + 1);
        const rate = dv.getUint16(off + 2, true);
        items.push({
          clsId,
          msgId,
          rate,
          key: `${global.GpsdoStream.hexByte(clsId)}:${global.GpsdoStream.hexByte(msgId)}`
        });
      }
      return { type: "CFG-MSG", data: { items } };
    }

    if (frame.cls === CLASS_CFG && frame.id === MSG_CFG_RATE && p.length >= 2) {
      const intervalMs = dv.getUint16(0, true);
      return {
        type: "CFG-RATE",
        data: {
          intervalMs,
          hz: intervalMs > 0 ? Number((1000 / intervalMs).toFixed(2)) : 0
        }
      };
    }

    if (frame.cls === CLASS_CFG && frame.id === MSG_CFG_TP && p.length >= 16) {
      return {
        type: "CFG-TP",
        data: {
          intervalUs: dv.getUint32(0, true),
          widthUs: dv.getUint32(4, true),
          enable: dv.getUint8(8),
          polar: dv.getUint8(9),
          timeRef: dv.getUint8(10),
          timeSource: dv.getUint8(11),
          userDelay: dv.getFloat32(12, true)
        }
      };
    }

    if (frame.cls === CLASS_CFG && frame.id === MSG_CFG_TMODE && p.length >= 40) {
      const finiteOrZero = (v) => (Number.isFinite(v) ? v : 0);
      return {
        type: "CFG-TMODE",
        data: {
          mode: dv.getUint8(0),
          modeRaw: dv.getUint32(0, true),
          fixedPosX: finiteOrZero(dv.getFloat64(4, true)),
          fixedPosY: finiteOrZero(dv.getFloat64(12, true)),
          fixedPosZ: finiteOrZero(dv.getFloat64(20, true)),
          fixedPosVar: finiteOrZero(dv.getFloat32(28, true)),
          svinMinDur: dv.getUint32(32, true),
          svinVarLimit: finiteOrZero(dv.getFloat32(36, true))
        }
      };
    }

    if (frame.cls === CLASS_CFG && frame.id === MSG_CFG_NAVX && p.length >= 16) {
      const navSystem = dv.getUint8(13);
      const rawStaticHold = p.length >= 44 ? dv.getFloat32(40, true) : NaN;
      const staticHoldTh = Number.isFinite(rawStaticHold) && rawStaticHold >= 0 ? rawStaticHold : null;
      return {
        type: "CFG-NAVX",
        data: {
          mask: dv.getUint32(0, true),
          dynModel: dv.getUint8(4),
          fixMode: dv.getUint8(5),
          minSVs: dv.getUint8(6),
          maxSVs: dv.getUint8(7),
          minCNO: dv.getUint8(8),
          iniFix3D: dv.getUint8(10),
          minElev: dv.getInt8(11),
          drLimit: dv.getUint8(12),
          navSystem,
          staticHoldTh,
          gps: (navSystem & NAV_SYSTEM.GPS) !== 0,
          bds: (navSystem & NAV_SYSTEM.BDS) !== 0,
          glonass: (navSystem & NAV_SYSTEM.GLONASS) !== 0,
          raw44: p.length >= 44 ? p.slice(0, 44) : null
        }
      };
    }

    if (frame.cls === CLASS_NAV && frame.id === MSG_NAV_DOP && p.length >= 28) {
      const dopVal = (off) => {
        const v = dv.getFloat32(off, true);
        return Number.isFinite(v) && v >= 0 && v < 1000 ? v : null;
      };
      const pDop = dopVal(4);
      const hDop = dopVal(8);
      const vDop = dopVal(12);
      const nDop = dopVal(16);
      const eDop = dopVal(20);
      const tDop = dopVal(24);
      const gDop = pDop !== null && tDop !== null ? Math.hypot(pDop, tDop) : null;
      return {
        type: "NAV-DOP",
        data: {
          runTimeMs: dv.getUint32(0, true),
          gDop,
          pDop,
          hDop,
          vDop,
          nDop,
          eDop,
          tDop
        }
      };
    }

    if (frame.cls === CLASS_NAV && frame.id === MSG_NAV_SOL && p.length >= 72) {
      const finiteOrNull = (v) => (Number.isFinite(v) ? v : null);
      const sqrtAcc = (v) => (Number.isFinite(v) && v >= 0 ? Math.sqrt(v) : null);
      const posValid = dv.getUint8(4);
      const velValid = dv.getUint8(5);
      const timeSrc = dv.getUint8(6);
      const system = dv.getUint8(7);
      const numSV = dv.getUint8(8);
      const numSVGPS = dv.getUint8(9);
      const numSVBDS = dv.getUint8(10);
      const numSVGLN = dv.getUint8(11);
      const week = dv.getUint16(14, true);
      const tow = finiteOrNull(dv.getFloat64(16, true));
      const ecefX = finiteOrNull(dv.getFloat64(24, true));
      const ecefY = finiteOrNull(dv.getFloat64(32, true));
      const ecefZ = finiteOrNull(dv.getFloat64(40, true));
      const pAcc = sqrtAcc(dv.getFloat32(48, true));
      const ecefVX = finiteOrNull(dv.getFloat32(52, true));
      const ecefVY = finiteOrNull(dv.getFloat32(56, true));
      const ecefVZ = finiteOrNull(dv.getFloat32(60, true));
      const sAcc = sqrtAcc(dv.getFloat32(64, true));
      const pDopRaw = dv.getFloat32(68, true);
      const pDop = Number.isFinite(pDopRaw) && pDopRaw >= 0 && pDopRaw < 1000 ? pDopRaw : null;

      const lla = posValid > 0 ? ecefToLla(ecefX, ecefY, ecefZ) : null;
      const enuVel = velValid > 0 && lla
        ? ecefVelToEnu(ecefVX, ecefVY, ecefVZ, lla.lat, lla.lon)
        : null;
      const speed3D = velValid > 0 && ecefVX !== null && ecefVY !== null && ecefVZ !== null
        ? Math.hypot(ecefVX, ecefVY, ecefVZ)
        : null;

      return {
        type: "NAV-SOL",
        data: {
          runTimeMs: dv.getUint32(0, true),
          posValid,
          velValid,
          timeSrc,
          system,
          numSV,
          numSVGPS,
          numSVBDS,
          numSVGLN,
          week,
          tow,
          ecefX,
          ecefY,
          ecefZ,
          pAcc,
          ecefVX,
          ecefVY,
          ecefVZ,
          sAcc,
          pDop,
          lat: lla ? lla.lat : null,
          lon: lla ? lla.lon : null,
          height: lla ? lla.height : null,
          velN: enuVel ? enuVel.velN : null,
          velE: enuVel ? enuVel.velE : null,
          velU: enuVel ? enuVel.velU : null,
          speed2D: enuVel ? enuVel.speed2D : null,
          speed3D,
          heading: enuVel ? enuVel.heading : null
        }
      };
    }

    if (
      frame.cls === CLASS_NAV &&
      (frame.id === MSG_NAV_GPSINFO || frame.id === MSG_NAV_BDSINFO || frame.id === MSG_NAV_GLINFO) &&
      p.length >= 8
    ) {
      const sysMap = {
        [MSG_NAV_GPSINFO]: "GPS",
        [MSG_NAV_BDSINFO]: "BDS",
        [MSG_NAV_GLINFO]: "GLONASS"
      };
      const numViewSv = dv.getUint8(4);
      const numFixSv = dv.getUint8(5);
      const satellites = [];
      for (let i = 0; i < numViewSv && 8 + (i + 1) * 12 <= p.length; i += 1) {
        const off = 8 + i * 12;
        const flags = dv.getUint8(off + 2);
        satellites.push({
          system: sysMap[frame.id],
          chn: dv.getUint8(off),
          svid: dv.getUint8(off + 1),
          flags,
          used: (flags & 0x01) !== 0,
          quality: dv.getUint8(off + 3),
          cno: dv.getUint8(off + 4),
          elev: dv.getInt8(off + 5),
          azim: dv.getInt16(off + 6, true),
          prRes: dv.getFloat32(off + 8, true)
        });
      }
      return {
        type: "NAV-SVINFO",
        data: {
          system: sysMap[frame.id],
          runTimeMs: dv.getUint32(0, true),
          numViewSv,
          numFixSv,
          satellites
        }
      };
    }

    if (frame.cls === CLASS_NAV && frame.id === MSG_NAV_STATUS && p.length >= 8) {
      return {
        type: "NAV-STATUS",
        data: {
          runTimeMs: dv.getUint32(0, true),
          fixIntervalMs: dv.getUint16(4, true),
          posValid: dv.getUint8(6),
          velValid: dv.getUint8(7)
        }
      };
    }

    if (frame.cls === CLASS_NAV && frame.id === MSG_NAV_TIMEUTC && p.length >= 22) {
      const tAcc = dv.getFloat32(4, true);
      const msErr = dv.getFloat32(8, true);
      return {
        type: "NAV-TIMEUTC",
        data: {
          runTimeMs: dv.getUint32(0, true),
          tAccSecSq: Number.isFinite(tAcc) ? tAcc : null,
          tAccNs: Number.isFinite(tAcc) && tAcc >= 0 ? Math.sqrt(tAcc) * 1e9 : null,
          msErr: Number.isFinite(msErr) ? msErr : null,
          ms: dv.getUint16(12, true),
          year: dv.getUint16(14, true),
          month: dv.getUint8(16),
          day: dv.getUint8(17),
          hour: dv.getUint8(18),
          min: dv.getUint8(19),
          sec: dv.getUint8(20),
          valid: dv.getUint8(21)
        }
      };
    }

    if (frame.cls === CLASS_NAV && frame.id === MSG_NAV_PV && p.length >= 36) {
      const posValid = dv.getUint8(4);
      const velValid = dv.getUint8(5);
      const system = dv.getUint8(6);
      const pDopRaw = dv.getFloat32(12, true);
      const lonRaw = dv.getFloat64(16, true);
      const latRaw = dv.getFloat64(24, true);
      const heightRaw = dv.getFloat32(32, true);
      const sepGeoidRaw = p.length >= 40 ? dv.getFloat32(36, true) : null;
      const hAccVar = p.length >= 44 ? dv.getFloat32(40, true) : null;
      const vAccVar = p.length >= 48 ? dv.getFloat32(44, true) : null;
      const velNRaw = p.length >= 52 ? dv.getFloat32(48, true) : null;
      const velERaw = p.length >= 56 ? dv.getFloat32(52, true) : null;
      const velURaw = p.length >= 60 ? dv.getFloat32(56, true) : null;
      const speed3DRaw = p.length >= 64 ? dv.getFloat32(60, true) : null;
      const speed2DRaw = p.length >= 68 ? dv.getFloat32(64, true) : null;
      const headingRaw = p.length >= 72 ? dv.getFloat32(68, true) : null;
      const sAccVar = p.length >= 76 ? dv.getFloat32(72, true) : null;
      const cAccVar = p.length >= 80 ? dv.getFloat32(76, true) : null;

      const finiteOrNull = (v) => (Number.isFinite(v) ? v : null);
      const sqrtAcc = (v) => (Number.isFinite(v) && v >= 0 ? Math.sqrt(v) : null);

      const height = finiteOrNull(heightRaw);
      const sepGeoid = finiteOrNull(sepGeoidRaw);
      const alt = height !== null && sepGeoid !== null ? height - sepGeoid : null;

      return {
        type: "NAV-PV",
        data: {
          runTimeMs: dv.getUint32(0, true),
          posValid,
          velValid,
          system,
          numSV: dv.getUint8(7),
          numSVGPS: dv.getUint8(8),
          numSVBDS: dv.getUint8(9),
          numSVGLN: dv.getUint8(10),
          pDop: finiteOrNull(pDopRaw),
          lat: finiteOrNull(latRaw),
          lon: finiteOrNull(lonRaw),
          height,
          sepGeoid,
          alt,
          hAcc: sqrtAcc(hAccVar),
          vAcc: sqrtAcc(vAccVar),
          velN: finiteOrNull(velNRaw),
          velE: finiteOrNull(velERaw),
          velU: finiteOrNull(velURaw),
          speed3D: finiteOrNull(speed3DRaw),
          speed2D: finiteOrNull(speed2DRaw),
          heading: finiteOrNull(headingRaw),
          sAcc: sqrtAcc(sAccVar),
          cAcc: sqrtAcc(cAccVar)
        }
      };
    }

    if (frame.cls === CLASS_NAV && frame.id === MSG_NAV_CLOCK && p.length >= 16) {
      const freqBiasMs = dv.getFloat32(4, true);
      const tAccVar = dv.getFloat32(8, true);
      const fAccVar = dv.getFloat32(12, true);
      const systems = [];
      for (let i = 0; i < 3 && 16 + (i + 1) * 16 <= p.length; i += 1) {
        const off = 16 + i * 16;
        const towMs = dv.getFloat64(off, true);
        systems.push({
          name: ["GPS", "BDS", "GLONASS"][i],
          towMs,
          towSec: Number.isFinite(towMs) ? towMs / 1000 : null,
          dtUtc: dv.getFloat32(off + 8, true),
          wn: dv.getUint16(off + 12, true),
          leaps: dv.getInt8(off + 14),
          valid: dv.getUint8(off + 15)
        });
      }
      const primarySys = systems.find((s) => (s.valid & 0x07) !== 0) || systems.find((s) => s.wn > 0) || systems[0] || null;
      return {
        type: "NAV-CLOCK",
        data: {
          runTimeMs: dv.getUint32(0, true),
          freqBiasMs: Number.isFinite(freqBiasMs) ? freqBiasMs : null,
          clkDriftPpm: Number.isFinite(freqBiasMs) ? (freqBiasMs / SPEED_OF_LIGHT) * 1e6 : null,
          clkDriftPpb: Number.isFinite(freqBiasMs) ? (freqBiasMs / SPEED_OF_LIGHT) * 1e9 : null,
          tAccNs: Number.isFinite(tAccVar) && tAccVar >= 0 ? (Math.sqrt(tAccVar) / SPEED_OF_LIGHT) * 1e9 : null,
          fAccPpb: Number.isFinite(fAccVar) && fAccVar >= 0 ? (Math.sqrt(fAccVar) / SPEED_OF_LIGHT) * 1e9 : null,
          primarySys,
          systems
        }
      };
    }

    if (frame.cls === CLASS_TIM && frame.id === MSG_TIM_TP && p.length >= 20) {
      const qErrSec = dv.getFloat32(4, true);
      const towSec = dv.getFloat64(8, true);
      const refTime = dv.getUint8(18);
      const refGnssCode = refTime & 0x0f;
      const refBaseCode = (refTime >> 4) & 0x0f;
      return {
        type: "TIM-TP",
        data: {
          runTimeMs: dv.getUint32(0, true),
          qErrSec: Number.isFinite(qErrSec) ? qErrSec : null,
          qErrNs: Number.isFinite(qErrSec) ? qErrSec * 1e9 : null,
          towSec: Number.isFinite(towSec) ? towSec : null,
          wn: dv.getUint16(16, true),
          refGnss: ["GPS", "BDS", "GLONASS"][refGnssCode] || `GNSS-${refGnssCode}`,
          refBase: refBaseCode === 0 ? "UTC" : "GNSS",
          utcValid: dv.getUint8(19)
        }
      };
    }

    if (frame.cls === CLASS_MON && frame.id === MSG_MON_VER && p.length >= 32) {
      const dec = new TextDecoder("ascii");
      const swVersion = dec.decode(p.slice(0, 32)).split("\0")[0].trim();
      const hwVersion = p.length >= 64 ? dec.decode(p.slice(32, 64)).split("\0")[0].trim() : "";
      return {
        type: "MON-VER",
        data: { swVersion, hwVersion }
      };
    }

    return null;
  }

  // --- Live GNSS NMEA + Binary State Tracker ---

  function ecefToLla(x, y, z) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      return null;
    }
    const r = Math.hypot(x, y, z);
    if (r < 1e5) {
      return null;
    }
    const a = 6378137.0;
    const f = 1 / 298.257223563;
    const e2 = f * (2 - f);
    const p = Math.hypot(x, y);
    const lon = Math.atan2(y, x);
    let lat = Math.atan2(z, p * (1 - e2));
    for (let i = 0; i < 6; i += 1) {
      const sinLat = Math.sin(lat);
      const n = a / Math.sqrt(1 - e2 * sinLat * sinLat);
      lat = Math.atan2(z + e2 * n * sinLat, p);
    }
    const sinLat = Math.sin(lat);
    const cosLat = Math.cos(lat);
    const n = a / Math.sqrt(1 - e2 * sinLat * sinLat);
    const height = Math.abs(cosLat) > 1e-9
      ? p / cosLat - n
      : Math.abs(z) / Math.max(Math.abs(sinLat), 1e-9) - n * (1 - e2);
    return {
      lat: (lat * 180) / Math.PI,
      lon: (lon * 180) / Math.PI,
      height
    };
  }

  function ecefVelToEnu(vx, vy, vz, latDeg, lonDeg) {
    if (
      !Number.isFinite(vx) ||
      !Number.isFinite(vy) ||
      !Number.isFinite(vz) ||
      !Number.isFinite(latDeg) ||
      !Number.isFinite(lonDeg)
    ) {
      return null;
    }
    const lat = (latDeg * Math.PI) / 180;
    const lon = (lonDeg * Math.PI) / 180;
    const sinLat = Math.sin(lat);
    const cosLat = Math.cos(lat);
    const sinLon = Math.sin(lon);
    const cosLon = Math.cos(lon);
    const velE = -sinLon * vx + cosLon * vy;
    const velN = -sinLat * cosLon * vx - sinLat * sinLon * vy + cosLat * vz;
    const velU = cosLat * cosLon * vx + cosLat * sinLon * vy + sinLat * vz;
    const speed2D = Math.hypot(velN, velE);
    const heading = speed2D >= 0.05 ? ((Math.atan2(velE, velN) * 180) / Math.PI + 360) % 360 : null;
    return { velN, velE, velU, speed2D, heading };
  }

  global.CasicProtocol = {
    CLASS_NAV,
    CLASS_TIM,
    CLASS_ACK,
    CLASS_CFG,
    CLASS_MON,
    PROTO_MASK,
    NAV_SYSTEM,
    CFG_CFG_MODE,
    DYN_MODELS,
    FIX_MODES,
    CASIC_NAV_MESSAGES,
    CASIC_NMEA_MSG_MAP,
    buildPcasSave,
    buildPcasBaud,
    buildPcasRate,
    buildPcasNmeaMask,
    buildPcasConstellations,
    buildPcasVersionQuery,
    buildPcasReset,
    encodeCfgPrtPoll,
    encodeCfgPrtSet,
    encodeCfgMsgPoll,
    encodeCfgMsgSet,
    encodeCfgRst,
    encodeCfgTpPoll,
    encodeCfgTpSet,
    encodeCfgRatePoll,
    encodeCfgRateSet,
    encodeCfgCfg,
    encodeCfgTmodePoll,
    encodeCfgTmodeSet,
    encodeMonVerPoll,
    encodeCfgNavxPoll,
    encodeCfgNavxSet,
    decodeUartMode,
    encodeUartMode,
    decodeBinaryFrame
  };
})(window);
