(function (global) {
  "use strict";

  const S = global.GpsdoStream;

  const CLASS_NAV = 0x01;
  const CLASS_RXM = 0x02;
  const CLASS_ACK = 0x05;
  const CLASS_CFG = 0x06;
  const CLASS_MON = 0x0a;
  const CLASS_TIM = 0x0d;
  const CLASS_NMEA = 0xf0;

  const NAVSAT_MASK = {
    GPS_L1: 0x00000001,
    GLO_G1: 0x00000002,
    BDS_B1: 0x00000004,
    GAL_E1: 0x00000010,
    QZSS_L1: 0x00000020,
    SBAS_L1: 0x00000040,
    IRNSS_L5: 0x00000080,
    GPS_L1C: 0x00000100,
    GPS_L5: 0x00000200,
    GPS_L2C: 0x00000400,
    BDS_B2A: 0x00001000,
    GLO_G2: 0x00002000,
    BDS_B2I: 0x00004000,
    GAL_E5A: 0x00008000,
    GAL_E5B: 0x00010000,
    BDS_B1C: 0x00020000,
    QZSS_L5: 0x00080000
  };

  const NAVSAT_CONSTELLATIONS = {
    GPS: NAVSAT_MASK.GPS_L1 | NAVSAT_MASK.GPS_L1C | NAVSAT_MASK.GPS_L5 | NAVSAT_MASK.GPS_L2C,
    BDS: NAVSAT_MASK.BDS_B1 | NAVSAT_MASK.BDS_B2A | NAVSAT_MASK.BDS_B2I | NAVSAT_MASK.BDS_B1C,
    GLONASS: NAVSAT_MASK.GLO_G1 | NAVSAT_MASK.GLO_G2,
    GALILEO: NAVSAT_MASK.GAL_E1 | NAVSAT_MASK.GAL_E5A | NAVSAT_MASK.GAL_E5B,
    QZSS: NAVSAT_MASK.QZSS_L1 | NAVSAT_MASK.QZSS_L5,
    SBAS: NAVSAT_MASK.SBAS_L1,
    IRNSS: NAVSAT_MASK.IRNSS_L5
  };

  const SIMPLERST_MODE = {
    HW_RESET: 0x00,
    COLD: 0x01,
    WARM: 0x02,
    HOT: 0x03
  };

  const CFG_CFG_ACTION = {
    SAVE: 0,
    LOAD: 1,
    CLEAR: 2
  };

  const CFG_CFG_DEFAULT_MASK = 0x0000002f;

  const NMEA_VERSIONS = [
    { value: 0x30, label: "NMEA 3.01 (0x30)" },
    { value: 0x40, label: "NMEA 4.00 (0x40)" },
    { value: 0x41, label: "NMEA 4.10 (0x41)" },
    { value: 0x4b, label: "NMEA 4.11 (0x4B)" }
  ];

  // CFG-NMEAVER (06:43) 1-byte enum
  const NMEAVER_VERSIONS = [
    { value: 0, label: "Not supported" },
    { value: 1, label: "NMEA 3.01" },
    { value: 2, label: "NMEA 4.00" },
    { value: 3, label: "NMEA 4.10" },
    { value: 4, label: "NMEA 4.11" }
  ];

  function nmeaverToCfgNmeaByte(ver) {
    const n = Number(ver);
    if (n === 1) return 0x30;
    if (n === 2) return 0x40;
    if (n === 3) return 0x41;
    if (n === 4) return 0x4b;
    if (n === 0x30 || n === 0x40 || n === 0x41 || n === 0x4b) return n;
    return 0x41;
  }

  function cfgNmeaByteToNmeaver(byteVal) {
    const n = Number(byteVal);
    if (n === 0x30) return 1;
    if (n === 0x40) return 2;
    if (n === 0x41) return 3;
    if (n === 0x4b) return 4;
    if (n >= 0 && n <= 4) return n;
    return n;
  }

  const ALLYSTAR_NAV_MESSAGES = [
    { key: "01:02", cls: 0x01, id: 0x02, name: "NAV-POSLLH", desc: "Geodetic position (Lat/Lon/Alt)", defaultRate: 1 },
    { key: "01:01", cls: 0x01, id: 0x01, name: "NAV-POSECEF", desc: "ECEF X/Y/Z & pAcc", defaultRate: 0 },
    { key: "01:12", cls: 0x01, id: 0x12, name: "NAV-VELNED", desc: "Velocity NED & heading", defaultRate: 1 },
    { key: "01:11", cls: 0x01, id: 0x11, name: "NAV-VELECEF", desc: "ECEF velocity", defaultRate: 0 },
    { key: "01:04", cls: 0x01, id: 0x04, name: "NAV-DOP", desc: "GDOP/PDOP/HDOP/VDOP/TDOP", defaultRate: 1 },
    { key: "01:21", cls: 0x01, id: 0x21, name: "NAV-TIMEUTC", desc: "UTC date/time & validity", defaultRate: 1 },
    { key: "01:05", cls: 0x01, id: 0x05, name: "NAV-TIME", desc: "GNSS time, week & leapS", defaultRate: 1 },
    { key: "01:22", cls: 0x01, id: 0x22, name: "NAV-CLOCK", desc: "Clock bias, drift & tAcc/fAcc", defaultRate: 1 },
    { key: "01:30", cls: 0x01, id: 0x30, name: "NAV-SVINFO", desc: "Tracked SVs, SNR & sky plot", defaultRate: 1 },
    { key: "01:31", cls: 0x01, id: 0x31, name: "NAV-SVIN", desc: "Survey-in progress & mean sigma", defaultRate: 1 },
    { key: "01:C0", cls: 0x01, id: 0xc0, name: "NAV-AUTO", desc: "Compact combined PVT", defaultRate: 0 }
  ];

  const ALLYSTAR_NMEA_MESSAGES = [
    { key: "F0:00", cls: 0xf0, id: 0x00, name: "GGA", desc: "Fix quality, SVs, altitude" },
    { key: "F0:01", cls: 0xf0, id: 0x01, name: "GLL", desc: "Geographic lat/lon" },
    { key: "F0:02", cls: 0xf0, id: 0x02, name: "GSA", desc: "Active SVs & DOP" },
    { key: "F0:03", cls: 0xf0, id: 0x03, name: "GRS", desc: "Range residuals" },
    { key: "F0:04", cls: 0xf0, id: 0x04, name: "GSV", desc: "Satellites in view" },
    { key: "F0:05", cls: 0xf0, id: 0x05, name: "RMC", desc: "UTC, speed & course" },
    { key: "F0:06", cls: 0xf0, id: 0x06, name: "VTG", desc: "Course & ground speed" },
    { key: "F0:07", cls: 0xf0, id: 0x07, name: "ZDA", desc: "UTC date & time" },
    { key: "F0:08", cls: 0xf0, id: 0x08, name: "GST", desc: "Pseudorange error stats" },
    { key: "F0:20", cls: 0xf0, id: 0x20, name: "TXT", desc: "Receiver text & antenna" }
  ];

  const MESSAGE_NAMES = {
    "01:01": "NAV-POSECEF",
    "01:02": "NAV-POSLLH",
    "01:04": "NAV-DOP",
    "01:05": "NAV-TIME",
    "01:11": "NAV-VELECEF",
    "01:12": "NAV-VELNED",
    "01:21": "NAV-TIMEUTC",
    "01:22": "NAV-CLOCK",
    "01:30": "NAV-SVINFO",
    "01:31": "NAV-SVIN",
    "01:C0": "NAV-AUTO",
    "02:13": "RXM-SFRBX",
    "02:15": "RXM-RAWX",
    "05:00": "ACK-NAK",
    "05:01": "ACK-ACK",
    "06:00": "CFG-PRT",
    "06:01": "CFG-MSG",
    "06:02": "CFG-INF",
    "06:03": "CFG-RST",
    "06:04": "CFG-RATE",
    "06:07": "CFG-PPS",
    "06:08": "CFG-NMEA",
    "06:09": "CFG-CFG",
    "06:0A": "CFG-DOP",
    "06:0B": "CFG-ELEV",
    "06:0C": "CFG-NAVSAT",
    "06:0D": "CFG-HEIGHT",
    "06:0E": "CFG-SBAS",
    "06:0F": "CFG-SPDHOLD",
    "06:12": "CFG-SURVEY",
    "06:13": "CFG-FIXEDLLA",
    "06:14": "CFG-FIXEDECEF",
    "06:40": "CFG-SIMPLERST",
    "06:43": "CFG-NMEAVER",
    "0A:04": "MON-VER",
    "0A:09": "MON-HW",
    "0D:01": "TIM-TP",
    "0D:03": "TIM-TM2",
    "F0:00": "NMEA-GGA",
    "F0:01": "NMEA-GLL",
    "F0:02": "NMEA-GSA",
    "F0:03": "NMEA-GRS",
    "F0:04": "NMEA-GSV",
    "F0:05": "NMEA-RMC",
    "F0:06": "NMEA-VTG",
    "F0:07": "NMEA-ZDA",
    "F0:08": "NMEA-GST",
    "F0:20": "NMEA-TXT"
  };

  function viewOf(bytes) {
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  function trimAsciiZ(bytes) {
    let end = bytes.length;
    for (let i = 0; i < bytes.length; i += 1) {
      if (bytes[i] === 0) {
        end = i;
        break;
      }
    }
    return new TextDecoder("latin1").decode(bytes.subarray(0, end)).trim();
  }

  function mapSvidToSystem(svid) {
    const id = Number(svid);
    if (!Number.isFinite(id) || id <= 0) return { system: null, prn: id };
    if (id >= 1 && id <= 32) return { system: "GPS", prn: id };
    if (id >= 33 && id <= 64) return { system: "SBAS", prn: id };
    if (id >= 65 && id <= 96) return { system: "GLONASS", prn: id };
    if (id >= 101 && id <= 119) return { system: "GALILEO", prn: id - 100 };
    if (id >= 120 && id <= 140) return { system: "SBAS", prn: id };
    if (id >= 141 && id <= 158) return { system: "BDS", prn: id - 140 };
    if (id >= 161 && id <= 192) return { system: "BDS", prn: id - 160 };
    if (id >= 193 && id <= 200) return { system: "QZSS", prn: id };
    if (id >= 201 && id <= 263) return { system: "BDS", prn: id - 200 };
    if (id >= 301 && id <= 336) return { system: "GALILEO", prn: id - 300 };
    if (id >= 401 && id <= 464) return { system: "BDS", prn: id - 400 };
    return { system: null, prn: id };
  }

  function encodeMonVerPoll() {
    return S.buildAsbinPacket(CLASS_MON, 0x04, []);
  }

  function encodeCfgPrtPoll(portId) {
    if (portId !== undefined && portId !== null) {
      return S.buildAsbinPacket(CLASS_CFG, 0x00, [Number(portId) & 0xff]);
    }
    return S.buildAsbinPacket(CLASS_CFG, 0x00, []);
  }

  function encodeCfgPrtSet(options) {
    const portId = Number(options?.portId ?? 0) & 0xff;
    const baudRate = (Number(options?.baudRate) || 115200) >>> 0;
    const variant = options?.variant || "standard";

    if (variant === "extended20" || options?.rawLength === 20) {
      const p = new Uint8Array(20);
      if (options?.raw20 instanceof Uint8Array && options.raw20.length >= 20) {
        p.set(options.raw20.subarray(0, 20));
      }
      const dv = viewOf(p);
      p[0] = portId;
      dv.setUint32(4, Number(options?.mode ?? 0x000008c0) >>> 0, true);
      dv.setUint32(8, baudRate, true);
      dv.setUint16(12, Number(options?.inProtoMask ?? 0x07) & 0xffff, true);
      dv.setUint16(14, Number(options?.outProtoMask ?? 0x03) & 0xffff, true);
      return S.buildAsbinPacket(CLASS_CFG, 0x00, p);
    }

    const p = new Uint8Array(8);
    const dv = viewOf(p);
    p[0] = portId;
    p[1] = Number(options?.res1 ?? 0) & 0xff;
    p[2] = Number(options?.res2 ?? 0) & 0xff;
    p[3] = Number(options?.res3 ?? 0) & 0xff;
    dv.setUint32(4, baudRate, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x00, p);
  }

  function encodeCfgMsgPoll(cls, id) {
    return S.buildAsbinPacket(CLASS_CFG, 0x01, [cls & 0xff, id & 0xff]);
  }

  function encodeCfgMsgSet(cls, id, rateOrRates) {
    if (Array.isArray(rateOrRates)) {
      const p = new Uint8Array(2 + rateOrRates.length);
      p[0] = cls & 0xff;
      p[1] = id & 0xff;
      for (let i = 0; i < rateOrRates.length; i += 1) {
        p[2 + i] = Number(rateOrRates[i]) & 0xff;
      }
      return S.buildAsbinPacket(CLASS_CFG, 0x01, p);
    }
    return S.buildAsbinPacket(CLASS_CFG, 0x01, [
      cls & 0xff,
      id & 0xff,
      Number(rateOrRates) & 0xff
    ]);
  }

  function encodeCfgInfPoll(protocolId) {
    if (protocolId !== undefined && protocolId !== null) {
      return S.buildAsbinPacket(CLASS_CFG, 0x02, [Number(protocolId) & 0xff]);
    }
    return S.buildAsbinPacket(CLASS_CFG, 0x02, []);
  }

  function encodeCfgInfSet(options) {
    const protocolId = Number(options?.protocolId ?? 0) & 0xff;
    const mask = options?.mask instanceof Uint8Array
      ? options.mask
      : new Uint8Array(options?.mask || [0x07, 0x07, 0x07, 0x07, 0x07, 0x07]);
    const p = new Uint8Array(4 + mask.length);
    p[0] = protocolId;
    p.set(mask, 4);
    return S.buildAsbinPacket(CLASS_CFG, 0x02, p);
  }

  function encodeCfgRst(navBbrMask, resetMode) {
    const p = new Uint8Array(4);
    const dv = viewOf(p);
    dv.setUint16(0, Number(navBbrMask ?? 0) & 0xffff, true);
    p[2] = Number(resetMode ?? 0) & 0xff;
    p[3] = 0;
    return S.buildAsbinPacket(CLASS_CFG, 0x03, p);
  }

  function encodeCfgRatePoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x04, []);
  }

  function encodeCfgRateSet(measRateMs, navRate, timeRef, lengthHint) {
    const meas = Math.max(20, Math.min(65535, Math.round(Number(measRateMs) || 1000)));
    if (lengthHint === 2) {
      const p = new Uint8Array(2);
      viewOf(p).setUint16(0, meas, true);
      return S.buildAsbinPacket(CLASS_CFG, 0x04, p);
    }
    const p = new Uint8Array(6);
    const dv = viewOf(p);
    dv.setUint16(0, meas, true);
    dv.setUint16(2, Math.max(1, Math.min(127, Math.round(Number(navRate) || 1))), true);
    dv.setUint16(4, Math.max(0, Math.min(5, Math.round(Number(timeRef) || 0))), true);
    return S.buildAsbinPacket(CLASS_CFG, 0x04, p);
  }

  function encodeCfgPpsPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x07, []);
  }

  function encodeCfgPpsSet(options) {
    const variant = options?.variant === "v1" || options?.variant === "cynosure1" ? "v1" : "v2";
    const polarity = Number(options?.polarity ?? 1) ? 1 : 0;

    if (variant === "v1") {
      const p = new Uint8Array(5);
      const dv = viewOf(p);
      const lengthUs = Math.max(0, Math.round(Number(options?.lengthUs ?? options?.widthUs ?? 100000))) >>> 0;
      dv.setUint32(0, lengthUs, true);
      p[4] = polarity;
      return S.buildAsbinPacket(CLASS_CFG, 0x07, p);
    }

    const p = new Uint8Array(15);
    const dv = viewOf(p);
    const periodUs = Math.max(1000, Math.round(Number(options?.periodUs ?? 1000000))) >>> 0;
    const offsetNs = Math.round(Number(options?.offsetNs ?? 0)) | 0;
    const parseFiniteNum = (v) => {
      if (v === null || v === undefined || v === "" || typeof v === "boolean") return NaN;
      if (typeof v === "string" && v.trim() === "") return NaN;
      const n = Number(v);
      return Number.isFinite(n) ? n : NaN;
    };
    let duty1e6 = parseFiniteNum(options?.duty1e6);
    if (!Number.isFinite(duty1e6)) {
      const widthUsInput = parseFiniteNum(options?.widthUs ?? options?.lengthUs);
      if (Number.isFinite(widthUsInput) && periodUs > 0) {
        duty1e6 = Math.round((widthUsInput / periodUs) * 1e6);
      } else {
        duty1e6 = 100000;
      }
    }
    duty1e6 = Math.max(0, Math.min(999999, Math.round(duty1e6))) >>> 0;
    const gpio = Math.max(0, Math.min(255, Math.round(Number(options?.gpio ?? 0)))) & 0xff;
    const sync = Number(options?.sync ?? 0) ? 1 : 0;

    dv.setUint32(0, periodUs, true);
    dv.setInt32(4, offsetNs, true);
    dv.setUint32(8, duty1e6, true);
    p[12] = polarity;
    p[13] = gpio;
    p[14] = sync;
    return S.buildAsbinPacket(CLASS_CFG, 0x07, p);
  }

  function encodeCfgNmeaPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x08, []);
  }

  function encodeCfgNmeaSet(options, baseRaw) {
    const len = baseRaw instanceof Uint8Array && baseRaw.length >= 4 ? baseRaw.length : 4;
    const p = new Uint8Array(len);
    if (baseRaw instanceof Uint8Array) {
      p.set(baseRaw.subarray(0, len));
    }
    p[0] = Number(options?.filter ?? p[0] ?? 0) & 0xff;
    p[1] = Number(options?.nmeaVersion ?? p[1] ?? 0x41) & 0xff;
    p[2] = Number(options?.numSV ?? p[2] ?? 0) & 0xff;
    p[3] = Number(options?.flags ?? p[3] ?? 0) & 0xff;
    return S.buildAsbinPacket(CLASS_CFG, 0x08, p);
  }

  function encodeCfgCfg(action, mask) {
    const p = new Uint8Array(8);
    const dv = viewOf(p);
    dv.setUint32(0, (Number(action) || 0) >>> 0, true);
    dv.setUint32(4, (mask === undefined ? CFG_CFG_DEFAULT_MASK : Number(mask)) >>> 0, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x09, p);
  }

  function encodeCfgDopPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x0a, []);
  }

  function encodeCfgDopSet(options) {
    const pDopRaw = Math.max(0, Math.min(65535, Math.round((Number(options?.pDop ?? 25) || 0) * 100)));
    const tDopRaw = Math.max(0, Math.min(65535, Math.round((Number(options?.tDop ?? 25) || 0) * 100)));
    const p = new Uint8Array(4);
    const dv = viewOf(p);
    dv.setUint16(0, pDopRaw, true);
    dv.setUint16(2, tDopRaw, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x0a, p);
  }

  function encodeCfgElevPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x0b, []);
  }

  function encodeCfgElevSet(options) {
    const degToRad = Math.PI / 180;
    const trkDeg = Number(options?.trkDeg ?? 5);
    const naviDeg = Number(options?.naviDeg ?? trkDeg);
    const p = new Uint8Array(8);
    const dv = viewOf(p);
    dv.setFloat32(0, trkDeg * degToRad, true);
    dv.setFloat32(4, naviDeg * degToRad, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x0b, p);
  }

  function encodeCfgNavsatPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x0c, []);
  }

  function encodeCfgNavsatSet(enableMask) {
    const p = new Uint8Array(4);
    viewOf(p).setUint32(0, (Number(enableMask) || 0) >>> 0, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x0c, p);
  }

  function encodeCfgHeightPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x0d, []);
  }

  function encodeCfgHeightSet(options, baseRaw) {
    if (options?.variant === "limits8" || (baseRaw instanceof Uint8Array && baseRaw.length === 8)) {
      const p = new Uint8Array(8);
      if (baseRaw instanceof Uint8Array && baseRaw.length >= 8) {
        p.set(baseRaw.subarray(0, 8));
      }
      const dv = viewOf(p);
      dv.setInt32(0, Math.round(Number(options?.maxHeight ?? 50000)) | 0, true);
      dv.setInt32(4, Math.round(Number(options?.minHeight ?? -1000)) | 0, true);
      return S.buildAsbinPacket(CLASS_CFG, 0x0d, p);
    }
    const p = new Uint8Array(16);
    if (baseRaw instanceof Uint8Array && baseRaw.length >= 16) {
      p.set(baseRaw.subarray(0, 16));
    }
    const dv = viewOf(p);
    dv.setFloat32(0, Number(options?.minHeight ?? -1000), true);
    dv.setFloat32(4, Number(options?.maxHeight ?? 50000), true);
    dv.setFloat32(8, Number(options?.fixedHeight ?? 0), true);
    p[12] = Number(options?.mode ?? 0) & 0xff;
    return S.buildAsbinPacket(CLASS_CFG, 0x0d, p);
  }

  function encodeCfgSbasPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x0e, []);
  }

  function encodeCfgSbasSet(options, baseRaw) {
    const len = baseRaw instanceof Uint8Array && baseRaw.length >= 8 ? baseRaw.length : 8;
    const p = new Uint8Array(len);
    if (baseRaw instanceof Uint8Array) {
      p.set(baseRaw.subarray(0, len));
    }
    p[0] = Number(options?.mode ?? 1) & 0xff;
    p[1] = Number(options?.usage ?? 0x07) & 0xff;
    p[2] = Math.max(0, Math.min(3, Math.round(Number(options?.maxSbas ?? 3)))) & 0xff;
    p[3] = Number(options?.scanMode2 ?? 0) & 0xff;
    const dv = viewOf(p);
    dv.setUint32(4, (Number(options?.scanMode1 ?? 0) || 0) >>> 0, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x0e, p);
  }

  function encodeCfgSpdholdPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x0f, []);
  }

  function encodeCfgSpdholdSet(thresholdCmS) {
    const p = new Uint8Array(2);
    const val = Math.max(0, Math.min(65535, Math.round(Number(thresholdCmS) || 0)));
    viewOf(p).setUint16(0, val, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x0f, p);
  }

  function encodeCfgSurveyPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x12, []);
  }

  function encodeCfgSurveySet(options) {
    const p = new Uint8Array(8);
    const dv = viewOf(p);
    const minDur = Math.max(0, Math.round(Number(options?.minDurS ?? 60))) >>> 0;
    const accLimitMm = Math.max(0, Math.round(Number(options?.accLimitMm ?? 5000))) >>> 0;
    dv.setUint32(0, minDur, true);
    dv.setUint32(4, accLimitMm, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x12, p);
  }

  function encodeCfgFixedLlaPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x13, []);
  }

  function encodeCfgFixedLlaSet(options) {
    const latDeg = Number(options?.latDeg ?? 0);
    const lonDeg = Number(options?.lonDeg ?? 0);
    const altM = Number(options?.altM ?? 0);
    if (options?.format === "float64") {
      const p = new Uint8Array(24);
      const dv = viewOf(p);
      dv.setFloat64(0, latDeg, true);
      dv.setFloat64(8, lonDeg, true);
      dv.setFloat64(16, altM, true);
      return S.buildAsbinPacket(CLASS_CFG, 0x13, p);
    }
    const p = new Uint8Array(12);
    const dv = viewOf(p);
    dv.setInt32(0, Math.round(latDeg * 1e7) | 0, true);
    dv.setInt32(4, Math.round(lonDeg * 1e7) | 0, true);
    dv.setInt32(8, Math.round(altM * 1000) | 0, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x13, p);
  }

  function encodeCfgFixedEcefPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x14, []);
  }

  function encodeCfgFixedEcefSet(options) {
    const p = new Uint8Array(12);
    const dv = viewOf(p);
    dv.setInt32(0, Math.round(Number(options?.xM ?? 0) * 100) | 0, true);
    dv.setInt32(4, Math.round(Number(options?.yM ?? 0) * 100) | 0, true);
    dv.setInt32(8, Math.round(Number(options?.zM ?? 0) * 100) | 0, true);
    return S.buildAsbinPacket(CLASS_CFG, 0x14, p);
  }

  function encodeCfgSimpleRst(mode) {
    return S.buildAsbinPacket(CLASS_CFG, 0x40, [Number(mode) & 0xff]);
  }

  function encodeCfgNmeaverPoll() {
    return S.buildAsbinPacket(CLASS_CFG, 0x43, []);
  }

  function encodeCfgNmeaverSet(version) {
    return S.buildAsbinPacket(CLASS_CFG, 0x43, [Number(version) & 0xff]);
  }

  function decodeNavSvin(p) {
    if (p.length < 18) return null;
    const dv = viewOf(p);
    const iTOW = dv.getUint32(0, true);
    const posUsed = dv.getUint32(4, true);
    const meanStdDev01Mm = dv.getUint32(8, true);
    const meanStdDevM = meanStdDev01Mm * 0.0001;
    let valid = false;
    let finished = false;
    if (p.length >= 20) {
      const vWord = dv.getUint32(12, true);
      const sWord = dv.getUint32(16, true);
      valid = (vWord & 0xff) !== 0;
      finished = (sWord & 0xff) !== 0;
    } else {
      valid = p[12] !== 0;
      finished = p[13] !== 0;
    }
    return {
      iTOW,
      posUsed,
      meanStdDev01Mm,
      meanStdDevM,
      valid,
      finished
    };
  }

  function decodeNavAuto(p) {
    if (p.length < 8) return null;
    const dv = viewOf(p);
    const fixState = p[0];
    const year = dv.getUint16(1, true);
    const month = p[3];
    const day = p[4];
    const hour = p[5];
    const min = p[6];
    const sec = p[7];
    const result = {
      fixState,
      year,
      month,
      day,
      hour,
      min,
      sec,
      lon: null,
      lat: null,
      alt: null,
      speed2D: null,
      heading: null,
      pDop: null,
      hDop: null
    };
    if (p.length >= 24) {
      const rawLon = dv.getInt32(8, true) * 1e-7;
      const rawLat = dv.getInt32(12, true) * 1e-7;
      const rawAlt = dv.getInt32(16, true) * 0.001;
      if (Math.abs(rawLat) <= 90 && Math.abs(rawLon) <= 180) {
        result.lon = rawLon;
        result.lat = rawLat;
        if (Math.abs(rawAlt) < 100000) {
          result.alt = rawAlt;
        }
      }
    }
    return result;
  }

  function decodeTimTp(p) {
    if (p.length < 16) return null;
    const dv = viewOf(p);
    const towMs = dv.getUint32(0, true);
    const towSubMs = dv.getUint32(4, true);
    const qErrPs = dv.getInt32(8, true);
    const wn = dv.getUint16(12, true);
    const flags = p[14];
    const refInfo = p[15];
    const timeRefGnss = refInfo & 0x0f;
    const gnssNames = ["GPS", "GLONASS", "BDS", "GALILEO", "NavIC"];
    const refGnss = timeRefGnss === 15
      ? "Unknown"
      : (gnssNames[timeRefGnss] || `GNSS-${timeRefGnss}`);
    const refBase = (flags & 0x01) !== 0 ? "UTC" : "GNSS";
    const utcAvail = (flags & 0x02) !== 0;
    const raim = (flags >> 2) & 0x03;
    const qErrInvalid = (flags & 0x10) !== 0;
    const towSec = towMs * 1e-3 + towSubMs * Math.pow(2, -32) * 1e-3;
    return {
      towMs,
      towSubMs,
      towSec: Number.isFinite(towSec) ? towSec : null,
      qErrPs,
      qErrNs: qErrInvalid ? null : qErrPs * 1e-3,
      wn,
      flags,
      refInfo,
      refGnss,
      refBase,
      timeBase: refBase,
      utcAvail,
      utcValid: utcAvail ? 3 : 0,
      raim,
      qErrInvalid
    };
  }

  function decodeTimTm2(p) {
    if (p.length < 28) return null;
    const dv = viewOf(p);
    const flags = p[1];
    return {
      ch: p[0],
      flags,
      mode: (flags & 0x01) !== 0 ? "running" : "single",
      newFallingEdge: (flags & 0x04) !== 0,
      timeValid: (flags & 0x40) !== 0,
      newRisingEdge: (flags & 0x80) !== 0,
      count: dv.getUint16(2, true),
      wnR: dv.getUint16(4, true),
      wnF: dv.getUint16(6, true),
      towMsR: dv.getUint32(8, true),
      towSubMsR: dv.getUint32(12, true),
      towMsF: dv.getUint32(16, true),
      towSubMsF: dv.getUint32(20, true),
      accEstNs: dv.getUint32(24, true)
    };
  }

  function decodeBinaryFrame(frame) {
    if (!frame || !frame.ok || frame.protocol !== "ASBIN") {
      return null;
    }
    const key = `${S.hexByte(frame.cls)}:${S.hexByte(frame.id)}`;
    const p = frame.payload || new Uint8Array(0);
    const dv = viewOf(p);

    if (key === "05:01" || key === "05:00") {
      if (p.length < 2) return null;
      return {
        protocol: "ASBIN",
        type: key === "05:01" ? "ACK-ACK" : "ACK-NAK",
        cls: frame.cls,
        id: frame.id,
        data: {
          acked: key === "05:01",
          targetCls: p[0],
          targetId: p[1],
          targetName: MESSAGE_NAMES[`${S.hexByte(p[0])}:${S.hexByte(p[1])}`] || ""
        }
      };
    }

    if (key === "0A:04") {
      if (p.length < 32) return null;
      let swVersion = "";
      let hwVersion = "";
      const extensions = [];
      if (p.length >= 64) {
        swVersion = trimAsciiZ(p.subarray(0, 32));
        hwVersion = trimAsciiZ(p.subarray(32, 64));
        for (let off = 64; off + 30 <= p.length; off += 32) {
          const sliceLen = Math.min(32, p.length - off);
          const ext = trimAsciiZ(p.subarray(off, off + sliceLen));
          if (ext) extensions.push(ext);
        }
      } else {
        swVersion = trimAsciiZ(p.subarray(0, 16));
        hwVersion = trimAsciiZ(p.subarray(16, 32));
        for (let off = 32; off + 16 <= p.length; off += 16) {
          const ext = trimAsciiZ(p.subarray(off, off + 16));
          if (ext) extensions.push(ext);
        }
      }
      return {
        protocol: "ASBIN",
        type: "MON-VER",
        cls: frame.cls,
        id: frame.id,
        data: { swVersion, hwVersion, extensions, rawLength: p.length }
      };
    }

    if (key === "06:00") {
      if (p.length < 8) return null;
      const portId = p[0];
      if (p.length >= 20) {
        const mode = dv.getUint32(4, true);
        const baudRate = dv.getUint32(8, true);
        const inProtoMask = dv.getUint16(12, true);
        const outProtoMask = dv.getUint16(14, true);
        return {
          protocol: "ASBIN",
          type: "CFG-PRT",
          cls: frame.cls,
          id: frame.id,
          data: {
            portId,
            mode,
            baudRate,
            inProtoMask,
            outProtoMask,
            variant: "extended20",
            raw20: new Uint8Array(p.subarray(0, 20))
          }
        };
      }
      const baudRate = dv.getUint32(4, true);
      return {
        protocol: "ASBIN",
        type: "CFG-PRT",
        cls: frame.cls,
        id: frame.id,
        data: {
          portId,
          res1: p[1],
          res2: p[2],
          res3: p[3],
          baudRate,
          inProtoMask: null,
          outProtoMask: null,
          mode: null,
          variant: "standard"
        }
      };
    }

    if (key === "06:01") {
      if (p.length < 3) return null;
      const targetCls = p[0];
      const targetId = p[1];
      const rates = [];
      for (let i = 2; i < p.length; i += 1) {
        rates.push(p[i]);
      }
      return {
        protocol: "ASBIN",
        type: "CFG-MSG",
        cls: frame.cls,
        id: frame.id,
        data: {
          targetCls,
          targetId,
          targetKey: `${S.hexByte(targetCls)}:${S.hexByte(targetId)}`,
          rate: rates[0] ?? 0,
          rates
        }
      };
    }

    if (key === "06:02") {
      if (p.length < 1) return null;
      return {
        protocol: "ASBIN",
        type: "CFG-INF",
        cls: frame.cls,
        id: frame.id,
        data: {
          protocolId: p[0],
          mask: p.length >= 10 ? new Uint8Array(p.subarray(4, 10)) : new Uint8Array(p.subarray(1))
        }
      };
    }

    if (key === "06:04") {
      if (p.length < 2) return null;
      const measRateMs = dv.getUint16(0, true);
      const navRate = p.length >= 4 ? dv.getUint16(2, true) : 1;
      const timeRef = p.length >= 6 ? dv.getUint16(4, true) : 0;
      return {
        protocol: "ASBIN",
        type: "CFG-RATE",
        cls: frame.cls,
        id: frame.id,
        data: { measRateMs, navRate, timeRef, rawLength: p.length }
      };
    }

    if (key === "06:07") {
      if (p.length >= 15) {
        const periodUs = dv.getUint32(0, true);
        const offsetNs = dv.getInt32(4, true);
        const duty1e6 = dv.getUint32(8, true);
        const widthUs = periodUs > 0 ? Math.round((periodUs * duty1e6) / 1e6) : 0;
        const polarity = p[12];
        const gpio = p[13];
        const sync = p[14];
        return {
          protocol: "ASBIN",
          type: "CFG-PPS",
          cls: frame.cls,
          id: frame.id,
          data: {
            variant: "v2",
            periodUs,
            offsetNs,
            duty1e6,
            dutyPct: duty1e6 / 1e4,
            widthUs,
            polarity,
            gpio,
            sync
          }
        };
      }
      if (p.length >= 5) {
        const lengthUs = dv.getUint32(0, true);
        const polarity = p[4];
        return {
          protocol: "ASBIN",
          type: "CFG-PPS",
          cls: frame.cls,
          id: frame.id,
          data: {
            variant: "v1",
            periodUs: 1000000,
            offsetNs: 0,
            duty1e6: Math.round((lengthUs / 1000000) * 1e6),
            dutyPct: (lengthUs / 1000000) * 100,
            widthUs: lengthUs,
            lengthUs,
            polarity,
            gpio: 0,
            sync: 0
          }
        };
      }
      return null;
    }

    if (key === "06:08") {
      if (p.length < 4) return null;
      return {
        protocol: "ASBIN",
        type: "CFG-NMEA",
        cls: frame.cls,
        id: frame.id,
        data: {
          filter: p[0],
          nmeaVersion: p[1],
          numSV: p[2],
          flags: p[3],
          raw: new Uint8Array(p)
        }
      };
    }

    if (key === "06:0A") {
      if (p.length < 4) return null;
      return {
        protocol: "ASBIN",
        type: "CFG-DOP",
        cls: frame.cls,
        id: frame.id,
        data: {
          pDop: dv.getUint16(0, true) * 0.01,
          tDop: dv.getUint16(2, true) * 0.01
        }
      };
    }

    if (key === "06:0B") {
      if (p.length < 8) return null;
      const radToDeg = 180 / Math.PI;
      const trkRad = dv.getFloat32(0, true);
      const naviRad = dv.getFloat32(4, true);
      return {
        protocol: "ASBIN",
        type: "CFG-ELEV",
        cls: frame.cls,
        id: frame.id,
        data: {
          trkRad,
          naviRad,
          trkDeg: Number.isFinite(trkRad) ? trkRad * radToDeg : 0,
          naviDeg: Number.isFinite(naviRad) ? naviRad * radToDeg : 0
        }
      };
    }

    if (key === "06:0C") {
      if (p.length < 4) return null;
      const enableMask = dv.getUint32(0, true);
      return {
        protocol: "ASBIN",
        type: "CFG-NAVSAT",
        cls: frame.cls,
        id: frame.id,
        data: {
          enableMask,
          gps: (enableMask & NAVSAT_CONSTELLATIONS.GPS) !== 0,
          bds: (enableMask & NAVSAT_CONSTELLATIONS.BDS) !== 0,
          glonass: (enableMask & NAVSAT_CONSTELLATIONS.GLONASS) !== 0,
          galileo: (enableMask & NAVSAT_CONSTELLATIONS.GALILEO) !== 0,
          qzss: (enableMask & NAVSAT_CONSTELLATIONS.QZSS) !== 0,
          sbas: (enableMask & NAVSAT_CONSTELLATIONS.SBAS) !== 0,
          irnss: (enableMask & NAVSAT_CONSTELLATIONS.IRNSS) !== 0
        }
      };
    }

    if (key === "06:0D") {
      if (p.length >= 16) {
        return {
          protocol: "ASBIN",
          type: "CFG-HEIGHT",
          cls: frame.cls,
          id: frame.id,
          data: {
            variant: "full16",
            minHeight: dv.getFloat32(0, true),
            maxHeight: dv.getFloat32(4, true),
            fixedHeight: dv.getFloat32(8, true),
            mode: p[12],
            raw16: new Uint8Array(p.subarray(0, 16))
          }
        };
      }
      if (p.length >= 8) {
        return {
          protocol: "ASBIN",
          type: "CFG-HEIGHT",
          cls: frame.cls,
          id: frame.id,
          data: {
            variant: "limits8",
            maxHeight: dv.getInt32(0, true),
            minHeight: dv.getInt32(4, true),
            fixedHeight: null,
            mode: null,
            raw8: new Uint8Array(p.subarray(0, 8))
          }
        };
      }
      return null;
    }

    if (key === "06:0E") {
      if (p.length === 0) {
        return {
          protocol: "ASBIN",
          type: "CFG-SBAS",
          cls: frame.cls,
          id: frame.id,
          data: {
            empty: true,
            mode: 0,
            usage: 0,
            maxSbas: 0,
            scanMode2: 0,
            scanMode1: 0,
            raw: new Uint8Array(0)
          }
        };
      }
      return {
        protocol: "ASBIN",
        type: "CFG-SBAS",
        cls: frame.cls,
        id: frame.id,
        data: {
          empty: false,
          mode: p[0],
          usage: p.length >= 2 ? p[1] : 0,
          maxSbas: p.length >= 3 ? p[2] : 0,
          scanMode2: p.length >= 4 ? p[3] : 0,
          scanMode1: p.length >= 8 ? dv.getUint32(4, true) : 0,
          raw: new Uint8Array(p)
        }
      };
    }

    if (key === "06:0F") {
      if (p.length < 2) return null;
      const thresholdCmS = dv.getUint16(0, true);
      return {
        protocol: "ASBIN",
        type: "CFG-SPDHOLD",
        cls: frame.cls,
        id: frame.id,
        data: {
          thresholdCmS,
          thresholdMS: thresholdCmS * 0.01
        }
      };
    }

    if (key === "06:12") {
      if (p.length < 8) return null;
      return {
        protocol: "ASBIN",
        type: "CFG-SURVEY",
        cls: frame.cls,
        id: frame.id,
        data: {
          minDurS: dv.getUint32(0, true),
          accLimitMm: dv.getUint32(4, true)
        }
      };
    }

    if (key === "06:13") {
      if (p.length >= 24) {
        return {
          protocol: "ASBIN",
          type: "CFG-FIXEDLLA",
          cls: frame.cls,
          id: frame.id,
          data: {
            format: "float64",
            latDeg: dv.getFloat64(0, true),
            lonDeg: dv.getFloat64(8, true),
            altM: dv.getFloat64(16, true)
          }
        };
      }
      if (p.length >= 12) {
        return {
          protocol: "ASBIN",
          type: "CFG-FIXEDLLA",
          cls: frame.cls,
          id: frame.id,
          data: {
            format: "int32",
            latDeg: dv.getInt32(0, true) * 1e-7,
            lonDeg: dv.getInt32(4, true) * 1e-7,
            altM: dv.getInt32(8, true) * 0.001
          }
        };
      }
      return null;
    }

    if (key === "06:14") {
      if (p.length < 12) return null;
      return {
        protocol: "ASBIN",
        type: "CFG-FIXEDECEF",
        cls: frame.cls,
        id: frame.id,
        data: {
          xM: dv.getInt32(0, true) * 0.01,
          yM: dv.getInt32(4, true) * 0.01,
          zM: dv.getInt32(8, true) * 0.01
        }
      };
    }

    if (key === "06:43") {
      if (p.length < 1) return null;
      const version = p[0];
      const match = NMEAVER_VERSIONS.find((v) => v.value === version);
      return {
        protocol: "ASBIN",
        type: "CFG-NMEAVER",
        cls: frame.cls,
        id: frame.id,
        data: {
          version,
          label: match ? match.label : `0x${S.hexByte(version)}`
        }
      };
    }

    if (key === "01:01") {
      if (p.length < 20) return null;
      return {
        protocol: "ASBIN",
        type: "NAV-POSECEF",
        cls: frame.cls,
        id: frame.id,
        data: {
          iTOW: dv.getUint32(0, true),
          ecefX: dv.getInt32(4, true) * 0.01,
          ecefY: dv.getInt32(8, true) * 0.01,
          ecefZ: dv.getInt32(12, true) * 0.01,
          pAcc: dv.getUint32(16, true) * 0.01
        }
      };
    }

    if (key === "01:02") {
      if (p.length < 28) return null;
      const height = dv.getInt32(12, true) * 0.001;
      const hMSL = dv.getInt32(16, true) * 0.001;
      return {
        protocol: "ASBIN",
        type: "NAV-POSLLH",
        cls: frame.cls,
        id: frame.id,
        data: {
          iTOW: dv.getUint32(0, true),
          lon: dv.getInt32(4, true) * 1e-7,
          lat: dv.getInt32(8, true) * 1e-7,
          height,
          alt: hMSL,
          sepGeoid: height - hMSL,
          hAcc: dv.getUint32(20, true) * 0.001,
          vAcc: dv.getUint32(24, true) * 0.001
        }
      };
    }

    if (key === "01:04") {
      if (p.length < 18) return null;
      return {
        protocol: "ASBIN",
        type: "NAV-DOP",
        cls: frame.cls,
        id: frame.id,
        data: {
          iTOW: dv.getUint32(0, true),
          gDop: dv.getUint16(4, true) * 0.01,
          pDop: dv.getUint16(6, true) * 0.01,
          tDop: dv.getUint16(8, true) * 0.01,
          vDop: dv.getUint16(10, true) * 0.01,
          hDop: dv.getUint16(12, true) * 0.01,
          nDop: dv.getUint16(14, true) * 0.01,
          eDop: dv.getUint16(16, true) * 0.01
        }
      };
    }

    if (key === "01:05") {
      if (p.length < 16) return null;
      const navSysNames = ["GPS", "BDS", "GLONASS", "Galileo"];
      const flags = p[1];
      return {
        protocol: "ASBIN",
        type: "NAV-TIME",
        cls: frame.cls,
        id: frame.id,
        data: {
          navSys: p[0],
          navSysName: navSysNames[p[0]] || `SYS-${p[0]}`,
          flags,
          weekValid: (flags & 0x01) !== 0,
          secValid: (flags & 0x02) !== 0,
          leapValid: (flags & 0x04) !== 0,
          fracTowNs: dv.getInt16(2, true),
          refTowMs: dv.getUint32(4, true),
          week: dv.getUint16(8, true),
          leapSec: dv.getInt16(10, true),
          timeErrNs: dv.getUint32(12, true)
        }
      };
    }

    if (key === "01:11") {
      if (p.length < 20) return null;
      return {
        protocol: "ASBIN",
        type: "NAV-VELECEF",
        cls: frame.cls,
        id: frame.id,
        data: {
          iTOW: dv.getUint32(0, true),
          ecefVX: dv.getInt32(4, true) * 0.01,
          ecefVY: dv.getInt32(8, true) * 0.01,
          ecefVZ: dv.getInt32(12, true) * 0.01,
          sAcc: dv.getUint32(16, true) * 0.01
        }
      };
    }

    if (key === "01:12") {
      if (p.length < 36) return null;
      const velD = dv.getInt32(12, true) * 0.01;
      return {
        protocol: "ASBIN",
        type: "NAV-VELNED",
        cls: frame.cls,
        id: frame.id,
        data: {
          iTOW: dv.getUint32(0, true),
          velN: dv.getInt32(4, true) * 0.01,
          velE: dv.getInt32(8, true) * 0.01,
          velD,
          velU: -velD,
          speed3D: dv.getUint32(16, true) * 0.01,
          speed2D: dv.getUint32(20, true) * 0.01,
          heading: dv.getInt32(24, true) * 1e-5,
          sAcc: dv.getUint32(28, true) * 0.01,
          cAcc: dv.getUint32(32, true) * 1e-5
        }
      };
    }

    if (key === "01:21") {
      if (p.length < 20) return null;
      const nano = dv.getInt32(8, true);
      return {
        protocol: "ASBIN",
        type: "NAV-TIMEUTC",
        cls: frame.cls,
        id: frame.id,
        data: {
          iTOW: dv.getUint32(0, true),
          tAccNs: dv.getUint32(4, true),
          nano,
          ms: Math.max(0, Math.min(999, Math.round(nano / 1e6))),
          msErr: nano / 1e6,
          year: dv.getUint16(12, true),
          month: p[14],
          day: p[15],
          hour: p[16],
          min: p[17],
          sec: p[18],
          valid: p[19]
        }
      };
    }

    if (key === "01:22") {
      if (p.length < 20) return null;
      const clkBNs = dv.getInt32(4, true);
      const clkDNsPerS = dv.getInt32(8, true);
      const tAccNs = dv.getUint32(12, true);
      const fAccPsPerS = dv.getUint32(16, true);
      return {
        protocol: "ASBIN",
        type: "NAV-CLOCK",
        cls: frame.cls,
        id: frame.id,
        data: {
          iTOW: dv.getUint32(0, true),
          clkBNs,
          clkB: clkBNs * 1e-9,
          clkDNsPerS,
          clkD: clkDNsPerS * 1e-9,
          driftPpm: clkDNsPerS * 0.001,
          driftPpb: clkDNsPerS,
          tAccNs,
          fAccPsPerS,
          fAccPpb: fAccPsPerS * 0.001
        }
      };
    }

    if (key === "01:30") {
      if (p.length < 8) return null;
      const iTOW = dv.getUint32(0, true);
      const numCh = p[4];
      const globalFlags = p[5];
      const bodyLen = p.length - 8;

      let stride = 24;
      if (numCh > 0 && bodyLen > 0) {
        if (bodyLen === numCh * 24) stride = 24;
        else if (bodyLen === numCh * 23) stride = 23;
        else if (bodyLen === numCh * 12) stride = 12;
        else if (bodyLen === numCh * 16) stride = 16;
        else if (bodyLen % 24 !== 0 && bodyLen % 12 === 0 && Math.floor(bodyLen / 12) >= numCh) stride = 12;
        else if (bodyLen % 24 !== 0 && bodyLen % 23 === 0 && Math.floor(bodyLen / 23) >= numCh) stride = 23;
      } else if (bodyLen > 0 && bodyLen % 24 !== 0) {
        if (bodyLen % 12 === 0) stride = 12;
        else if (bodyLen % 23 === 0) stride = 23;
      }

      const maxCount = Math.floor(bodyLen / stride);
      const count = Math.min(numCh > 0 ? numCh : maxCount, maxCount);

      let svidMode = "u2";
      let layout = `${stride}B-u2`;
      if (stride === 23) {
        svidMode = "u1_compact23";
        layout = "23B-u1";
      } else if (count > 0) {
        let scoreU2 = 0;
        let scoreChnU1 = 0;
        let scoreU1Res = 0;
        for (let i = 0; i < count; i += 1) {
          const off = 8 + i * stride;
          const b0 = p[off];
          const b1 = p[off + 1];
          const u2 = dv.getUint16(off, true);
          const mU2 = mapSvidToSystem(u2);
          const mB1 = mapSvidToSystem(b1);
          const mB0 = mapSvidToSystem(b0);

          if (mU2.system) scoreU2 += 3;
          else scoreU2 -= 4;

          if (mB1.system) {
            scoreChnU1 += 3;
            if ((b0 < Math.max(count + 8, 64) || b0 === 255) && b1 > 1) {
              scoreChnU1 += 1;
            }
          } else {
            scoreChnU1 -= 4;
          }

          if (mB0.system) scoreU1Res += 2;
          else scoreU1Res -= 4;
        }
        if (stride === 12) {
          if (scoreU2 > scoreChnU1 + 2) {
            svidMode = "u2";
            layout = "12B-u2";
          } else {
            svidMode = "chn_u1";
            layout = "12B-chn";
          }
        } else if (scoreChnU1 > scoreU2) {
          svidMode = "chn_u1";
          layout = `${stride}B-chn`;
        } else if (scoreU1Res > scoreU2 && scoreU1Res >= scoreChnU1) {
          svidMode = "u1_res";
          layout = `${stride}B-u1`;
        } else {
          svidMode = "u2";
          layout = `${stride}B-u2`;
        }
      }

      const rawEntries = [];
      for (let i = 0; i < count; i += 1) {
        const off = 8 + i * stride;
        let chn = i + 1;
        let svidRaw = 0;
        let flags = 0;
        let quality = 0;
        let cno = 0;
        let elev = 0;
        let azimRaw = 0;
        let prResCm = 0;

        if (svidMode === "u1_compact23") {
          svidRaw = p[off];
          flags = p[off + 1];
          quality = p[off + 2];
          cno = p[off + 3];
          elev = (p[off + 4] << 24) >> 24;
          azimRaw = dv.getInt16(off + 5, true);
          prResCm = dv.getInt32(off + 7, true);
        } else {
          if (svidMode === "chn_u1") {
            chn = p[off];
            svidRaw = p[off + 1];
          } else if (svidMode === "u1_res") {
            svidRaw = p[off];
          } else {
            svidRaw = dv.getUint16(off, true);
          }
          flags = p[off + 2];
          quality = p[off + 3];
          cno = p[off + 4];
          elev = (p[off + 5] << 24) >> 24;
          azimRaw = dv.getInt16(off + 6, true);
          prResCm = dv.getInt32(off + 8, true);
        }
        rawEntries.push({ chn, svidRaw, flags, quality, cno, elev, azimRaw, prResCm });
      }

      // Allystar ASBIN uses 0x08=Used, 0x01=Unhealthy; UBX 12B uses 0x01=svUsed, 0x08=orbitEph.
      let ubxBit0Evidence = 0;
      let asbinBit3HealthyCount = 0;
      for (const e of rawEntries) {
        if ((e.flags & 0x08) !== 0 && (e.flags & 0x01) === 0) asbinBit3HealthyCount += 1;
        if ((e.flags & 0x01) !== 0 && e.cno > 0) ubxBit0Evidence += 1;
      }
      const useBit0ForUsed = svidMode === "chn_u1" && stride === 12
        ? ubxBit0Evidence > 0
        : (asbinBit3HealthyCount === 0 && ubxBit0Evidence >= 3);

      const satellites = rawEntries.map((e) => {
        const mapped = mapSvidToSystem(e.svidRaw);
        const validPos = e.elev >= 0 && e.elev <= 90 && e.azimRaw >= 0 && e.azimRaw <= 360;
        const used = useBit0ForUsed ? (e.flags & 0x01) !== 0 : (e.flags & 0x08) !== 0;
        return {
          chn: e.chn,
          svid: mapped.prn,
          svidRaw: e.svidRaw,
          system: mapped.system || "OTHER",
          flags: e.flags,
          unhealthy: useBit0ForUsed ? (e.flags & 0x10) !== 0 : (e.flags & 0x01) !== 0,
          quality: e.quality,
          cno: e.cno,
          used,
          elev: validPos ? e.elev : null,
          azim: validPos ? e.azimRaw : null,
          prRes: Math.abs(e.prResCm) < 1e7 ? e.prResCm * 0.01 : null,
          source: "ASBIN"
        };
      });

      return {
        protocol: "ASBIN",
        type: "NAV-SVINFO",
        cls: frame.cls,
        id: frame.id,
        data: {
          iTOW,
          numCh,
          globalFlags,
          stride,
          layout,
          satellites
        }
      };
    }

    if (key === "01:31") {
      const svin = decodeNavSvin(p);
      if (!svin) return null;
      return {
        protocol: "ASBIN",
        type: "NAV-SVIN",
        cls: frame.cls,
        id: frame.id,
        data: svin
      };
    }

    if (key === "01:C0") {
      const auto = decodeNavAuto(p);
      if (!auto) return null;
      return {
        protocol: "ASBIN",
        type: "NAV-AUTO",
        cls: frame.cls,
        id: frame.id,
        data: auto
      };
    }

    if (key === "0D:01") {
      const tp = decodeTimTp(p);
      if (!tp) return null;
      return {
        protocol: "ASBIN",
        type: "TIM-TP",
        cls: frame.cls,
        id: frame.id,
        data: tp
      };
    }

    if (key === "0D:03") {
      const tm2 = decodeTimTm2(p);
      if (!tm2) return null;
      return {
        protocol: "ASBIN",
        type: "TIM-TM2",
        cls: frame.cls,
        id: frame.id,
        data: tm2
      };
    }

    return {
      protocol: "ASBIN",
      type: MESSAGE_NAMES[key] || `ASBIN-${key}`,
      cls: frame.cls,
      id: frame.id,
      data: { rawLength: p.length }
    };
  }

  global.AllystarProtocol = {
    CLASS_NAV,
    CLASS_RXM,
    CLASS_ACK,
    CLASS_CFG,
    CLASS_MON,
    CLASS_TIM,
    CLASS_NMEA,
    NAVSAT_MASK,
    NAVSAT_CONSTELLATIONS,
    SIMPLERST_MODE,
    CFG_CFG_ACTION,
    CFG_CFG_DEFAULT_MASK,
    NMEA_VERSIONS,
    NMEAVER_VERSIONS,
    nmeaverToCfgNmeaByte,
    cfgNmeaByteToNmeaver,
    ALLYSTAR_NAV_MESSAGES,
    ALLYSTAR_NMEA_MESSAGES,
    MESSAGE_NAMES,
    mapSvidToSystem,
    encodeMonVerPoll,
    encodeCfgPrtPoll,
    encodeCfgPrtSet,
    encodeCfgMsgPoll,
    encodeCfgMsgSet,
    encodeCfgInfPoll,
    encodeCfgInfSet,
    encodeCfgRst,
    encodeCfgRatePoll,
    encodeCfgRateSet,
    encodeCfgPpsPoll,
    encodeCfgPpsSet,
    encodeCfgNmeaPoll,
    encodeCfgNmeaSet,
    encodeCfgCfg,
    encodeCfgDopPoll,
    encodeCfgDopSet,
    encodeCfgElevPoll,
    encodeCfgElevSet,
    encodeCfgNavsatPoll,
    encodeCfgNavsatSet,
    encodeCfgHeightPoll,
    encodeCfgHeightSet,
    encodeCfgSbasPoll,
    encodeCfgSbasSet,
    encodeCfgSpdholdPoll,
    encodeCfgSpdholdSet,
    encodeCfgSurveyPoll,
    encodeCfgSurveySet,
    encodeCfgFixedLlaPoll,
    encodeCfgFixedLlaSet,
    encodeCfgFixedEcefPoll,
    encodeCfgFixedEcefSet,
    encodeCfgSimpleRst,
    encodeCfgNmeaverPoll,
    encodeCfgNmeaverSet,
    decodeBinaryFrame
  };
})(window);
