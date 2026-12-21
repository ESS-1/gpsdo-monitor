(function (global) {
  "use strict";

  const S = global.GpsdoStream;

  const CLASS_NAV = 0x01;
  const CLASS_RXM = 0x02;
  const CLASS_INF = 0x04;
  const CLASS_ACK = 0x05;
  const CLASS_CFG = 0x06;
  const CLASS_MON = 0x0a;
  const CLASS_TIM = 0x0d;

  const UBX_GNSS_NAMES = {
    0: "GPS",
    1: "SBAS",
    2: "GALILEO",
    3: "BDS",
    4: "OTHER",
    5: "QZSS",
    6: "GLONASS"
  };

  const UBX_GNSS_LABELS = [
    { id: 0, name: "GPS", valKey: "CFG-SIGNAL-GPS_ENA", defaultRes: 8, defaultMax: 16, defaultSig: 0x01 },
    { id: 1, name: "SBAS", valKey: "CFG-SIGNAL-SBAS_ENA", defaultRes: 1, defaultMax: 3, defaultSig: 0x01 },
    { id: 2, name: "Galileo", valKey: "CFG-SIGNAL-GAL_ENA", defaultRes: 4, defaultMax: 8, defaultSig: 0x01 },
    { id: 3, name: "BeiDou", valKey: "CFG-SIGNAL-BDS_ENA", defaultRes: 8, defaultMax: 16, defaultSig: 0x01 },
    { id: 5, name: "QZSS", valKey: "CFG-SIGNAL-QZSS_ENA", defaultRes: 0, defaultMax: 3, defaultSig: 0x01 },
    { id: 6, name: "GLONASS", valKey: "CFG-SIGNAL-GLO_ENA", defaultRes: 8, defaultMax: 14, defaultSig: 0x01 }
  ];

  const DYN_MODELS = [
    { value: 0, label: "0 · Portable" },
    { value: 2, label: "2 · Stationary (GPSDO)" },
    { value: 3, label: "3 · Pedestrian" },
    { value: 4, label: "4 · Automotive" },
    { value: 5, label: "5 · Sea" },
    { value: 6, label: "6 · Airborne <1g" },
    { value: 7, label: "7 · Airborne <2g" },
    { value: 8, label: "8 · Airborne <4g" },
    { value: 9, label: "9 · Wrist" },
    { value: 10, label: "10 · Bike" }
  ];

  const FIX_MODES = [
    { value: 1, label: "1 · 2D only" },
    { value: 2, label: "2 · 3D only" },
    { value: 3, label: "3 · Auto 2D/3D" }
  ];

  const NMEA_VERSIONS = [
    { value: 0x21, label: "NMEA 2.1 (0x21)", valEnum: 21 },
    { value: 0x23, label: "NMEA 2.3 (0x23)", valEnum: 23 },
    { value: 0x40, label: "NMEA 4.00 (0x40)", valEnum: 40 },
    { value: 0x41, label: "NMEA 4.10 (0x41)", valEnum: 41 },
    { value: 0x4b, label: "NMEA 4.11 (0x4B)", valEnum: 42 }
  ];

  const UBX_NAV_MESSAGES = [
    { key: "01:07", cls: 0x01, id: 0x07, name: "NAV-PVT", desc: "Position, velocity, time & fix", valKey: "CFG-MSGOUT-UBX_NAV_PVT_UART1", defaultRate: 1 },
    { key: "01:06", cls: 0x01, id: 0x06, name: "NAV-SOL", desc: "Legacy nav solution (M6/M7)", valKey: null, defaultRate: 0 },
    { key: "01:03", cls: 0x01, id: 0x03, name: "NAV-STATUS", desc: "Fix type, TTFF & uptime", valKey: "CFG-MSGOUT-UBX_NAV_STATUS_UART1", defaultRate: 0 },
    { key: "01:12", cls: 0x01, id: 0x12, name: "NAV-VELNED", desc: "NED velocity & heading", valKey: "CFG-MSGOUT-UBX_NAV_VELNED_UART1", defaultRate: 0 },
    { key: "01:35", cls: 0x01, id: 0x35, name: "NAV-SAT", desc: "SV info, C/N0, sky plot & flags", valKey: "CFG-MSGOUT-UBX_NAV_SAT_UART1", defaultRate: 1 },
    { key: "01:30", cls: 0x01, id: 0x30, name: "NAV-SVINFO", desc: "Legacy SV info (M6–M8)", valKey: null, defaultRate: 0 },
    { key: "01:04", cls: 0x01, id: 0x04, name: "NAV-DOP", desc: "GDOP/PDOP/HDOP/VDOP/TDOP", valKey: "CFG-MSGOUT-UBX_NAV_DOP_UART1", defaultRate: 1 },
    { key: "01:22", cls: 0x01, id: 0x22, name: "NAV-CLOCK", desc: "Clock bias, drift & tAcc/fAcc", valKey: "CFG-MSGOUT-UBX_NAV_CLOCK_UART1", defaultRate: 1 },
    { key: "01:21", cls: 0x01, id: 0x21, name: "NAV-TIMEUTC", desc: "UTC date/time & leap validity", valKey: "CFG-MSGOUT-UBX_NAV_TIMEUTC_UART1", defaultRate: 0 },
    { key: "01:20", cls: 0x01, id: 0x20, name: "NAV-TIMEGPS", desc: "GPS week, TOW & leap seconds", valKey: null, defaultRate: 0 },
    { key: "01:26", cls: 0x01, id: 0x26, name: "NAV-TIMELS", desc: "Leap second count & event", valKey: "CFG-MSGOUT-UBX_NAV_TIMELS_UART1", defaultRate: 0 },
    { key: "01:32", cls: 0x01, id: 0x32, name: "NAV-SBAS", desc: "SBAS corrections & integrity", valKey: null, defaultRate: 0 },
    { key: "01:3B", cls: 0x01, id: 0x3b, name: "NAV-SVIN", desc: "Survey-In progress (M8P/F9)", valKey: "CFG-MSGOUT-UBX_NAV_SVIN_UART1", defaultRate: 1 },
    { key: "0D:04", cls: 0x0d, id: 0x04, name: "TIM-SVIN", desc: "Survey-In progress (LEA-M8T)", valKey: "CFG-MSGOUT-UBX_TIM_SVIN_UART1", defaultRate: 1 },
    { key: "0D:01", cls: 0x0d, id: 0x01, name: "TIM-TP", desc: "1PPS time & quantization error", valKey: "CFG-MSGOUT-UBX_TIM_TP_UART1", defaultRate: 1 },
    { key: "0D:03", cls: 0x0d, id: 0x03, name: "TIM-TM2", desc: "EXTINT time mark timestamps", valKey: "CFG-MSGOUT-UBX_TIM_TM2_UART1", defaultRate: 0 },
    { key: "0D:12", cls: 0x0d, id: 0x12, name: "TIM-TOS", desc: "Time pulse offset & sync (M8T)", valKey: null, defaultRate: 0 },
    { key: "0D:06", cls: 0x0d, id: 0x06, name: "TIM-VRFY", desc: "Sourced time verification", valKey: null, defaultRate: 0 },
    { key: "0D:16", cls: 0x0d, id: 0x16, name: "TIM-FCHG", desc: "Oscillator freq change (M8T)", valKey: null, defaultRate: 0 },
    { key: "0A:09", cls: 0x0a, id: 0x09, name: "MON-HW", desc: "Antenna, noise & jam (M6–M8)", valKey: null, defaultRate: 1 },
    { key: "0A:0B", cls: 0x0a, id: 0x0b, name: "MON-HW2", desc: "I/Q balance & RF cfg (M6–M8)", valKey: null, defaultRate: 0 },
    { key: "0A:02", cls: 0x0a, id: 0x02, name: "MON-IO", desc: "Port byte counters & errors", valKey: null, defaultRate: 0 },
    { key: "0A:06", cls: 0x0a, id: 0x06, name: "MON-MSGPP", desc: "Parsed msg & skipped counters", valKey: null, defaultRate: 0 },
    { key: "0A:08", cls: 0x0a, id: 0x08, name: "MON-TXBUF", desc: "TX buffer usage & errors", valKey: null, defaultRate: 0 },
    { key: "0A:07", cls: 0x0a, id: 0x07, name: "MON-RXBUF", desc: "RX buffer usage & peaks", valKey: null, defaultRate: 0 },
    { key: "0A:38", cls: 0x0a, id: 0x38, name: "MON-RF", desc: "RF blocks, antenna & jam (M9+)", valKey: "CFG-MSGOUT-UBX_MON_RF_UART1", defaultRate: 1 }
  ];

  const UBX_NMEA_MESSAGES = [
    { key: "F0:00", cls: 0xf0, id: 0x00, name: "GGA", desc: "Fix quality, SVs, altitude", valKey: "CFG-MSGOUT-NMEA_ID_GGA_UART1" },
    { key: "F0:01", cls: 0xf0, id: 0x01, name: "GLL", desc: "Geographic lat/lon", valKey: "CFG-MSGOUT-NMEA_ID_GLL_UART1" },
    { key: "F0:02", cls: 0xf0, id: 0x02, name: "GSA", desc: "Active SVs & DOP", valKey: "CFG-MSGOUT-NMEA_ID_GSA_UART1" },
    { key: "F0:03", cls: 0xf0, id: 0x03, name: "GSV", desc: "Satellites in view", valKey: "CFG-MSGOUT-NMEA_ID_GSV_UART1" },
    { key: "F0:04", cls: 0xf0, id: 0x04, name: "RMC", desc: "UTC, speed & course", valKey: "CFG-MSGOUT-NMEA_ID_RMC_UART1" },
    { key: "F0:05", cls: 0xf0, id: 0x05, name: "VTG", desc: "Course & ground speed", valKey: "CFG-MSGOUT-NMEA_ID_VTG_UART1" },
    { key: "F0:08", cls: 0xf0, id: 0x08, name: "ZDA", desc: "UTC date & time", valKey: "CFG-MSGOUT-NMEA_ID_ZDA_UART1" }
  ];

  const MESSAGE_NAMES = {
    "01:01": "NAV-POSECEF",
    "01:02": "NAV-POSLLH",
    "01:03": "NAV-STATUS",
    "01:04": "NAV-DOP",
    "01:06": "NAV-SOL",
    "01:07": "NAV-PVT",
    "01:11": "NAV-VELECEF",
    "01:12": "NAV-VELNED",
    "01:20": "NAV-TIMEGPS",
    "01:21": "NAV-TIMEUTC",
    "01:22": "NAV-CLOCK",
    "01:26": "NAV-TIMELS",
    "01:30": "NAV-SVINFO",
    "01:32": "NAV-SBAS",
    "01:35": "NAV-SAT",
    "01:3B": "NAV-SVIN",
    "02:13": "RXM-SFRBX",
    "02:15": "RXM-RAWX",
    "04:00": "INF-ERROR",
    "04:01": "INF-WARNING",
    "04:02": "INF-NOTICE",
    "04:03": "INF-TEST",
    "04:04": "INF-DEBUG",
    "05:00": "ACK-NAK",
    "05:01": "ACK-ACK",
    "06:00": "CFG-PRT",
    "06:01": "CFG-MSG",
    "06:02": "CFG-INF",
    "06:04": "CFG-RST",
    "06:08": "CFG-RATE",
    "06:09": "CFG-CFG",
    "06:13": "CFG-ANT",
    "06:16": "CFG-SBAS",
    "06:17": "CFG-NMEA",
    "06:23": "CFG-NAVX5",
    "06:24": "CFG-NAV5",
    "06:31": "CFG-TP5",
    "06:39": "CFG-ITFM",
    "06:3D": "CFG-TMODE2",
    "06:3E": "CFG-GNSS",
    "06:71": "CFG-TMODE3",
    "06:8A": "CFG-VALSET",
    "06:8B": "CFG-VALGET",
    "06:8C": "CFG-VALDEL",
    "0A:02": "MON-IO",
    "0A:04": "MON-VER",
    "0A:06": "MON-MSGPP",
    "0A:07": "MON-RXBUF",
    "0A:08": "MON-TXBUF",
    "0A:09": "MON-HW",
    "0A:0B": "MON-HW2",
    "0A:38": "MON-RF",
    "0D:01": "TIM-TP",
    "0D:03": "TIM-TM2",
    "0D:04": "TIM-SVIN",
    "0D:06": "TIM-VRFY",
    "0D:12": "TIM-TOS",
    "0D:16": "TIM-FCHG",
    "F0:00": "NMEA-GGA",
    "F0:01": "NMEA-GLL",
    "F0:02": "NMEA-GSA",
    "F0:03": "NMEA-GSV",
    "F0:04": "NMEA-RMC",
    "F0:05": "NMEA-VTG",
    "F0:08": "NMEA-ZDA"
  };

  // Gen 9 / Gen 10 CFG-VALGET / CFG-VALSET verified 32-bit Key IDs
  const VAL_KEYS = {
    "CFG-UART1-BAUDRATE": { id: 0x40520001, type: "U4" },
    "CFG-UART1-STOPBITS": { id: 0x20520002, type: "E1" },
    "CFG-UART1-DATABITS": { id: 0x20520003, type: "E1" },
    "CFG-UART1-PARITY": { id: 0x20520004, type: "E1" },
    "CFG-UART1INPROT-UBX": { id: 0x10730001, type: "L" },
    "CFG-UART1INPROT-NMEA": { id: 0x10730002, type: "L" },
    "CFG-UART1INPROT-RTCM3X": { id: 0x10730004, type: "L" },
    "CFG-UART1OUTPROT-UBX": { id: 0x10740001, type: "L" },
    "CFG-UART1OUTPROT-NMEA": { id: 0x10740002, type: "L" },
    "CFG-UART1OUTPROT-RTCM3X": { id: 0x10740004, type: "L" },

    "CFG-UART2-BAUDRATE": { id: 0x40530001, type: "U4" },
    "CFG-UART2-STOPBITS": { id: 0x20530002, type: "E1" },
    "CFG-UART2-DATABITS": { id: 0x20530003, type: "E1" },
    "CFG-UART2-PARITY": { id: 0x20530004, type: "E1" },
    "CFG-UART2INPROT-UBX": { id: 0x10750001, type: "L" },
    "CFG-UART2INPROT-NMEA": { id: 0x10750002, type: "L" },
    "CFG-UART2INPROT-RTCM3X": { id: 0x10750004, type: "L" },
    "CFG-UART2OUTPROT-UBX": { id: 0x10760001, type: "L" },
    "CFG-UART2OUTPROT-NMEA": { id: 0x10760002, type: "L" },
    "CFG-UART2OUTPROT-RTCM3X": { id: 0x10760004, type: "L" },

    "CFG-USBINPROT-UBX": { id: 0x10770001, type: "L" },
    "CFG-USBINPROT-NMEA": { id: 0x10770002, type: "L" },
    "CFG-USBINPROT-RTCM3X": { id: 0x10770004, type: "L" },
    "CFG-USBOUTPROT-UBX": { id: 0x10780001, type: "L" },
    "CFG-USBOUTPROT-NMEA": { id: 0x10780002, type: "L" },
    "CFG-USBOUTPROT-RTCM3X": { id: 0x10780004, type: "L" },

    "CFG-RATE-MEAS": { id: 0x30210001, type: "U2" },
    "CFG-RATE-NAV": { id: 0x30210002, type: "U2" },
    "CFG-RATE-TIMEREF": { id: 0x20210003, type: "E1" },

    "CFG-SIGNAL-GPS_ENA": { id: 0x1031001f, type: "L" },
    "CFG-SIGNAL-SBAS_ENA": { id: 0x10310020, type: "L" },
    "CFG-SIGNAL-GAL_ENA": { id: 0x10310021, type: "L" },
    "CFG-SIGNAL-BDS_ENA": { id: 0x10310022, type: "L" },
    "CFG-SIGNAL-QZSS_ENA": { id: 0x10310024, type: "L" },
    "CFG-SIGNAL-GLO_ENA": { id: 0x10310025, type: "L" },

    "CFG-TP-ANT_CABLEDELAY": { id: 0x30050001, type: "I2" },
    "CFG-TP-PERIOD_TP1": { id: 0x40050002, type: "U4" },
    "CFG-TP-PERIOD_LOCK_TP1": { id: 0x40050003, type: "U4" },
    "CFG-TP-LEN_TP1": { id: 0x40050004, type: "U4" },
    "CFG-TP-LEN_LOCK_TP1": { id: 0x40050005, type: "U4" },
    "CFG-TP-USER_DELAY_TP1": { id: 0x40050006, type: "I4" },
    "CFG-TP-TP1_ENA": { id: 0x10050007, type: "L" },
    "CFG-TP-SYNC_GNSS_TP1": { id: 0x10050008, type: "L" },
    "CFG-TP-USE_LOCKED_TP1": { id: 0x10050009, type: "L" },
    "CFG-TP-ALIGN_TO_TOW_TP1": { id: 0x1005000a, type: "L" },
    "CFG-TP-POL_TP1": { id: 0x1005000b, type: "L" },
    "CFG-TP-TIMEGRID_TP1": { id: 0x2005000c, type: "E1" },
    "CFG-TP-PULSE_DEF": { id: 0x20050023, type: "E1" },
    "CFG-TP-FREQ_TP1": { id: 0x40050024, type: "U4" },
    "CFG-TP-FREQ_LOCK_TP1": { id: 0x40050025, type: "U4" },
    "CFG-TP-DUTY_TP1": { id: 0x5005002a, type: "R8" },
    "CFG-TP-DUTY_LOCK_TP1": { id: 0x5005002b, type: "R8" },
    "CFG-TP-PULSE_LENGTH_DEF": { id: 0x20050030, type: "E1" },

    "CFG-TMODE-MODE": { id: 0x20030001, type: "E1" },
    "CFG-TMODE-POS_TYPE": { id: 0x20030002, type: "E1" },
    "CFG-TMODE-ECEF_X": { id: 0x40030003, type: "I4" },
    "CFG-TMODE-ECEF_Y": { id: 0x40030004, type: "I4" },
    "CFG-TMODE-ECEF_Z": { id: 0x40030005, type: "I4" },
    "CFG-TMODE-ECEF_X_HP": { id: 0x20030006, type: "I1" },
    "CFG-TMODE-ECEF_Y_HP": { id: 0x20030007, type: "I1" },
    "CFG-TMODE-ECEF_Z_HP": { id: 0x20030008, type: "I1" },
    "CFG-TMODE-LAT": { id: 0x40030009, type: "I4" },
    "CFG-TMODE-LON": { id: 0x4003000a, type: "I4" },
    "CFG-TMODE-HEIGHT": { id: 0x4003000b, type: "I4" },
    "CFG-TMODE-LAT_HP": { id: 0x2003000c, type: "I1" },
    "CFG-TMODE-LON_HP": { id: 0x2003000d, type: "I1" },
    "CFG-TMODE-HEIGHT_HP": { id: 0x2003000e, type: "I1" },
    "CFG-TMODE-FIXED_POS_ACC": { id: 0x4003000f, type: "U4" },
    "CFG-TMODE-SVIN_MIN_DUR": { id: 0x40030010, type: "U4" },
    "CFG-TMODE-SVIN_ACC_LIMIT": { id: 0x40030011, type: "U4" },

    "CFG-NAVSPG-DYNMODEL": { id: 0x20110021, type: "E1" },
    "CFG-NAVSPG-FIXMODE": { id: 0x20110011, type: "E1" },
    "CFG-NAVSPG-INFIL_MINCNO": { id: 0x201100a3, type: "U1" },
    "CFG-NAVSPG-INFIL_MINELEV": { id: 0x201100a4, type: "I1" },
    "CFG-NAVSPG-OUTFIL_PDOP": { id: 0x301100b1, type: "U2" },

    "CFG-MOT-GNSSSPEED_THRS": { id: 0x20250038, type: "U1" },

    "CFG-HW-ANT_CFG_VOLTCTRL": { id: 0x10a3002e, type: "L" },
    "CFG-HW-ANT_CFG_SHORTDET": { id: 0x10a3002f, type: "L" },
    "CFG-HW-ANT_CFG_SHORTDET_POL": { id: 0x10a30030, type: "L" },
    "CFG-HW-ANT_CFG_OPENDET": { id: 0x10a30031, type: "L" },
    "CFG-HW-ANT_CFG_OPENDET_POL": { id: 0x10a30032, type: "L" },
    "CFG-HW-ANT_CFG_PWRDOWN": { id: 0x10a30033, type: "L" },
    "CFG-HW-ANT_CFG_PWRDOWN_POL": { id: 0x10a30034, type: "L" },
    "CFG-HW-ANT_CFG_RECOVER": { id: 0x10a30035, type: "L" },

    "CFG-ITFM-BBTHRESHOLD": { id: 0x20410001, type: "U1" },
    "CFG-ITFM-CWTHRESHOLD": { id: 0x20410002, type: "U1" },
    "CFG-ITFM-ENABLE": { id: 0x1041000d, type: "L" },
    "CFG-ITFM-ANTSETTING": { id: 0x20410010, type: "E1" },
    "CFG-ITFM-ENABLE_AUX": { id: 0x10410013, type: "L" },

    "CFG-SBAS-USE_TESTMODE": { id: 0x10360002, type: "L" },
    "CFG-SBAS-USE_RANGING": { id: 0x10360003, type: "L" },
    "CFG-SBAS-USE_DIFFCORR": { id: 0x10360004, type: "L" },
    "CFG-SBAS-USE_INTEGRITY": { id: 0x10360005, type: "L" },

    "CFG-NMEA-PROTVER": { id: 0x20930001, type: "E1" },
    "CFG-NMEA-MAXSVS": { id: 0x20930002, type: "E1" },

    "CFG-MSGOUT-UBX_NAV_PVT_UART1": { id: 0x20910007, type: "U1" },
    "CFG-MSGOUT-UBX_NAV_SAT_UART1": { id: 0x20910016, type: "U1" },
    "CFG-MSGOUT-UBX_NAV_STATUS_UART1": { id: 0x2091001b, type: "U1" },
    "CFG-MSGOUT-UBX_NAV_DOP_UART1": { id: 0x20910039, type: "U1" },
    "CFG-MSGOUT-UBX_NAV_VELNED_UART1": { id: 0x20910043, type: "U1" },
    "CFG-MSGOUT-UBX_NAV_TIMEUTC_UART1": { id: 0x2091005c, type: "U1" },
    "CFG-MSGOUT-UBX_NAV_TIMELS_UART1": { id: 0x20910061, type: "U1" },
    "CFG-MSGOUT-UBX_NAV_CLOCK_UART1": { id: 0x20910066, type: "U1" },
    "CFG-MSGOUT-UBX_NAV_SVIN_UART1": { id: 0x20910089, type: "U1" },
    "CFG-MSGOUT-UBX_TIM_SVIN_UART1": { id: 0x20910098, type: "U1" },
    "CFG-MSGOUT-UBX_TIM_TP_UART1": { id: 0x2091017e, type: "U1" },
    "CFG-MSGOUT-UBX_TIM_TM2_UART1": { id: 0x20910179, type: "U1" },
    "CFG-MSGOUT-UBX_MON_RF_UART1": { id: 0x2091035a, type: "U1" },
    "CFG-MSGOUT-NMEA_ID_GGA_UART1": { id: 0x209100bb, type: "U1" },
    "CFG-MSGOUT-NMEA_ID_GLL_UART1": { id: 0x209100ca, type: "U1" },
    "CFG-MSGOUT-NMEA_ID_GSA_UART1": { id: 0x209100c0, type: "U1" },
    "CFG-MSGOUT-NMEA_ID_GSV_UART1": { id: 0x209100c5, type: "U1" },
    "CFG-MSGOUT-NMEA_ID_RMC_UART1": { id: 0x209100ac, type: "U1" },
    "CFG-MSGOUT-NMEA_ID_VTG_UART1": { id: 0x209100b1, type: "U1" },
    "CFG-MSGOUT-NMEA_ID_ZDA_UART1": { id: 0x209100d9, type: "U1" }
  };

  // Register UART2 (+1) and USB (+2) CFG-MSGOUT keys from UART1 base IDs
  for (const [name, meta] of Object.entries({ ...VAL_KEYS })) {
    if (name.startsWith("CFG-MSGOUT-") && name.endsWith("_UART1")) {
      const base = name.slice(0, -6);
      VAL_KEYS[`${base}_UART2`] = { id: (meta.id + 1) >>> 0, type: meta.type };
      VAL_KEYS[`${base}_USB`] = { id: (meta.id + 2) >>> 0, type: meta.type };
    }
  }

  function getValPortSuffix(portId) {
    const pid = Number(portId);
    if (pid === 2) return "UART2";
    if (pid === 3) return "USB";
    return "UART1";
  }

  function getMsgOutValKey(item, portId) {
    if (!item || !item.valKey) return null;
    const suffix = getValPortSuffix(portId);
    if (suffix === "UART1") return item.valKey;
    return item.valKey.endsWith("_UART1")
      ? `${item.valKey.slice(0, -6)}_${suffix}`
      : item.valKey;
  }

  const VAL_KEY_BY_ID = new Map();
  for (const [name, meta] of Object.entries(VAL_KEYS)) {
    VAL_KEY_BY_ID.set(meta.id >>> 0, { name, ...meta });
  }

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

  function getValKeyByteSize(keyId) {
    const sizeCode = (keyId >>> 28) & 0x0f;
    if (sizeCode === 1 || sizeCode === 2) return 1;
    if (sizeCode === 3) return 2;
    if (sizeCode === 4) return 4;
    if (sizeCode === 5) return 8;
    return 0;
  }

  function resolveValKey(keyOrName) {
    if (typeof keyOrName === "string") {
      if (VAL_KEYS[keyOrName]) {
        return { name: keyOrName, ...VAL_KEYS[keyOrName] };
      }
      const trimmed = keyOrName.trim();
      if (/^(?:0x)?[0-9a-fA-F]+$/i.test(trimmed)) {
        const parsed = Number.parseInt(trimmed, 16);
        if (Number.isFinite(parsed)) {
          const meta = VAL_KEY_BY_ID.get(parsed >>> 0);
          return meta || { name: `0x${(parsed >>> 0).toString(16).toUpperCase().padStart(8, "0")}`, id: parsed >>> 0, type: null };
        }
      }
      return null;
    }
    if (typeof keyOrName === "number" && Number.isFinite(keyOrName)) {
      const id = keyOrName >>> 0;
      const meta = VAL_KEY_BY_ID.get(id);
      return meta || { name: `0x${id.toString(16).toUpperCase().padStart(8, "0")}`, id, type: null };
    }
    return null;
  }

  function mapGnssIdToSystem(gnssId) {
    return UBX_GNSS_NAMES[Number(gnssId)] || "OTHER";
  }

  function mapSvidToSystem(svid) {
    const id = Number(svid);
    if (!Number.isFinite(id) || id <= 0) return { system: null, prn: id };
    if (id >= 1 && id <= 32) return { system: "GPS", prn: id };
    if (id >= 33 && id <= 64) return { system: "BDS", prn: id - 32 };
    if (id >= 65 && id <= 96) return { system: "GLONASS", prn: id };
    if (id >= 120 && id <= 158) return { system: "SBAS", prn: id };
    if (id >= 159 && id <= 163) return { system: "BDS", prn: id - 158 };
    if (id >= 193 && id <= 202) return { system: "QZSS", prn: id };
    if (id >= 211 && id <= 246) return { system: "GALILEO", prn: id - 210 };
    if (id === 255) return { system: "GLONASS", prn: 255 };
    return { system: "OTHER", prn: id };
  }

  function decodeAntennaStatusName(code) {
    const map = ["INIT", "DONTKNOW", "OK", "SHORT", "OPEN"];
    return map[code] || `STATUS_${code}`;
  }

  function decodeAntennaPowerName(code) {
    const map = ["OFF", "ON", "DONTKNOW"];
    return map[code] || `PWR_${code}`;
  }

  function decodeJammingStateName(code) {
    const map = ["Unknown", "OK (No CW jam)", "Warning (CW jam)", "Critical (Fix lost)"];
    return map[code] || `State_${code}`;
  }

  // ---- Encoders ----

  function encodePoll(cls, id, payload) {
    return S.buildUbxPacket(cls, id, payload || []);
  }

  function encodeMonVerPoll() {
    return encodePoll(CLASS_MON, 0x04);
  }

  function encodeMonIoPoll() {
    return encodePoll(CLASS_MON, 0x02);
  }

  function encodeMonMsgppPoll() {
    return encodePoll(CLASS_MON, 0x06);
  }

  function encodeMonHwPoll() {
    return encodePoll(CLASS_MON, 0x09);
  }

  function encodeMonHw2Poll() {
    return encodePoll(CLASS_MON, 0x0b);
  }

  function encodeMonTxbufPoll() {
    return encodePoll(CLASS_MON, 0x08);
  }

  function encodeMonRxbufPoll() {
    return encodePoll(CLASS_MON, 0x07);
  }

  function encodeMonRfPoll() {
    return encodePoll(CLASS_MON, 0x38);
  }

  function encodeCfgPrtPoll(portId) {
    if (portId !== undefined && portId !== null) {
      return encodePoll(CLASS_CFG, 0x00, [Number(portId) & 0xff]);
    }
    return encodePoll(CLASS_CFG, 0x00);
  }

  function encodeUartModeWord(dataBits, parity, stopBits) {
    let mode = 0x00000000;
    const db = Number(dataBits);
    const charLenBits = db === 5 ? 0 : db === 6 ? 1 : db === 7 ? 2 : 3;
    mode |= (charLenBits & 0x03) << 6;

    const p = String(parity || "N").toUpperCase();
    let parityCode = 4; // No parity
    if (p === "E") parityCode = 0;
    else if (p === "O") parityCode = 1;
    mode |= (parityCode & 0x07) << 9;

    const sb = String(stopBits || "1");
    let stopCode = 0; // 1 stop bit
    if (sb === "1.5") stopCode = 1;
    else if (sb === "2") stopCode = 2;
    else if (sb === "0.5") stopCode = 3;
    mode |= (stopCode & 0x03) << 12;

    return mode >>> 0;
  }

  function decodeUartModeWord(mode) {
    const m = Number(mode) >>> 0;
    const charLenBits = (m >> 6) & 0x03;
    const dataBits = charLenBits === 0 ? 5 : charLenBits === 1 ? 6 : charLenBits === 2 ? 7 : 8;
    const parityBits = (m >> 9) & 0x07;
    const parity = parityBits === 0 ? "E" : parityBits === 1 ? "O" : "N";
    const stopBitsCode = (m >> 12) & 0x03;
    const stopBits = stopBitsCode === 1 ? "1.5" : stopBitsCode === 2 ? "2" : stopBitsCode === 3 ? "0.5" : "1";
    return { dataBits, parity, stopBits, label: `${dataBits}${parity}${stopBits}` };
  }

  function encodeCfgPrtSet(options) {
    const p = new Uint8Array(20);
    if (options?.raw20 instanceof Uint8Array && options.raw20.length >= 20) {
      p.set(options.raw20.subarray(0, 20));
    }
    const dv = viewOf(p);
    p[0] = Number(options?.portId ?? 1) & 0xff; // 1 = UART1 default
    dv.setUint16(2, Number(options?.txReady ?? 0) & 0xffff, true);
    const mode = options?.mode !== undefined
      ? (Number(options.mode) >>> 0)
      : encodeUartModeWord(options?.dataBits ?? 8, options?.parity ?? "N", options?.stopBits ?? "1");
    dv.setUint32(4, mode, true);
    dv.setUint32(8, (Number(options?.baudRate) || 9600) >>> 0, true);
    dv.setUint16(12, Number(options?.inProtoMask ?? 0x0007) & 0xffff, true);
    dv.setUint16(14, Number(options?.outProtoMask ?? 0x0003) & 0xffff, true);
    dv.setUint16(16, Number(options?.flags ?? 0) & 0xffff, true);
    return S.buildUbxPacket(CLASS_CFG, 0x00, p);
  }

  function encodeCfgMsgPoll(cls, id) {
    return S.buildUbxPacket(CLASS_CFG, 0x01, [cls & 0xff, id & 0xff]);
  }

  function encodeCfgMsgSet(cls, id, rateOrRates) {
    if (Array.isArray(rateOrRates)) {
      const p = new Uint8Array(8);
      p[0] = cls & 0xff;
      p[1] = id & 0xff;
      for (let i = 0; i < 6; i += 1) {
        p[2 + i] = Number(rateOrRates[i] ?? 0) & 0xff;
      }
      return S.buildUbxPacket(CLASS_CFG, 0x01, p);
    }
    return S.buildUbxPacket(CLASS_CFG, 0x01, [cls & 0xff, id & 0xff, Number(rateOrRates ?? 0) & 0xff]);
  }

  function encodeCfgInfPoll(protocolId) {
    if (protocolId !== undefined && protocolId !== null) {
      return encodePoll(CLASS_CFG, 0x02, [Number(protocolId) & 0xff]);
    }
    return encodePoll(CLASS_CFG, 0x02);
  }

  function encodeCfgInfSet(options) {
    const p = new Uint8Array(10);
    p[0] = Number(options?.protocolId ?? 0) & 0xff; // 0=UBX, 1=NMEA
    const masks = Array.isArray(options?.masks) ? options.masks : [];
    for (let i = 0; i < 6; i += 1) {
      p[4 + i] = Number(masks[i] ?? 0) & 0x1f;
    }
    return S.buildUbxPacket(CLASS_CFG, 0x02, p);
  }

  function encodeCfgRatePoll() {
    return encodePoll(CLASS_CFG, 0x08);
  }

  function encodeCfgRateSet(options) {
    const p = new Uint8Array(6);
    const dv = viewOf(p);
    dv.setUint16(0, Math.max(10, Math.min(65535, Math.round(Number(options?.measRateMs ?? 1000)))), true);
    dv.setUint16(2, Math.max(1, Math.min(127, Math.round(Number(options?.navRate ?? 1)))), true);
    dv.setUint16(4, Math.max(0, Math.min(4, Math.round(Number(options?.timeRef ?? 1)))), true);
    return S.buildUbxPacket(CLASS_CFG, 0x08, p);
  }

  function encodeCfgGnssPoll() {
    return encodePoll(CLASS_CFG, 0x3e);
  }

  function encodeCfgGnssSet(options) {
    const blocks = Array.isArray(options?.blocks) ? options.blocks : [];
    const p = new Uint8Array(4 + blocks.length * 8);
    const dv = viewOf(p);
    p[0] = Number(options?.msgVer ?? 0) & 0xff;
    p[1] = Number(options?.numTrkChHw ?? 0) & 0xff;
    p[2] = Number(options?.numTrkChUse ?? 0xff) & 0xff;
    p[3] = blocks.length & 0xff;
    blocks.forEach((b, idx) => {
      const off = 4 + idx * 8;
      p[off] = Number(b.gnssId) & 0xff;
      p[off + 1] = Number(b.resTrkCh ?? 0) & 0xff;
      p[off + 2] = Number(b.maxTrkCh ?? 0) & 0xff;
      p[off + 3] = 0;
      const sigMask = (Number(b.sigCfgMask ?? 0x01) & 0xff) << 16;
      const flags = (b.enable ? 0x00000001 : 0x00000000) | (Number(b.rawFlags ?? 0) & ~0x00ff0001) | sigMask;
      dv.setUint32(off + 4, flags >>> 0, true);
    });
    return S.buildUbxPacket(CLASS_CFG, 0x3e, p);
  }

  function encodeCfgTp5Poll(tpIdx) {
    return encodePoll(CLASS_CFG, 0x31, [Number(tpIdx ?? 0) & 0xff]);
  }

  function encodeCfgTp5Set(options) {
    const p = new Uint8Array(32);
    const dv = viewOf(p);
    p[0] = Number(options?.tpIdx ?? 0) & 0xff;
    p[1] = 0x01; // version 1
    dv.setInt16(4, Math.round(Number(options?.antCableDelayNs ?? 0)), true);
    dv.setInt16(6, Math.round(Number(options?.rfGroupDelayNs ?? 0)), true);
    dv.setUint32(8, Math.round(Number(options?.freqPeriod ?? 1000000)) >>> 0, true);
    dv.setUint32(12, Math.round(Number(options?.freqPeriodLock ?? 1000000)) >>> 0, true);
    dv.setUint32(16, Math.round(Number(options?.pulseLenRatio ?? 0)) >>> 0, true);
    dv.setUint32(20, Math.round(Number(options?.pulseLenRatioLock ?? 100000)) >>> 0, true);
    dv.setInt32(24, Math.round(Number(options?.userConfigDelayNs ?? 0)), true);

    let flags = 0;
    if (options?.active !== false) flags |= 0x01;
    if (options?.lockGnssFreq !== false) flags |= 0x02;
    if (options?.lockedOtherSet !== false) flags |= 0x04;
    if (options?.isFreq) flags |= 0x08;
    if (options?.isLength !== false) flags |= 0x10;
    if (options?.alignToTow !== false) flags |= 0x20;
    if (Number(options?.polarity ?? 1) !== 0) flags |= 0x40;
    const grid = Math.max(0, Math.min(4, Number(options?.gridUtcGnss ?? 0)));
    flags |= (grid & 0x0f) << 7;
    const syncMode = Math.max(0, Math.min(1, Number(options?.syncMode ?? 0)));
    flags |= (syncMode & 0x07) << 11;
    dv.setUint32(28, flags >>> 0, true);
    return S.buildUbxPacket(CLASS_CFG, 0x31, p);
  }

  function encodeCfgTmode2Poll() {
    return encodePoll(CLASS_CFG, 0x3d);
  }

  function encodeCfgTmode2Set(options) {
    const p = new Uint8Array(28);
    const dv = viewOf(p);
    const isLla = Boolean(options?.isLla);
    p[0] = Math.max(0, Math.min(2, Number(options?.mode ?? 0)));
    dv.setUint16(2, isLla ? 0x0001 : 0x0000, true);
    if (isLla) {
      dv.setInt32(4, Math.round(Number(options?.latDeg ?? 0) * 1e7), true);
      dv.setInt32(8, Math.round(Number(options?.lonDeg ?? 0) * 1e7), true);
      dv.setInt32(12, Math.round(Number(options?.altM ?? 0) * 100), true);
    } else {
      dv.setInt32(4, Math.round(Number(options?.ecefXM ?? 0) * 100), true);
      dv.setInt32(8, Math.round(Number(options?.ecefYM ?? 0) * 100), true);
      dv.setInt32(12, Math.round(Number(options?.ecefZM ?? 0) * 100), true);
    }
    // UBX-CFG-TMODE2 (06:3D) stores fixedPosAcc and svinAccLimit in 1 mm units (unlike TMODE3's 0.1 mm).
    dv.setUint32(16, Math.max(0, Math.round(Number(options?.fixedPosAccMm ?? 0))) >>> 0, true);
    dv.setUint32(20, Math.max(0, Math.round(Number(options?.svinMinDurS ?? 60))) >>> 0, true);
    dv.setUint32(24, Math.max(0, Math.round(Number(options?.svinAccLimitMm ?? 5000))) >>> 0, true);
    return S.buildUbxPacket(CLASS_CFG, 0x3d, p);
  }

  function encodeCfgTmode3Poll() {
    return encodePoll(CLASS_CFG, 0x71);
  }

  function splitCmAndHp(meters) {
    const total01mm = Math.round(Number(meters || 0) * 10000);
    const cm = Math.trunc(total01mm / 100);
    const hp = total01mm - cm * 100; // -99..+99 (0.1 mm)
    return { main: cm, hp };
  }

  function splitDegAndHp(deg) {
    const total1e9 = Math.round(Number(deg || 0) * 1e9);
    const base = Math.trunc(total1e9 / 100); // 1e-7 deg
    const hp = total1e9 - base * 100; // -99..+99 (1e-9 deg)
    return { main: base, hp };
  }

  function encodeCfgTmode3Set(options) {
    const p = new Uint8Array(40);
    const dv = viewOf(p);
    const mode = Math.max(0, Math.min(2, Number(options?.mode ?? 0)));
    const isLla = Boolean(options?.isLla);
    p[0] = 0x00;
    dv.setUint16(2, (mode & 0xff) | (isLla ? 0x0100 : 0x0000), true);

    if (isLla) {
      const lat = splitDegAndHp(options?.latDeg ?? 0);
      const lon = splitDegAndHp(options?.lonDeg ?? 0);
      const alt = splitCmAndHp(options?.altM ?? 0);
      dv.setInt32(4, lat.main, true);
      dv.setInt32(8, lon.main, true);
      dv.setInt32(12, alt.main, true);
      dv.setInt8(16, lat.hp);
      dv.setInt8(17, lon.hp);
      dv.setInt8(18, alt.hp);
    } else {
      const x = splitCmAndHp(options?.ecefXM ?? 0);
      const y = splitCmAndHp(options?.ecefYM ?? 0);
      const z = splitCmAndHp(options?.ecefZM ?? 0);
      dv.setInt32(4, x.main, true);
      dv.setInt32(8, y.main, true);
      dv.setInt32(12, z.main, true);
      dv.setInt8(16, x.hp);
      dv.setInt8(17, y.hp);
      dv.setInt8(18, z.hp);
    }
    dv.setUint32(20, Math.max(0, Math.round(Number(options?.fixedPosAccMm ?? 0) * 10)) >>> 0, true);
    dv.setUint32(24, Math.max(0, Math.round(Number(options?.svinMinDurS ?? 60))) >>> 0, true);
    dv.setUint32(28, Math.max(0, Math.round(Number(options?.svinAccLimitMm ?? 5000) * 10)) >>> 0, true);
    return S.buildUbxPacket(CLASS_CFG, 0x71, p);
  }

  function encodeCfgNav5Poll() {
    return encodePoll(CLASS_CFG, 0x24);
  }

  function encodeCfgNav5Set(options) {
    const p = new Uint8Array(36);
    const dv = viewOf(p);
    // Apply dynModel, minElev, fixMode, pDop, tDop, staticHold, cnoThresh
    const mask = Number(options?.mask ?? 0x05ff) & 0xffff;
    dv.setUint16(0, mask, true);
    p[2] = Number(options?.dynModel ?? 2) & 0xff;
    p[3] = Number(options?.fixMode ?? 3) & 0xff;
    dv.setInt32(4, Math.round(Number(options?.fixedAltM ?? 0) * 100), true);
    dv.setUint32(8, Math.round(Number(options?.fixedAltVar ?? 1) * 10000) >>> 0, true);
    dv.setInt8(12, Math.max(-90, Math.min(89, Math.round(Number(options?.minElevDeg ?? 5)))));
    p[13] = Number(options?.drLimit ?? 0) & 0xff;
    dv.setUint16(14, Math.max(0, Math.min(65535, Math.round(Number(options?.pDop ?? 25) * 10))), true);
    dv.setUint16(16, Math.max(0, Math.min(65535, Math.round(Number(options?.tDop ?? 25) * 10))), true);
    dv.setUint16(18, Math.max(0, Math.min(65535, Math.round(Number(options?.pAccM ?? 100)))), true);
    dv.setUint16(20, Math.max(0, Math.min(65535, Math.round(Number(options?.tAccM ?? 350)))), true);
    p[22] = Math.max(0, Math.min(255, Math.round(Number(options?.staticHoldThreshCmS ?? 0)))) & 0xff;
    p[23] = Math.max(0, Math.min(255, Math.round(Number(options?.dgnssTimeout ?? 60)))) & 0xff;
    p[24] = Math.max(0, Math.min(255, Math.round(Number(options?.cnoThreshNumSVs ?? 0)))) & 0xff;
    p[25] = Math.max(0, Math.min(63, Math.round(Number(options?.cnoThreshDbHz ?? 0)))) & 0xff;
    dv.setUint16(28, Math.max(0, Math.min(65535, Math.round(Number(options?.staticHoldMaxDistM ?? 0)))) & 0xffff, true);
    p[30] = Number(options?.utcStandard ?? 0) & 0xff;
    return S.buildUbxPacket(CLASS_CFG, 0x24, p);
  }

  function encodeCfgNavx5Poll() {
    return encodePoll(CLASS_CFG, 0x23);
  }

  function encodeCfgNavx5Set(options) {
    const p = new Uint8Array(40);
    const dv = viewOf(p);
    const version = Number.isInteger(options?.version) ? (options.version & 0xffff) : 2;
    let mask1 = 0;
    let mask2 = 0;
    if (options?.mask1 !== undefined) {
      mask1 = Number(options.mask1) & 0xffff;
    } else {
      if (options?.applyMinMax !== false) mask1 |= 0x0004;
      if (options?.applyMinCno !== false) mask1 |= 0x0008;
      if (options?.applyIniFix3D !== false) mask1 |= 0x0040;
      if (options?.applyWknRollover) mask1 |= 0x0200;
      if (options?.applyAckAiding !== false) mask1 |= 0x0400;
      if (options?.applyPpp) mask1 |= 0x2000;
      if (options?.applyAop !== false) mask1 |= 0x4000;
    }
    if (options?.mask2 !== undefined) {
      mask2 = Number(options.mask2) >>> 0;
    } else {
      if (options?.applyAdr) mask2 |= 0x00000040;
      if (options?.applySigAttenComp) mask2 |= 0x00000080;
    }
    dv.setUint16(0, version, true);
    dv.setUint16(2, mask1, true);
    dv.setUint32(4, mask2 >>> 0, true);
    p[10] = Math.max(0, Math.min(255, Math.round(Number(options?.minSVs ?? 0)))) & 0xff;
    p[11] = Math.max(0, Math.min(255, Math.round(Number(options?.maxSVs ?? 0)))) & 0xff;
    p[12] = Math.max(0, Math.min(63, Math.round(Number(options?.minCNO ?? 0)))) & 0xff;
    p[14] = options?.iniFix3D ? 1 : 0;
    p[17] = options?.ackAiding ? 1 : 0;
    dv.setUint16(18, Math.max(0, Math.min(65535, Math.round(Number(options?.wknRollover ?? 0)))), true);
    p[20] = Math.max(0, Math.min(255, Math.round(Number(options?.sigAttenCompMode ?? 0)))) & 0xff;
    p[26] = options?.usePPP ? 1 : 0;
    p[27] = options?.aopCfg ? (Number(options.aopCfg) & 0xff) : 0;
    dv.setUint16(30, Math.max(0, Math.min(65535, Math.round(Number(options?.aopOrbMaxErr ?? 0)))), true);
    p[39] = options?.useAdr ? 1 : 0;
    return S.buildUbxPacket(CLASS_CFG, 0x23, p);
  }

  function encodeCfgSbasPoll() {
    return encodePoll(CLASS_CFG, 0x16);
  }

  function encodeCfgSbasSet(options) {
    const p = new Uint8Array(8);
    const dv = viewOf(p);
    p[0] = options?.enabled ? 0x01 : 0x00;
    p[1] = Number(options?.usage ?? 0x07) & 0xff; // range + diffCorr + integrity
    p[2] = Math.max(0, Math.min(3, Number(options?.maxSbas ?? 3))) & 0xff;
    p[3] = Number(options?.scanmode2 ?? 0) & 0xff;
    dv.setUint32(4, (Number(options?.scanmode1 ?? 0) >>> 0), true);
    return S.buildUbxPacket(CLASS_CFG, 0x16, p);
  }

  function encodeCfgNmeaPoll() {
    return encodePoll(CLASS_CFG, 0x17);
  }

  function encodeCfgNmeaSet(options) {
    const p = new Uint8Array(20);
    const dv = viewOf(p);
    p[0] = Number(options?.filter ?? 0) & 0xff;
    p[1] = Number(options?.nmeaVersion ?? 0x41) & 0xff;
    p[2] = Math.max(0, Math.min(99, Number(options?.numSV ?? 0))) & 0xff;
    p[3] = Number(options?.flags ?? 0x02) & 0xff; // compat/consider
    dv.setUint32(4, (Number(options?.gnssToFilter ?? 0) >>> 0), true);
    p[8] = Number(options?.svNumbering ?? 0) & 0xff;
    p[9] = Number(options?.mainTalkerId ?? 0) & 0xff;
    p[10] = Number(options?.gsvTalkerId ?? 0) & 0xff;
    p[11] = 0x01; // version 1
    return S.buildUbxPacket(CLASS_CFG, 0x17, p);
  }

  function encodeCfgAntPoll() {
    return encodePoll(CLASS_CFG, 0x13);
  }

  function encodeCfgAntSet(options) {
    const p = new Uint8Array(4);
    const dv = viewOf(p);
    let flags = 0;
    if (options?.svcs) flags |= 0x0001;
    if (options?.scd) flags |= 0x0002;
    if (options?.ocd) flags |= 0x0004;
    if (options?.pdwnOnScd) flags |= 0x0008;
    if (options?.recovery) flags |= 0x0010;
    const pins = Number.isFinite(Number(options?.pins)) ? (Number(options.pins) & 0xffff) : 0x39f0;
    dv.setUint16(0, flags, true);
    dv.setUint16(2, pins, true);
    return S.buildUbxPacket(CLASS_CFG, 0x13, p);
  }

  function encodeCfgItfmPoll() {
    return encodePoll(CLASS_CFG, 0x39);
  }

  function encodeCfgItfmSet(options) {
    const p = new Uint8Array(8);
    const dv = viewOf(p);
    const bb = Math.max(0, Math.min(15, Math.round(Number(options?.bbThreshold ?? 3))));
    const cw = Math.max(0, Math.min(31, Math.round(Number(options?.cwThreshold ?? 15))));
    const algBits = Number.isFinite(Number(options?.algorithmBits))
      ? (Number(options.algorithmBits) & 0x3fffff)
      : 0x16b156;
    const enable = options?.enable ? 1 : 0;
    const config = ((enable << 31) | (algBits << 9) | (cw << 4) | bb) >>> 0;

    const genBits = Number.isFinite(Number(options?.generalBits))
      ? (Number(options.generalBits) & 0x0fff)
      : 0x31e;
    const antSetting = Math.max(0, Math.min(2, Math.round(Number(options?.antSetting ?? 0))));
    const enable2 = options?.enable2 ? 1 : 0;
    const config2 = ((enable2 << 14) | (antSetting << 12) | genBits) >>> 0;

    dv.setUint32(0, config, true);
    dv.setUint32(4, config2, true);
    return S.buildUbxPacket(CLASS_CFG, 0x39, p);
  }

  const CFG_CFG_DEVICE = {
    BBR: 0x01,
    FLASH: 0x02,
    EEPROM: 0x04,
    SPI_FLASH: 0x10,
    ALL_LEGACY: 0x07, // BBR | Flash | EEPROM (safe for NEO-6M / u-blox 6/7)
    ALL: 0x17 // BBR | Flash | EEPROM | SPI Flash (u-blox 8+)
  };

  function encodeCfgCfgAction(action, mask, deviceMask) {
    const m = (Number(mask ?? 0x0000ffff) >>> 0);
    const omitDevice = deviceMask === null;
    const p = new Uint8Array(omitDevice ? 12 : 13);
    const dv = viewOf(p);
    if (action === "clear") {
      dv.setUint32(0, m, true);
    } else if (action === "save") {
      dv.setUint32(4, m, true);
    } else if (action === "load") {
      dv.setUint32(8, m, true);
    }
    if (!omitDevice) {
      p[12] = (deviceMask === undefined ? CFG_CFG_DEVICE.ALL_LEGACY : Number(deviceMask)) & 0xff;
    }
    return S.buildUbxPacket(CLASS_CFG, 0x09, p);
  }

  function encodeCfgRst(navBbrMask, resetMode) {
    const p = new Uint8Array(4);
    const dv = viewOf(p);
    dv.setUint16(0, Number(navBbrMask ?? 0) & 0xffff, true);
    p[2] = Number(resetMode ?? 0x01) & 0xff;
    p[3] = 0x00;
    return S.buildUbxPacket(CLASS_CFG, 0x04, p);
  }

  function encodeCfgValget(keys, layer, position) {
    const keyList = Array.isArray(keys) ? keys : [keys];
    const validIds = [];
    for (const k of keyList) {
      const meta = resolveValKey(k);
      if (meta && Number.isFinite(meta.id)) {
        validIds.push(meta.id >>> 0);
      }
    }
    const p = new Uint8Array(4 + validIds.length * 4);
    const dv = viewOf(p);
    p[0] = 0x00;
    p[1] = Number(layer ?? 0) & 0xff; // 0=RAM, 1=BBR, 2=Flash, 7=Default
    dv.setUint16(2, Number(position ?? 0) & 0xffff, true);
    validIds.forEach((id, idx) => {
      dv.setUint32(4 + idx * 4, id, true);
    });
    return S.buildUbxPacket(CLASS_CFG, 0x8b, p);
  }

  function writeValItemBytes(meta, value) {
    const byteLen = getValKeyByteSize(meta.id);
    if (byteLen === 0) return null;
    const out = new Uint8Array(4 + byteLen);
    const dv = viewOf(out);
    dv.setUint32(0, meta.id >>> 0, true);
    const t = meta.type || "";
    if (byteLen === 1) {
      if (t === "L") {
        const boolVal = typeof value === "string"
          ? (() => {
              const s = value.trim().toLowerCase();
              return s !== "" && s !== "0" && s !== "false";
            })()
          : Boolean(value);
        out[4] = boolVal ? 1 : 0;
      } else if (t === "I1") {
        dv.setInt8(4, Math.round(Number(value)));
      } else {
        out[4] = Math.round(Number(value)) & 0xff;
      }
    } else if (byteLen === 2) {
      if (t === "I2") {
        dv.setInt16(4, Math.round(Number(value)), true);
      } else {
        dv.setUint16(4, Math.round(Number(value)) & 0xffff, true);
      }
    } else if (byteLen === 4) {
      if (t === "R4") {
        dv.setFloat32(4, Number(value), true);
      } else if (t === "I4") {
        dv.setInt32(4, Math.round(Number(value)), true);
      } else {
        dv.setUint32(4, Math.round(Number(value)) >>> 0, true);
      }
    } else if (byteLen === 8) {
      if (t === "R8") {
        dv.setFloat64(4, Number(value), true);
      } else {
        const num = Number(value);
        if (!Number.isFinite(num)) return null;
        if (t !== "I8" && num < 0) return null;
        const big = BigInt(Math.round(num));
        if (t === "I8") dv.setBigInt64(4, big, true);
        else dv.setBigUint64(4, big, true);
      }
    }
    return out;
  }

  function encodeCfgValset(items, layers) {
    const chunks = [];
    let totalLen = 4;
    for (const entry of items || []) {
      const meta = resolveValKey(entry.key ?? entry.id);
      if (!meta) continue;
      const chunk = writeValItemBytes(meta, entry.value);
      if (!chunk) continue;
      chunks.push(chunk);
      totalLen += chunk.length;
    }
    const p = new Uint8Array(totalLen);
    p[0] = 0x00; // version 0
    p[1] = Number(layers ?? 0x07) & 0xff; // 1=RAM, 2=BBR, 4=Flash
    let off = 4;
    for (const chunk of chunks) {
      p.set(chunk, off);
      off += chunk.length;
    }
    return S.buildUbxPacket(CLASS_CFG, 0x8a, p);
  }

  function encodeCfgValdel(keys, layers) {
    const keyList = Array.isArray(keys) ? keys : [keys];
    const validIds = [];
    for (const k of keyList) {
      const meta = resolveValKey(k);
      if (meta && Number.isFinite(meta.id)) {
        validIds.push(meta.id >>> 0);
      }
    }
    const p = new Uint8Array(4 + validIds.length * 4);
    const dv = viewOf(p);
    p[0] = 0x00; // version 0
    // VALDEL layers: bit 1 (0x02) = BBR, bit 2 (0x04) = Flash (RAM/Default cannot be deleted)
    const maskedLayers = (Number(layers ?? 0x06) & 0x06) || 0x06;
    p[1] = maskedLayers;
    validIds.forEach((id, idx) => {
      dv.setUint32(4 + idx * 4, id, true);
    });
    return S.buildUbxPacket(CLASS_CFG, 0x8c, p);
  }

  // ---- Decoders ----

  function decodeNavPvt(p) {
    if (p.length < 92) return null;
    const dv = viewOf(p);
    const iTOW = dv.getUint32(0, true);
    const year = dv.getUint16(4, true);
    const month = p[6];
    const day = p[7];
    const hour = p[8];
    const min = p[9];
    const sec = p[10];
    const valid = p[11];
    const tAcc = dv.getUint32(12, true);
    const nano = dv.getInt32(16, true);
    const fixType = p[20];
    const flags = p[21];
    const flags2 = p[22];
    const numSV = p[23];
    const lon = dv.getInt32(24, true) * 1e-7;
    const lat = dv.getInt32(28, true) * 1e-7;
    const height = dv.getInt32(32, true) / 1000;
    const hMSL = dv.getInt32(36, true) / 1000;
    const hAcc = dv.getUint32(40, true) / 1000;
    const vAcc = dv.getUint32(44, true) / 1000;
    const velN = dv.getInt32(48, true) / 1000;
    const velE = dv.getInt32(52, true) / 1000;
    const velD = dv.getInt32(56, true) / 1000;
    const velU = -velD;
    const gSpeed = dv.getInt32(60, true) / 1000;
    const headMot = dv.getInt32(64, true) * 1e-5;
    const sAcc = dv.getUint32(68, true) / 1000;
    const headAcc = dv.getUint32(72, true) * 1e-5;
    const pDOP = dv.getUint16(76, true) * 0.01;
    const gnssFixOk = (flags & 0x01) !== 0;
    const diffSoln = (flags & 0x02) !== 0;
    const carrSoln = (flags >> 6) & 0x03;

    return {
      iTOW,
      year,
      month,
      day,
      hour,
      min,
      sec,
      valid,
      tAcc,
      nano,
      fixType,
      flags,
      flags2,
      gnssFixOk,
      diffSoln,
      carrSoln,
      numSV,
      lon,
      lat,
      height,
      alt: hMSL,
      sepGeoid: height - hMSL,
      hAcc,
      vAcc,
      velN,
      velE,
      velD,
      velU,
      speed2D: gSpeed,
      speed3D: Math.hypot(velN, velE, velD),
      heading: ((headMot % 360) + 360) % 360,
      sAcc,
      cAcc: headAcc,
      pDop: pDOP
    };
  }

  function decodeNavSat(p) {
    if (p.length < 8) return null;
    const dv = viewOf(p);
    const iTOW = dv.getUint32(0, true);
    const version = p[4];
    const numSvs = p[5];
    const satellites = [];
    for (let i = 0; i < numSvs && 8 + (i + 1) * 12 <= p.length; i += 1) {
      const off = 8 + i * 12;
      const gnssId = p[off];
      const svId = p[off + 1];
      const cno = p[off + 2];
      const elevRaw = dv.getInt8(off + 3);
      const azimRaw = dv.getInt16(off + 4, true);
      const prRes = dv.getInt16(off + 6, true) * 0.1;
      const flags = dv.getUint32(off + 8, true);
      const quality = flags & 0x07;
      const used = (flags & 0x08) !== 0;
      const health = (flags >> 4) & 0x03;
      const diffCorr = (flags & 0x40) !== 0;
      const ephAvail = (flags & 0x100) !== 0;
      const system = mapGnssIdToSystem(gnssId);
      const elev = elevRaw >= -15 && elevRaw <= 90 ? elevRaw : null;
      const azim = azimRaw >= 0 && azimRaw <= 360 ? azimRaw : null;
      satellites.push({
        system,
        gnssId,
        svid: svId,
        svidRaw: svId,
        cno,
        elev,
        azim,
        prRes,
        quality,
        used,
        health,
        unhealthy: health === 2,
        diffCorr,
        ephAvail,
        chn: i,
        flags
      });
    }
    return { iTOW, version, numSvs, satellites };
  }

  function decodeNavSvinfo(p) {
    if (p.length < 8) return null;
    const dv = viewOf(p);
    const iTOW = dv.getUint32(0, true);
    const numCh = p[4];
    const globalFlags = p[5];
    const satellites = [];
    for (let i = 0; i < numCh && 8 + (i + 1) * 12 <= p.length; i += 1) {
      const off = 8 + i * 12;
      const chn = p[off];
      const svidRaw = p[off + 1];
      const flags = p[off + 2];
      const quality = p[off + 3] & 0x0f;
      const cno = p[off + 4];
      const elevRaw = dv.getInt8(off + 5);
      const azimRaw = dv.getInt16(off + 6, true);
      const prRes = dv.getInt32(off + 8, true) * 0.01;
      const mapped = mapSvidToSystem(svidRaw);
      if (!mapped.system) continue;
      satellites.push({
        system: mapped.system,
        svid: mapped.prn,
        svidRaw,
        chn,
        flags,
        quality,
        cno,
        elev: elevRaw >= -15 && elevRaw <= 90 ? elevRaw : null,
        azim: azimRaw >= 0 && azimRaw <= 360 ? azimRaw : null,
        prRes,
        used: (flags & 0x01) !== 0,
        unhealthy: (flags & 0x10) !== 0
      });
    }
    return { iTOW, numCh, globalFlags, satellites };
  }

  function decodeNavPosllh(p) {
    if (p.length < 28) return null;
    const dv = viewOf(p);
    const height = dv.getInt32(12, true) / 1000;
    const hMSL = dv.getInt32(16, true) / 1000;
    return {
      iTOW: dv.getUint32(0, true),
      lon: dv.getInt32(4, true) * 1e-7,
      lat: dv.getInt32(8, true) * 1e-7,
      height,
      alt: hMSL,
      sepGeoid: height - hMSL,
      hAcc: dv.getUint32(20, true) / 1000,
      vAcc: dv.getUint32(24, true) / 1000
    };
  }

  function decodeNavPosecef(p) {
    if (p.length < 20) return null;
    const dv = viewOf(p);
    return {
      iTOW: dv.getUint32(0, true),
      ecefX: dv.getInt32(4, true) / 100,
      ecefY: dv.getInt32(8, true) / 100,
      ecefZ: dv.getInt32(12, true) / 100,
      pAcc: dv.getUint32(16, true) / 100
    };
  }

  function decodeNavVelecef(p) {
    if (p.length < 20) return null;
    const dv = viewOf(p);
    return {
      iTOW: dv.getUint32(0, true),
      ecefVX: dv.getInt32(4, true) / 100,
      ecefVY: dv.getInt32(8, true) / 100,
      ecefVZ: dv.getInt32(12, true) / 100,
      sAcc: dv.getUint32(16, true) / 100
    };
  }

  function decodeNavDop(p) {
    if (p.length < 18) return null;
    const dv = viewOf(p);
    return {
      iTOW: dv.getUint32(0, true),
      gDop: dv.getUint16(4, true) * 0.01,
      pDop: dv.getUint16(6, true) * 0.01,
      tDop: dv.getUint16(8, true) * 0.01,
      vDop: dv.getUint16(10, true) * 0.01,
      hDop: dv.getUint16(12, true) * 0.01,
      nDop: dv.getUint16(14, true) * 0.01,
      eDop: dv.getUint16(16, true) * 0.01
    };
  }

  function decodeNavClock(p) {
    if (p.length < 20) return null;
    const dv = viewOf(p);
    const clkBNs = dv.getInt32(4, true);
    const clkD = dv.getInt32(8, true); // ns/s === ppb
    const tAccNs = dv.getUint32(12, true);
    const fAccPsS = dv.getUint32(16, true); // ps/s === 0.001 ppb
    return {
      iTOW: dv.getUint32(0, true),
      clkBNs,
      clkDNsS: clkD,
      driftPpb: clkD,
      tAccNs,
      fAccPsS,
      fAccPpb: fAccPsS * 0.001
    };
  }

  function decodeNavTimeUtc(p) {
    if (p.length < 20) return null;
    const dv = viewOf(p);
    const nano = dv.getInt32(8, true);
    return {
      iTOW: dv.getUint32(0, true),
      tAccNs: dv.getUint32(4, true),
      nano,
      ms: Math.max(0, Math.min(999, Math.round(nano / 1e6))),
      year: dv.getUint16(12, true),
      month: p[14],
      day: p[15],
      hour: p[16],
      min: p[17],
      sec: p[18],
      valid: p[19]
    };
  }

  function decodeNavTimeGps(p) {
    if (p.length < 16) return null;
    const dv = viewOf(p);
    const valid = p[11];
    return {
      iTOW: dv.getUint32(0, true),
      fTOW: dv.getInt32(4, true),
      week: dv.getInt16(8, true),
      leapS: dv.getInt8(10),
      valid,
      towValid: (valid & 0x01) !== 0,
      weekValid: (valid & 0x02) !== 0,
      leapSValid: (valid & 0x04) !== 0,
      tAccNs: dv.getUint32(12, true)
    };
  }

  function decodeNavSvin(p) {
    if (p.length < 40) return null;
    const dv = viewOf(p);
    const meanX = dv.getInt32(12, true) * 0.01 + dv.getInt8(24) * 0.0001;
    const meanY = dv.getInt32(16, true) * 0.01 + dv.getInt8(25) * 0.0001;
    const meanZ = dv.getInt32(20, true) * 0.01 + dv.getInt8(26) * 0.0001;
    return {
      version: p[0],
      iTOW: dv.getUint32(4, true),
      durS: dv.getUint32(8, true),
      meanXM: meanX,
      meanYM: meanY,
      meanZM: meanZ,
      meanAccM: dv.getUint32(28, true) * 0.0001,
      obs: dv.getUint32(32, true),
      valid: p[36] === 1,
      active: p[37] === 1
    };
  }

  function decodeTimTp(p) {
    if (p.length < 16) return null;
    const dv = viewOf(p);
    const towMs = dv.getUint32(0, true);
    const towSubMs = dv.getUint32(4, true);
    const qErrPs = dv.getInt32(8, true);
    const week = dv.getUint16(12, true);
    const flags = p[14];
    const refInfo = p[15];
    const timeBase = flags & 0x01; // 0=GNSS, 1=UTC
    const utcAvail = (flags & 0x02) !== 0;
    const raim = (flags >> 2) & 0x03;
    const qErrInvalid = (flags & 0x10) !== 0;
    const timeRefGnss = refInfo & 0x0f;
    const utcStd = (refInfo >> 4) & 0x0f;
    const gnssNames = ["GPS", "GLONASS", "BeiDou", "Galileo"];
    return {
      towMs,
      towSubMs,
      towSec: (towMs + towSubMs / 4294967296) / 1000,
      qErrPs,
      qErrNs: qErrPs / 1000,
      wn: week,
      flags,
      timeBase,
      timeBaseName: timeBase ? "UTC" : "GNSS",
      utcAvail,
      raim,
      qErrInvalid,
      refGnss: timeBase ? `UTC(${utcStd})` : (gnssNames[timeRefGnss] || `GNSS(${timeRefGnss})`),
      refBase: timeBase ? "UTC" : "GNSS"
    };
  }

  function decodeTimTm2(p) {
    if (p.length < 28) return null;
    const dv = viewOf(p);
    const flags = p[1];
    return {
      ch: p[0],
      flags,
      mode: flags & 0x01 ? "Running" : "Single",
      run: (flags & 0x02) !== 0,
      newFallingEdge: (flags & 0x04) !== 0,
      timeBase: (flags >> 3) & 0x03,
      utc: (flags & 0x20) !== 0,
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

  function decodeTimSvin(p) {
    if (p.length < 28) return null;
    const dv = viewOf(p);
    const meanV = dv.getUint32(16, true); // mm^2
    return {
      source: "TIM-SVIN",
      durS: dv.getUint32(0, true),
      meanXM: dv.getInt32(4, true) * 0.01,
      meanYM: dv.getInt32(8, true) * 0.01,
      meanZM: dv.getInt32(12, true) * 0.01,
      meanV,
      meanAccM: Math.sqrt(meanV) / 1000,
      obs: dv.getUint32(20, true),
      valid: p[24] === 1,
      active: p[25] === 1
    };
  }

  function decodeTimVrfy(p) {
    if (p.length < 20) return null;
    const dv = viewOf(p);
    const flags = p[18];
    const src = flags & 0x07;
    const srcNames = { 0: "No aiding", 2: "RTC", 3: "Aided" };
    return {
      iTOW: dv.getInt32(0, true),
      fracNs: dv.getInt32(4, true),
      deltaMs: dv.getInt32(8, true),
      deltaNs: dv.getInt32(12, true),
      wn: dv.getUint16(16, true),
      flags,
      src,
      srcName: srcNames[src] || `src_${src}`
    };
  }

  function decodeTimTos(p) {
    if (p.length < 56) return null;
    const dv = viewOf(p);
    const flags = dv.getUint32(4, true);
    const gnssId = p[1];
    const gnssMap = { 0: "GPS", 2: "Galileo", 3: "BeiDou", 6: "GLONASS" };
    const discSrc = (flags >> 8) & 0x07;
    const discNames = ["Internal", "GNSS", "EXTINT0", "EXTINT1", "IntOsc/Host", "IntOsc/GNSS"];
    const utcStd = p[15];
    const utcNames = { 0: "n/a", 1: "CRL", 2: "NIST", 3: "USNO", 4: "BIPM", 5: "EU", 6: "SU", 7: "NTSC", 15: "Unknown" };
    return {
      version: p[0],
      gnssId,
      gnssName: gnssMap[gnssId] || `GNSS_${gnssId}`,
      flags,
      leapNow: (flags & 0x01) !== 0,
      leapSoon: (flags & 0x02) !== 0,
      leapPositive: (flags & 0x04) !== 0,
      timeInLimit: (flags & 0x08) !== 0,
      intOscInLimit: (flags & 0x10) !== 0,
      extOscInLimit: (flags & 0x20) !== 0,
      gnssTimeValid: (flags & 0x40) !== 0,
      utcTimeValid: (flags & 0x80) !== 0,
      discSrc,
      discSrcName: discNames[discSrc] || `src_${discSrc}`,
      raim: (flags & 0x0800) !== 0,
      cohPulse: (flags & 0x1000) !== 0,
      lockedPulse: (flags & 0x2000) !== 0,
      year: dv.getUint16(8, true),
      month: p[10],
      day: p[11],
      hour: p[12],
      min: p[13],
      sec: p[14],
      utcStandard: utcStd,
      utcStandardName: utcNames[utcStd] || `UTC_${utcStd}`,
      utcOffsetNs: dv.getInt32(16, true),
      utcUncertaintyNs: dv.getUint32(20, true),
      week: dv.getUint32(24, true),
      towS: dv.getUint32(28, true),
      gnssOffsetNs: dv.getInt32(32, true),
      gnssUncertaintyNs: dv.getUint32(36, true),
      intOscOffsetPpb: dv.getInt32(40, true) / 256,
      intOscUncertaintyPpb: dv.getUint32(44, true) / 256,
      extOscOffsetPpb: dv.getInt32(48, true) / 256,
      extOscUncertaintyPpb: dv.getUint32(52, true) / 256
    };
  }

  function decodeTimFchg(p) {
    if (p.length < 32) return null;
    const dv = viewOf(p);
    return {
      version: p[0],
      iTOW: dv.getUint32(4, true),
      intFreqPpb: dv.getInt32(8, true) / 256,
      intFreqUncPpb: dv.getUint32(12, true) / 256,
      intRaw: dv.getUint32(16, true),
      extFreqPpb: dv.getInt32(20, true) / 256,
      extFreqUncPpb: dv.getUint32(24, true) / 256,
      extRaw: dv.getUint32(28, true)
    };
  }

  function decodeNavStatus(p) {
    if (p.length < 16) return null;
    const dv = viewOf(p);
    const flags = p[5];
    return {
      iTOW: dv.getUint32(0, true),
      gpsFix: p[4],
      fixType: p[4],
      flags,
      gnssFixOk: (flags & 0x01) !== 0,
      diffSoln: (flags & 0x02) !== 0,
      wknSet: (flags & 0x04) !== 0,
      towSet: (flags & 0x08) !== 0,
      fixStat: p[6],
      flags2: p[7],
      ttffMs: dv.getUint32(8, true),
      runTimeMs: dv.getUint32(12, true)
    };
  }

  function decodeNavSol(p) {
    if (p.length < 52) return null;
    const dv = viewOf(p);
    const flags = p[11];
    return {
      iTOW: dv.getUint32(0, true),
      fTOW: dv.getInt32(4, true),
      week: dv.getInt16(8, true),
      gpsFix: p[10],
      fixType: p[10],
      flags,
      gnssFixOk: (flags & 0x01) !== 0,
      diffSoln: (flags & 0x02) !== 0,
      wknSet: (flags & 0x04) !== 0,
      towSet: (flags & 0x08) !== 0,
      ecefX: dv.getInt32(12, true) * 0.01,
      ecefY: dv.getInt32(16, true) * 0.01,
      ecefZ: dv.getInt32(20, true) * 0.01,
      pAcc: dv.getUint32(24, true) * 0.01,
      ecefVX: dv.getInt32(28, true) * 0.01,
      ecefVY: dv.getInt32(32, true) * 0.01,
      ecefVZ: dv.getInt32(36, true) * 0.01,
      sAcc: dv.getUint32(40, true) * 0.01,
      pDop: dv.getUint16(44, true) * 0.01,
      numSV: p[47]
    };
  }

  function decodeNavVelned(p) {
    if (p.length < 36) return null;
    const dv = viewOf(p);
    const velN = dv.getInt32(4, true) * 0.01;
    const velE = dv.getInt32(8, true) * 0.01;
    const velD = dv.getInt32(12, true) * 0.01;
    const speed3D = dv.getUint32(16, true) * 0.01;
    const gSpeed = dv.getUint32(20, true) * 0.01;
    const headingRaw = dv.getInt32(24, true) * 1e-5;
    return {
      iTOW: dv.getUint32(0, true),
      velN,
      velE,
      velD,
      velU: -velD,
      speed3D,
      speed2D: gSpeed,
      heading: ((headingRaw % 360) + 360) % 360,
      sAcc: dv.getUint32(28, true) * 0.01,
      cAcc: dv.getUint32(32, true) * 1e-5
    };
  }

  function decodeNavTimels(p) {
    if (p.length < 24) return null;
    const dv = viewOf(p);
    const valid = p[23];
    const srcCurrMap = { 0: "default", 1: "derived", 2: "GPS", 3: "SBAS", 4: "BeiDou", 5: "Galileo", 6: "Aided", 7: "Configured", 8: "NavIC", 255: "unknown" };
    const srcCurr = p[8];
    return {
      iTOW: dv.getUint32(0, true),
      version: p[4],
      srcOfCurrLs: srcCurr,
      srcOfCurrLsName: srcCurrMap[srcCurr] || `src_${srcCurr}`,
      currLs: dv.getInt8(9),
      srcOfLsChange: p[10],
      lsChange: dv.getInt8(11),
      timeToLsEvent: dv.getInt32(12, true),
      dateOfLsGpsWn: dv.getUint16(16, true),
      dateOfLsGpsDn: dv.getUint16(18, true),
      valid,
      validCurrLs: (valid & 0x01) !== 0,
      validTimeToLsEvent: (valid & 0x02) !== 0
    };
  }

  function decodeNavSbas(p) {
    if (p.length < 12) return null;
    const dv = viewOf(p);
    const mode = p[5];
    const modeNames = { 0: "Disabled", 1: "Integrity", 3: "Test" };
    const sys = dv.getInt8(6);
    const sysNames = { "-1": "Unknown", 0: "WAAS", 1: "EGNOS", 2: "MSAS", 3: "GAGAN", 16: "GPS" };
    const service = p[7];
    const cnt = p[8];
    const svs = [];
    for (let i = 0; i < cnt && 12 + (i + 1) * 12 <= p.length; i += 1) {
      const off = 12 + i * 12;
      svs.push({
        svid: p[off],
        flags: p[off + 1],
        udre: p[off + 2],
        svSys: p[off + 3],
        svService: p[off + 4],
        prcCm: dv.getInt16(off + 6, true),
        icCm: dv.getInt16(off + 10, true)
      });
    }
    return {
      iTOW: dv.getUint32(0, true),
      geo: p[4],
      mode,
      modeName: modeNames[mode] || `mode_${mode}`,
      sys,
      sysName: sysNames[String(sys)] || `sys_${sys}`,
      service,
      svcRanging: (service & 0x01) !== 0,
      svcCorrections: (service & 0x02) !== 0,
      svcIntegrity: (service & 0x04) !== 0,
      svcTest: (service & 0x08) !== 0,
      cnt,
      svs
    };
  }

  function decodeMonVer(p) {
    if (p.length < 40) return null;
    const swVersion = trimAsciiZ(p.subarray(0, 30));
    const hwVersion = trimAsciiZ(p.subarray(30, 40));
    const extensions = [];
    for (let off = 40; off + 30 <= p.length; off += 30) {
      const ext = trimAsciiZ(p.subarray(off, off + 30));
      if (ext) extensions.push(ext);
    }
    let fwVersion = "";
    let protVersion = "";
    let protVersionNum = null;
    let mod = "";
    let romBase = "";
    for (const ext of extensions) {
      if (ext.startsWith("FWVER=")) fwVersion = ext.slice(6).trim();
      else if (ext.startsWith("PROTVER=")) {
        protVersion = ext.slice(8).trim();
        const parsed = parseFloat(protVersion);
        if (Number.isFinite(parsed)) protVersionNum = parsed;
      } else if (ext.startsWith("MOD=")) {
        mod = ext.slice(4).trim();
      } else if (ext.startsWith("ROM BASE")) {
        romBase = ext.trim();
      }
    }
    const supportsValCfg = protVersionNum !== null ? protVersionNum >= 27.0 : null;
    const identText = [mod, hwVersion, swVersion, ...extensions].filter(Boolean).join(" ");
    const isTimingLegacy = /\b(LEA|NEO|MAX|ZED)-[678]T\b|\bM8T\b|\bM8F\b|\bTIM[-_ ]?8\b/i.test(identText);
    const isM8pOrF9 = /\b(M8P|ZED-F9|NEO-F9|M9)\b/i.test(identText);
    return {
      swVersion,
      hwVersion,
      extensions,
      fwVersion,
      protVersion,
      protVersionNum,
      mod,
      romBase,
      supportsValCfg,
      isTimingLegacy: isTimingLegacy && !isM8pOrF9
    };
  }

  function decodeMonIo(p) {
    if (p.length < 20) return null;
    const dv = viewOf(p);
    const ports = [];
    for (let off = 0; off + 20 <= p.length; off += 20) {
      ports.push({
        rxBytes: dv.getUint32(off, true),
        txBytes: dv.getUint32(off + 4, true),
        parityErrs: dv.getUint16(off + 8, true),
        framingErrs: dv.getUint16(off + 10, true),
        overrunErrs: dv.getUint16(off + 12, true),
        breakCond: dv.getUint16(off + 14, true),
        rxBusy: p[off + 16] !== 0,
        txBusy: p[off + 17] !== 0
      });
    }
    return { ports };
  }

  function decodeMonMsgpp(p) {
    if (p.length < 120) return null;
    const dv = viewOf(p);
    const ports = [];
    const skipped = [];
    for (let port = 0; port < 6; port += 1) {
      const counts = [];
      for (let proto = 0; proto < 8; proto += 1) {
        counts.push(dv.getUint16((port * 8 + proto) * 2, true));
      }
      ports.push({
        ubx: counts[0],
        nmea: counts[1],
        rtcm2: counts[2],
        rtcm3: counts[5],
        counts
      });
      skipped.push(dv.getUint32(96 + port * 4, true));
    }
    return { ports, skipped };
  }

  function decodeMonHw(p) {
    if (p.length < 56) return null;
    const dv = viewOf(p);
    const noisePerMS = dv.getUint16(16, true);
    const agcCnt = dv.getUint16(18, true);
    const aStatus = p[20];
    const aPower = p[21];
    const flags = p[22];
    const jamInd = p[45];
    const jammingState = (flags >> 2) & 0x03;
    return {
      source: "MON-HW",
      noisePerMS,
      agcCnt,
      agcPct: Number(((agcCnt / 8191) * 100).toFixed(1)),
      aStatus,
      aStatusName: decodeAntennaStatusName(aStatus),
      aPower,
      aPowerName: decodeAntennaPowerName(aPower),
      flags,
      rtcCalib: (flags & 0x01) !== 0,
      safeBoot: (flags & 0x02) !== 0,
      jammingState,
      jammingStateName: decodeJammingStateName(jammingState),
      jamInd
    };
  }

  function decodeMonHw2(p) {
    if (p.length < 28) return null;
    const dv = viewOf(p);
    const cfgSrc = p[4];
    const cfgMap = { 114: "ROM", 111: "OTP", 112: "Pins", 102: "Flash" };
    return {
      ofsI: dv.getInt8(0),
      magI: p[1],
      ofsQ: dv.getInt8(2),
      magQ: p[3],
      cfgSource: cfgSrc,
      cfgSourceName: cfgMap[cfgSrc] || String.fromCharCode(cfgSrc || 63),
      lowLevCfg: dv.getUint32(8, true),
      postStatus: dv.getUint32(20, true)
    };
  }

  function decodeMonRxbuf(p) {
    if (p.length < 24) return null;
    const dv = viewOf(p);
    const pending = [];
    const usage = [];
    const peakUsage = [];
    for (let i = 0; i < 6; i += 1) {
      pending.push(dv.getUint16(i * 2, true));
      usage.push(p[12 + i]);
      peakUsage.push(p[18 + i]);
    }
    return { pending, usage, peakUsage };
  }

  function decodeMonTxbuf(p) {
    if (p.length < 28) return null;
    const dv = viewOf(p);
    const pending = [];
    const usage = [];
    const peakUsage = [];
    for (let i = 0; i < 6; i += 1) {
      pending.push(dv.getUint16(i * 2, true));
      usage.push(p[12 + i]);
      peakUsage.push(p[18 + i]);
    }
    const errors = p[26];
    return {
      pending,
      usage,
      peakUsage,
      tUsage: p[24],
      tPeakUsage: p[25],
      errors,
      limitMask: errors & 0x3f,
      memError: (errors & 0x40) !== 0,
      allocError: (errors & 0x80) !== 0
    };
  }

  function decodeMonRf(p) {
    if (p.length < 4) return null;
    const version = p[0];
    const nBlocks = p[1];
    const blocks = [];
    for (let i = 0; i < nBlocks && 4 + (i + 1) * 24 <= p.length; i += 1) {
      const off = 4 + i * 24;
      const dv = viewOf(p.subarray(off, off + 24));
      const blockId = p[off];
      const flags = p[off + 1];
      const aStatus = p[off + 2];
      const aPower = p[off + 3];
      const noisePerMS = dv.getUint16(12, true);
      const agcCnt = dv.getUint16(14, true);
      const jamInd = p[off + 16];
      const jammingState = flags & 0x03;
      blocks.push({
        blockId,
        flags,
        jammingState,
        jammingStateName: decodeJammingStateName(jammingState),
        aStatus,
        aStatusName: decodeAntennaStatusName(aStatus),
        aPower,
        aPowerName: decodeAntennaPowerName(aPower),
        noisePerMS,
        agcCnt,
        agcPct: Number(((agcCnt / 8191) * 100).toFixed(1)),
        jamInd
      });
    }
    const primary = blocks[0] || null;
    return {
      source: "MON-RF",
      version,
      nBlocks,
      blocks,
      aStatus: primary ? primary.aStatus : 1,
      aStatusName: primary ? primary.aStatusName : "DONTKNOW",
      aPower: primary ? primary.aPower : 2,
      aPowerName: primary ? primary.aPowerName : "DONTKNOW",
      noisePerMS: primary ? primary.noisePerMS : null,
      agcCnt: primary ? primary.agcCnt : null,
      agcPct: primary ? primary.agcPct : null,
      jamInd: primary ? primary.jamInd : null,
      jammingState: primary ? primary.jammingState : 0,
      jammingStateName: primary ? primary.jammingStateName : "Unknown"
    };
  }

  function decodeCfgPrt(p) {
    if (p.length < 20) return null;
    const dv = viewOf(p);
    const mode = dv.getUint32(4, true);
    const framing = decodeUartModeWord(mode);
    return {
      portId: p[0],
      txReady: dv.getUint16(2, true),
      mode,
      ...framing,
      baudRate: dv.getUint32(8, true),
      inProtoMask: dv.getUint16(12, true),
      outProtoMask: dv.getUint16(14, true),
      flags: dv.getUint16(16, true),
      raw20: new Uint8Array(p.subarray(0, 20))
    };
  }

  function decodeCfgMsg(p) {
    if (p.length < 3) return null;
    const rates = [];
    for (let i = 2; i < p.length && i < 8; i += 1) {
      rates.push(p[i]);
    }
    const key = `${S.hexByte(p[0])}:${S.hexByte(p[1])}`;
    return {
      targetCls: p[0],
      targetId: p[1],
      targetKey: key,
      rates,
      rate: rates.length >= 2 ? rates[1] : rates[0] // UART1 index=1 when 8B, else single rate
    };
  }

  function decodeCfgInf(p) {
    if (p.length < 10) return null;
    const blocks = [];
    for (let off = 0; off + 10 <= p.length; off += 10) {
      const protocolId = p[off];
      const masks = [];
      for (let i = 0; i < 6; i += 1) {
        masks.push(p[off + 4 + i]);
      }
      blocks.push({ protocolId, masks });
    }
    const first = blocks[0];
    return {
      protocolId: first.protocolId,
      masks: first.masks.slice(),
      blocks
    };
  }

  function decodeCfgRate(p) {
    if (p.length < 6) return null;
    const dv = viewOf(p);
    return {
      measRateMs: dv.getUint16(0, true),
      navRate: dv.getUint16(2, true),
      timeRef: dv.getUint16(4, true)
    };
  }

  function decodeCfgGnss(p) {
    if (p.length < 4) return null;
    const dv = viewOf(p);
    const numBlocks = p[3];
    const blocks = [];
    for (let i = 0; i < numBlocks && 4 + (i + 1) * 8 <= p.length; i += 1) {
      const off = 4 + i * 8;
      const flags = dv.getUint32(off + 4, true);
      blocks.push({
        gnssId: p[off],
        name: mapGnssIdToSystem(p[off]),
        resTrkCh: p[off + 1],
        maxTrkCh: p[off + 2],
        rawFlags: flags,
        enable: (flags & 0x01) !== 0,
        sigCfgMask: (flags >> 16) & 0xff
      });
    }
    return {
      msgVer: p[0],
      numTrkChHw: p[1],
      numTrkChUse: p[2],
      numConfigBlocks: numBlocks,
      blocks
    };
  }

  function decodeCfgTp5(p) {
    if (p.length < 32) return null;
    const dv = viewOf(p);
    const flags = dv.getUint32(28, true);
    return {
      tpIdx: p[0],
      version: p[1],
      antCableDelayNs: dv.getInt16(4, true),
      rfGroupDelayNs: dv.getInt16(6, true),
      freqPeriod: dv.getUint32(8, true),
      freqPeriodLock: dv.getUint32(12, true),
      pulseLenRatio: dv.getUint32(16, true),
      pulseLenRatioLock: dv.getUint32(20, true),
      userConfigDelayNs: dv.getInt32(24, true),
      flags,
      active: (flags & 0x01) !== 0,
      lockGnssFreq: (flags & 0x02) !== 0,
      lockedOtherSet: (flags & 0x04) !== 0,
      isFreq: (flags & 0x08) !== 0,
      isLength: (flags & 0x10) !== 0,
      alignToTow: (flags & 0x20) !== 0,
      polarity: (flags & 0x40) !== 0 ? 1 : 0,
      gridUtcGnss: (flags >> 7) & 0x0f,
      syncMode: (flags >> 11) & 0x07
    };
  }

  function decodeCfgTmode2(p) {
    if (p.length < 28) return null;
    const dv = viewOf(p);
    const flags = dv.getUint16(2, true);
    const isLla = (flags & 0x01) !== 0;
    const v1 = dv.getInt32(4, true);
    const v2 = dv.getInt32(8, true);
    const v3 = dv.getInt32(12, true);
    return {
      mode: p[0],
      isLla,
      ecefXM: isLla ? null : v1 * 0.01,
      ecefYM: isLla ? null : v2 * 0.01,
      ecefZM: isLla ? null : v3 * 0.01,
      latDeg: isLla ? v1 * 1e-7 : null,
      lonDeg: isLla ? v2 * 1e-7 : null,
      altM: isLla ? v3 * 0.01 : null,
      fixedPosAccMm: dv.getUint32(16, true),
      svinMinDurS: dv.getUint32(20, true),
      svinAccLimitMm: dv.getUint32(24, true)
    };
  }

  function decodeCfgTmode3(p) {
    if (p.length < 40) return null;
    const dv = viewOf(p);
    const flags = dv.getUint16(2, true);
    const mode = flags & 0xff;
    const isLla = (flags & 0x0100) !== 0;
    const v1 = dv.getInt32(4, true);
    const v2 = dv.getInt32(8, true);
    const v3 = dv.getInt32(12, true);
    const hp1 = dv.getInt8(16);
    const hp2 = dv.getInt8(17);
    const hp3 = dv.getInt8(18);
    return {
      version: p[0],
      mode,
      isLla,
      ecefXM: isLla ? null : v1 * 0.01 + hp1 * 0.0001,
      ecefYM: isLla ? null : v2 * 0.01 + hp2 * 0.0001,
      ecefZM: isLla ? null : v3 * 0.01 + hp3 * 0.0001,
      latDeg: isLla ? v1 * 1e-7 + hp1 * 1e-9 : null,
      lonDeg: isLla ? v2 * 1e-7 + hp2 * 1e-9 : null,
      altM: isLla ? v3 * 0.01 + hp3 * 0.0001 : null,
      fixedPosAccMm: dv.getUint32(20, true) * 0.1,
      svinMinDurS: dv.getUint32(24, true),
      svinAccLimitMm: dv.getUint32(28, true) * 0.1
    };
  }

  function decodeCfgNav5(p) {
    if (p.length < 36) return null;
    const dv = viewOf(p);
    return {
      mask: dv.getUint16(0, true),
      dynModel: p[2],
      fixMode: p[3],
      fixedAltM: dv.getInt32(4, true) * 0.01,
      minElevDeg: dv.getInt8(12),
      drLimit: p[13],
      pDop: dv.getUint16(14, true) * 0.1,
      tDop: dv.getUint16(16, true) * 0.1,
      pAccM: dv.getUint16(18, true),
      tAccM: dv.getUint16(20, true),
      staticHoldThreshCmS: p[22],
      dgnssTimeout: p[23],
      cnoThreshNumSVs: p[24],
      cnoThreshDbHz: p[25],
      staticHoldMaxDistM: dv.getUint16(28, true),
      utcStandard: p[30]
    };
  }

  function decodeCfgNavx5(p) {
    if (p.length < 40) return null;
    const dv = viewOf(p);
    const mask1 = dv.getUint16(2, true);
    const mask2 = dv.getUint32(4, true);
    return {
      version: dv.getUint16(0, true),
      mask1,
      mask2,
      minSVs: p[10],
      maxSVs: p[11],
      minCNO: p[12],
      iniFix3D: p[14] !== 0,
      ackAiding: p[17] !== 0,
      wknRollover: dv.getUint16(18, true),
      sigAttenCompMode: p[20],
      usePPP: p[26] !== 0,
      aopCfg: p[27],
      useAOP: (p[27] & 0x01) !== 0,
      aopOrbMaxErr: dv.getUint16(30, true),
      useAdr: p[39] !== 0
    };
  }

  function decodeCfgSbas(p) {
    if (p.length < 8) return null;
    const dv = viewOf(p);
    return {
      enabled: (p[0] & 0x01) !== 0,
      usage: p[1],
      maxSbas: p[2],
      scanmode2: p[3],
      scanmode1: dv.getUint32(4, true)
    };
  }

  function decodeCfgNmea(p) {
    if (p.length < 4) return null;
    return {
      filter: p[0],
      nmeaVersion: p[1],
      numSV: p[2],
      flags: p[3]
    };
  }

  function decodeCfgAnt(p) {
    if (p.length < 4) return null;
    const dv = viewOf(p);
    const flags = dv.getUint16(0, true);
    const pins = dv.getUint16(2, true);
    return {
      flags,
      pins,
      svcs: (flags & 0x0001) !== 0,
      scd: (flags & 0x0002) !== 0,
      ocd: (flags & 0x0004) !== 0,
      pdwnOnScd: (flags & 0x0008) !== 0,
      recovery: (flags & 0x0010) !== 0,
      pinSwitch: pins & 0x1f,
      pinScd: (pins >> 5) & 0x1f,
      pinOcd: (pins >> 10) & 0x1f,
      reconfig: (pins & 0x8000) !== 0
    };
  }

  function decodeCfgItfm(p) {
    if (p.length < 8) return null;
    const dv = viewOf(p);
    const config = dv.getUint32(0, true);
    const config2 = dv.getUint32(4, true);
    const antSetting = (config2 >> 12) & 0x03;
    const antNames = ["Unknown", "Passive", "Active"];
    return {
      config,
      config2,
      bbThreshold: config & 0x0f,
      cwThreshold: (config >> 4) & 0x1f,
      algorithmBits: (config >>> 9) & 0x3fffff,
      enable: (config & 0x80000000) !== 0,
      generalBits: config2 & 0x0fff,
      antSetting,
      antSettingName: antNames[antSetting] || `Ant_${antSetting}`,
      enable2: (config2 & 0x4000) !== 0
    };
  }

  function decodeInfMessage(id, p) {
    const levels = { 0x00: "ERROR", 0x01: "WARNING", 0x02: "NOTICE", 0x03: "TEST", 0x04: "DEBUG" };
    const text = p && p.length > 0 ? trimAsciiZ(p) : "";
    return {
      level: levels[id] || `INF_${S.hexByte(id)}`,
      levelId: id,
      text
    };
  }

  function decodeCfgValget(p) {
    if (p.length < 4) return null;
    const dv = viewOf(p);
    const version = p[0];
    const layer = p[1];
    const position = dv.getUint16(2, true);
    const items = [];
    const byKey = {};
    let off = 4;
    while (off + 4 <= p.length) {
      const keyId = dv.getUint32(off, true);
      off += 4;
      const byteLen = getValKeyByteSize(keyId);
      if (byteLen === 0 || off + byteLen > p.length) break;
      const meta = resolveValKey(keyId);
      const t = meta?.type || "";
      let value = 0;
      if (byteLen === 1) {
        if (t === "L") value = p[off] !== 0;
        else if (t === "I1") value = dv.getInt8(off);
        else value = p[off];
      } else if (byteLen === 2) {
        value = t === "I2" ? dv.getInt16(off, true) : dv.getUint16(off, true);
      } else if (byteLen === 4) {
        if (t === "R4") value = dv.getFloat32(off, true);
        else if (t === "I4") value = dv.getInt32(off, true);
        else value = dv.getUint32(off, true);
      } else if (byteLen === 8) {
        if (t === "R8") value = dv.getFloat64(off, true);
        else value = Number(t === "I8" ? dv.getBigInt64(off, true) : dv.getBigUint64(off, true));
      }
      off += byteLen;
      items.push({ id: keyId, name: meta.name, type: t, value });
      byKey[meta.name] = value;
    }
    return { version, layer, position, items, byKey };
  }

  function decodeBinaryFrame(frame) {
    if (!frame || !frame.ok || frame.protocol !== "UBX") {
      return null;
    }
    const cls = frame.cls;
    const id = frame.id;
    const p = frame.payload || new Uint8Array(0);
    const key = `${S.hexByte(cls)}:${S.hexByte(id)}`;
    let type = MESSAGE_NAMES[key] || `UBX-${key}`;
    let data = null;

    if (cls === CLASS_ACK && (id === 0x00 || id === 0x01) && p.length >= 2) {
      type = id === 0x01 ? "ACK-ACK" : "ACK-NAK";
      data = { ack: id === 0x01, clsId: p[0], msgId: p[1], targetKey: `${S.hexByte(p[0])}:${S.hexByte(p[1])}` };
    } else if (cls === CLASS_NAV) {
      if (id === 0x07) data = decodeNavPvt(p);
      else if (id === 0x06) data = decodeNavSol(p);
      else if (id === 0x03) data = decodeNavStatus(p);
      else if (id === 0x12) data = decodeNavVelned(p);
      else if (id === 0x35) data = decodeNavSat(p);
      else if (id === 0x30) data = decodeNavSvinfo(p);
      else if (id === 0x02) data = decodeNavPosllh(p);
      else if (id === 0x01) data = decodeNavPosecef(p);
      else if (id === 0x11) data = decodeNavVelecef(p);
      else if (id === 0x04) data = decodeNavDop(p);
      else if (id === 0x22) data = decodeNavClock(p);
      else if (id === 0x20) data = decodeNavTimeGps(p);
      else if (id === 0x21) data = decodeNavTimeUtc(p);
      else if (id === 0x26) data = decodeNavTimels(p);
      else if (id === 0x32) data = decodeNavSbas(p);
      else if (id === 0x3b) data = decodeNavSvin(p);
    } else if (cls === CLASS_TIM) {
      if (id === 0x01) data = decodeTimTp(p);
      else if (id === 0x03) data = decodeTimTm2(p);
      else if (id === 0x04) data = decodeTimSvin(p);
      else if (id === 0x06) data = decodeTimVrfy(p);
      else if (id === 0x12) data = decodeTimTos(p);
      else if (id === 0x16) data = decodeTimFchg(p);
    } else if (cls === CLASS_MON) {
      if (id === 0x02) data = decodeMonIo(p);
      else if (id === 0x04) data = decodeMonVer(p);
      else if (id === 0x06) data = decodeMonMsgpp(p);
      else if (id === 0x07) data = decodeMonRxbuf(p);
      else if (id === 0x08) data = decodeMonTxbuf(p);
      else if (id === 0x09) data = decodeMonHw(p);
      else if (id === 0x0b) data = decodeMonHw2(p);
      else if (id === 0x38) data = decodeMonRf(p);
    } else if (cls === CLASS_INF && id >= 0x00 && id <= 0x04) {
      data = decodeInfMessage(id, p);
    } else if (cls === CLASS_CFG) {
      if (id === 0x00) data = decodeCfgPrt(p);
      else if (id === 0x01) data = decodeCfgMsg(p);
      else if (id === 0x02) data = decodeCfgInf(p);
      else if (id === 0x08) data = decodeCfgRate(p);
      else if (id === 0x13) data = decodeCfgAnt(p);
      else if (id === 0x39) data = decodeCfgItfm(p);
      else if (id === 0x3e) data = decodeCfgGnss(p);
      else if (id === 0x31) data = decodeCfgTp5(p);
      else if (id === 0x3d) data = decodeCfgTmode2(p);
      else if (id === 0x71) data = decodeCfgTmode3(p);
      else if (id === 0x23) data = decodeCfgNavx5(p);
      else if (id === 0x24) data = decodeCfgNav5(p);
      else if (id === 0x16) data = decodeCfgSbas(p);
      else if (id === 0x17) data = decodeCfgNmea(p);
      else if (id === 0x8b) data = decodeCfgValget(p);
    }

    if (!data) {
      return null;
    }

    return {
      protocol: "UBX",
      cls,
      id,
      key,
      type,
      data,
      receivedAt: frame.receivedAt || new Date()
    };
  }

  global.UbxProtocol = {
    CLASS_NAV,
    CLASS_RXM,
    CLASS_INF,
    CLASS_ACK,
    CLASS_CFG,
    CLASS_MON,
    CLASS_TIM,
    MESSAGE_NAMES,
    UBX_GNSS_NAMES,
    UBX_GNSS_LABELS,
    DYN_MODELS,
    FIX_MODES,
    NMEA_VERSIONS,
    UBX_NAV_MESSAGES,
    UBX_NMEA_MESSAGES,
    VAL_KEYS,
    getValPortSuffix,
    getMsgOutValKey,
    encodePoll,
    encodeMonVerPoll,
    encodeMonIoPoll,
    encodeMonMsgppPoll,
    encodeMonHwPoll,
    encodeMonHw2Poll,
    encodeMonTxbufPoll,
    encodeMonRxbufPoll,
    encodeMonRfPoll,
    encodeCfgPrtPoll,
    encodeCfgPrtSet,
    encodeUartModeWord,
    decodeUartModeWord,
    encodeCfgMsgPoll,
    encodeCfgMsgSet,
    encodeCfgInfPoll,
    encodeCfgInfSet,
    encodeCfgRatePoll,
    encodeCfgRateSet,
    encodeCfgGnssPoll,
    encodeCfgGnssSet,
    encodeCfgTp5Poll,
    encodeCfgTp5Set,
    encodeCfgTmode2Poll,
    encodeCfgTmode2Set,
    encodeCfgTmode3Poll,
    encodeCfgTmode3Set,
    encodeCfgNav5Poll,
    encodeCfgNav5Set,
    encodeCfgNavx5Poll,
    encodeCfgNavx5Set,
    encodeCfgSbasPoll,
    encodeCfgSbasSet,
    encodeCfgNmeaPoll,
    encodeCfgNmeaSet,
    encodeCfgAntPoll,
    encodeCfgAntSet,
    encodeCfgItfmPoll,
    encodeCfgItfmSet,
    CFG_CFG_DEVICE,
    encodeCfgCfgAction,
    encodeCfgRst,
    encodeCfgValget,
    encodeCfgValset,
    encodeCfgValdel,
    decodeBinaryFrame
  };
})(window);
