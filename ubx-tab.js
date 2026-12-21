(function () {
  "use strict";

  const U = window.UbxProtocol;
  const G = window.GnssTracker;
  const S = window.GpsdoStream;
  const UI_PREFS_STORAGE_KEY = "gpsdoUbloxUiPrefs";

  const elements = {
    genSelect: document.getElementById("ubloxGenSelect"),
    valLayerWrap: document.getElementById("ubloxValLayerWrap"),
    valGetLayer: document.getElementById("ubloxValGetLayer"),
    valLayers: document.getElementById("ubloxValLayers"),
    valdelBtn: document.getElementById("ubloxValdelBtn"),
    readBtn: document.getElementById("ubloxReadBtn"),
    saveBbrBtn: document.getElementById("ubloxSaveBbrBtn"),
    saveEepromBtn: document.getElementById("ubloxSaveEepromBtn"),
    saveFlashBtn: document.getElementById("ubloxSaveFlashBtn"),
    loadCfgBtn: document.getElementById("ubloxLoadCfgBtn"),
    clearCfgBtn: document.getElementById("ubloxClearCfgBtn"),
    versionValue: document.getElementById("ubloxVersionValue"),
    fixSummary: document.getElementById("ubloxFixSummary"),
    moduleMeta: document.getElementById("ubloxModuleMeta"),
    protoSummary: document.getElementById("ubloxProtoSummary"),
    portBaud: document.getElementById("ubloxPortBaud"),
    constellationSummary: document.getElementById("ubloxConstellationSummary"),
    constellationDetail: document.getElementById("ubloxConstellationDetail"),
    cmdStatus: document.getElementById("ubloxCmdStatus"),
    cmdDetail: document.getElementById("ubloxCmdDetail"),
    baudWarning: document.getElementById("ubloxBaudWarning"),
    nmeaWarning: document.getElementById("ubloxNmeaWarning"),
    pollTimingBtn: document.getElementById("ubloxPollTimingBtn"),
    pollM8tDiagBtn: document.getElementById("ubloxPollM8tDiagBtn"),
    pollSvinBtn: document.getElementById("ubloxPollSvinBtn"),
    pollRfBtn: document.getElementById("ubloxPollRfBtn"),
    timingStreamState: document.getElementById("ubloxTimingStreamState"),
    clkDriftValue: document.getElementById("ubloxClkDriftValue"),
    clkDriftDetail: document.getElementById("ubloxClkDriftDetail"),
    clkAccValue: document.getElementById("ubloxClkAccValue"),
    clkAccDetail: document.getElementById("ubloxClkAccDetail"),
    tpQerrValue: document.getElementById("ubloxTpQerrValue"),
    tpQerrDetail: document.getElementById("ubloxTpQerrDetail"),
    tm2Value: document.getElementById("ubloxTm2Value"),
    tm2Detail: document.getElementById("ubloxTm2Detail"),
    timeUtcValue: document.getElementById("ubloxTimeUtcValue"),
    timeUtcDetail: document.getElementById("ubloxTimeUtcDetail"),
    svinStateValue: document.getElementById("ubloxSvinStateValue"),
    svinProgressDetail: document.getElementById("ubloxSvinProgressDetail"),
    svinSigmaValue: document.getElementById("ubloxSvinSigmaValue"),
    svinSigmaDetail: document.getElementById("ubloxSvinSigmaDetail"),
    antStateValue: document.getElementById("ubloxAntStateValue"),
    antDetail: document.getElementById("ubloxAntDetail"),
    rfJamValue: document.getElementById("ubloxRfJamValue"),
    rfJamDetail: document.getElementById("ubloxRfJamDetail"),
    timeGpsValue: document.getElementById("ubloxTimeGpsValue"),
    timeGpsDetail: document.getElementById("ubloxTimeGpsDetail"),
    timeLsValue: document.getElementById("ubloxTimeLsValue"),
    timeLsDetail: document.getElementById("ubloxTimeLsDetail"),
    timTosValue: document.getElementById("ubloxTimTosValue"),
    timTosDetail: document.getElementById("ubloxTimTosDetail"),
    timFchgValue: document.getElementById("ubloxTimFchgValue"),
    timFchgDetail: document.getElementById("ubloxTimFchgDetail"),
    hw2Value: document.getElementById("ubloxHw2Value"),
    hw2Detail: document.getElementById("ubloxHw2Detail"),
    bufValue: document.getElementById("ubloxBufValue"),
    bufDetail: document.getElementById("ubloxBufDetail"),
    sbasValue: document.getElementById("ubloxSbasValue"),
    sbasDetail: document.getElementById("ubloxSbasDetail"),
    monIoValue: document.getElementById("ubloxMonIoValue"),
    monIoDetail: document.getElementById("ubloxMonIoDetail"),
    msgppValue: document.getElementById("ubloxMsgppValue"),
    msgppDetail: document.getElementById("ubloxMsgppDetail"),
    trendLimit: document.getElementById("ubloxTrendLimit"),
    trendExportBtn: document.getElementById("ubloxTrendExportBtn"),
    trendClearBtn: document.getElementById("ubloxTrendClearBtn"),
    trendQerrNow: document.getElementById("ubloxTrendQerrNow"),
    trendQerrCanvas: document.getElementById("ubloxTrendQerrCanvas"),
    trendQerrRange: document.getElementById("ubloxTrendQerrRange"),
    trendQerrCount: document.getElementById("ubloxTrendQerrCount"),
    trendClkDNow: document.getElementById("ubloxTrendClkDNow"),
    trendClkDCanvas: document.getElementById("ubloxTrendClkDCanvas"),
    trendClkDRange: document.getElementById("ubloxTrendClkDRange"),
    trendClkDCount: document.getElementById("ubloxTrendClkDCount"),
    trendSvinNow: document.getElementById("ubloxTrendSvinNow"),
    trendSvinCanvas: document.getElementById("ubloxTrendSvinCanvas"),
    trendSvinRange: document.getElementById("ubloxTrendSvinRange"),
    trendSvinCount: document.getElementById("ubloxTrendSvinCount"),
    trendNoiseNow: document.getElementById("ubloxTrendNoiseNow"),
    trendNoiseCanvas: document.getElementById("ubloxTrendNoiseCanvas"),
    trendNoiseRange: document.getElementById("ubloxTrendNoiseRange"),
    trendNoiseCount: document.getElementById("ubloxTrendNoiseCount"),
    trendAgcNow: document.getElementById("ubloxTrendAgcNow"),
    trendAgcCanvas: document.getElementById("ubloxTrendAgcCanvas"),
    trendAgcRange: document.getElementById("ubloxTrendAgcRange"),
    trendAgcCount: document.getElementById("ubloxTrendAgcCount"),
    trendJamNow: document.getElementById("ubloxTrendJamNow"),
    trendJamCanvas: document.getElementById("ubloxTrendJamCanvas"),
    trendJamRange: document.getElementById("ubloxTrendJamRange"),
    trendJamCount: document.getElementById("ubloxTrendJamCount"),
    gnssHwMeta: document.getElementById("ubloxGnssHwMeta"),
    gnssList: document.getElementById("ubloxGnssList"),
    applyGnssBtn: document.getElementById("ubloxApplyGnssBtn"),
    presetGnssTripleBtn: document.getElementById("ubloxPresetGnssTripleBtn"),
    presetGnssDualBtn: document.getElementById("ubloxPresetGnssDualBtn"),
    presetGnssGpsBtn: document.getElementById("ubloxPresetGnssGpsBtn"),
    prtMeta: document.getElementById("ubloxPrtMeta"),
    prtPortId: document.getElementById("ubloxPrtPortId"),
    prtBaudSelect: document.getElementById("ubloxPrtBaudSelect"),
    prtDataBits: document.getElementById("ubloxPrtDataBits"),
    prtParity: document.getElementById("ubloxPrtParity"),
    prtStopBits: document.getElementById("ubloxPrtStopBits"),
    prtModeReadout: document.getElementById("ubloxPrtModeReadout"),
    prtInUbx: document.getElementById("ubloxPrtInUbx"),
    prtInNmea: document.getElementById("ubloxPrtInNmea"),
    prtInRtcm: document.getElementById("ubloxPrtInRtcm"),
    prtOutUbx: document.getElementById("ubloxPrtOutUbx"),
    prtOutNmea: document.getElementById("ubloxPrtOutNmea"),
    prtOutRtcm: document.getElementById("ubloxPrtOutRtcm"),
    portBaudHint: document.getElementById("ubloxPortBaudHint"),
    applyPrtBtn: document.getElementById("ubloxApplyPrtBtn"),
    pollPrtBtn: document.getElementById("ubloxPollPrtBtn"),
    msgGrid: document.getElementById("ubloxMsgGrid"),
    nmeaMsgGrid: document.getElementById("ubloxNmeaMsgGrid"),
    applyMsgBtn: document.getElementById("ubloxApplyMsgBtn"),
    presetGpsdoMsgBtn: document.getElementById("ubloxPresetGpsdoMsgBtn"),
    presetDiagMsgBtn: document.getElementById("ubloxPresetDiagMsgBtn"),
    presetMinMsgBtn: document.getElementById("ubloxPresetMinMsgBtn"),
    rateSelect: document.getElementById("ubloxRateSelect"),
    navRate: document.getElementById("ubloxNavRate"),
    timeRef: document.getElementById("ubloxTimeRef"),
    dynModel: document.getElementById("ubloxDynModel"),
    fixMode: document.getElementById("ubloxFixMode"),
    minElev: document.getElementById("ubloxMinElev"),
    minCno: document.getElementById("ubloxMinCno"),
    maxPdop: document.getElementById("ubloxMaxPdop"),
    staticHold: document.getElementById("ubloxStaticHold"),
    sbasEnabled: document.getElementById("ubloxSbasEnabled"),
    nmeaVersion: document.getElementById("ubloxNmeaVersion"),
    nmeaMaxSv: document.getElementById("ubloxNmeaMaxSv"),
    applyNavRateBtn: document.getElementById("ubloxApplyNavRateBtn"),
    tpMeta: document.getElementById("ubloxTpMeta"),
    tpIdx: document.getElementById("ubloxTpIdx"),
    tpGrid: document.getElementById("ubloxTpGrid"),
    tpPolarity: document.getElementById("ubloxTpPolarity"),
    tpPulseDef: document.getElementById("ubloxTpPulseDef"),
    tpLenDef: document.getElementById("ubloxTpLenDef"),
    tpSyncMode: document.getElementById("ubloxTpSyncMode"),
    tpPeriodUnlockedLabel: document.getElementById("ubloxTpPeriodUnlockedLabel"),
    tpLenUnlockedLabel: document.getElementById("ubloxTpLenUnlockedLabel"),
    tpPeriodLockedLabel: document.getElementById("ubloxTpPeriodLockedLabel"),
    tpLenLockedLabel: document.getElementById("ubloxTpLenLockedLabel"),
    tpPeriodUnlocked: document.getElementById("ubloxTpPeriodUnlocked"),
    tpLenUnlocked: document.getElementById("ubloxTpLenUnlocked"),
    tpPeriodLocked: document.getElementById("ubloxTpPeriodLocked"),
    tpLenLocked: document.getElementById("ubloxTpLenLocked"),
    tpCableDelay: document.getElementById("ubloxTpCableDelay"),
    tpRfDelay: document.getElementById("ubloxTpRfDelay"),
    tpUserDelay: document.getElementById("ubloxTpUserDelay"),
    tpActive: document.getElementById("ubloxTpActive"),
    tpLockGnss: document.getElementById("ubloxTpLockGnss"),
    tpLockedOther: document.getElementById("ubloxTpLockedOther"),
    tpAlignTow: document.getElementById("ubloxTpAlignTow"),
    applyTpBtn: document.getElementById("ubloxApplyTpBtn"),
    presetTp100msBtn: document.getElementById("ubloxPresetTp100msBtn"),
    presetTp500msBtn: document.getElementById("ubloxPresetTp500msBtn"),
    tmodeMode: document.getElementById("ubloxTmodeMode"),
    tmodeLegacyVariant: document.getElementById("ubloxTmodeLegacyVariant"),
    svinMinDur: document.getElementById("ubloxSvinMinDur"),
    svinAccLimitM: document.getElementById("ubloxSvinAccLimitM"),
    tmodePosType: document.getElementById("ubloxTmodePosType"),
    fixedAccM: document.getElementById("ubloxFixedAccM"),
    tmodeEcefFields: document.getElementById("ubloxTmodeEcefFields"),
    fixedX: document.getElementById("ubloxFixedX"),
    fixedY: document.getElementById("ubloxFixedY"),
    fixedZ: document.getElementById("ubloxFixedZ"),
    tmodeLlaFields: document.getElementById("ubloxTmodeLlaFields"),
    fixedLat: document.getElementById("ubloxFixedLat"),
    fixedLon: document.getElementById("ubloxFixedLon"),
    fixedAlt: document.getElementById("ubloxFixedAlt"),
    applyTmodeBtn: document.getElementById("ubloxApplyTmodeBtn"),
    fillCurrentPosBtn: document.getElementById("ubloxFillCurrentPosBtn"),
    fillSvinMeanBtn: document.getElementById("ubloxFillSvinMeanBtn"),
    navx5Meta: document.getElementById("ubloxNavx5Meta"),
    pollNavx5Btn: document.getElementById("ubloxPollNavx5Btn"),
    applyNavx5Btn: document.getElementById("ubloxApplyNavx5Btn"),
    navx5MinSvs: document.getElementById("ubloxNavx5MinSvs"),
    navx5MaxSvs: document.getElementById("ubloxNavx5MaxSvs"),
    navx5MinCno: document.getElementById("ubloxNavx5MinCno"),
    navx5WknRollover: document.getElementById("ubloxNavx5WknRollover"),
    navx5AopMaxErr: document.getElementById("ubloxNavx5AopMaxErr"),
    navx5SigAtten: document.getElementById("ubloxNavx5SigAtten"),
    navx5IniFix3d: document.getElementById("ubloxNavx5IniFix3d"),
    navx5AckAiding: document.getElementById("ubloxNavx5AckAiding"),
    navx5AopEnable: document.getElementById("ubloxNavx5AopEnable"),
    navx5ApplySigAtten: document.getElementById("ubloxNavx5ApplySigAtten"),
    navx5Readout: document.getElementById("ubloxNavx5Readout"),
    antItfmMeta: document.getElementById("ubloxAntItfmMeta"),
    pollAntItfmBtn: document.getElementById("ubloxPollAntItfmBtn"),
    applyAntItfmBtn: document.getElementById("ubloxApplyAntItfmBtn"),
    antSvcs: document.getElementById("ubloxAntSvcs"),
    antScd: document.getElementById("ubloxAntScd"),
    antOcd: document.getElementById("ubloxAntOcd"),
    antPdwn: document.getElementById("ubloxAntPdwn"),
    antRecover: document.getElementById("ubloxAntRecover"),
    antPinsReadout: document.getElementById("ubloxAntPinsReadout"),
    itfmEnable: document.getElementById("ubloxItfmEnable"),
    itfmEnable2: document.getElementById("ubloxItfmEnable2"),
    itfmAntSetting: document.getElementById("ubloxItfmAntSetting"),
    itfmBbThresh: document.getElementById("ubloxItfmBbThresh"),
    itfmCwThresh: document.getElementById("ubloxItfmCwThresh"),
    antennaBadge: document.getElementById("ubloxAntennaBadge"),
    monVerDetailBadge: document.getElementById("ubloxMonVerDetailBadge"),
    queryMonVerBtn: document.getElementById("ubloxQueryMonVerBtn"),
    infProto: document.getElementById("ubloxInfProto"),
    infPort: document.getElementById("ubloxInfPort"),
    infErr: document.getElementById("ubloxInfErr"),
    infWarn: document.getElementById("ubloxInfWarn"),
    infNotice: document.getElementById("ubloxInfNotice"),
    infTest: document.getElementById("ubloxInfTest"),
    infDebug: document.getElementById("ubloxInfDebug"),
    pollCfgInfBtn: document.getElementById("ubloxPollCfgInfBtn"),
    applyCfgInfBtn: document.getElementById("ubloxApplyCfgInfBtn"),
    txtLog: document.getElementById("ubloxTxtLog"),
    rstHotBtn: document.getElementById("ubloxRstHotBtn"),
    rstWarmBtn: document.getElementById("ubloxRstWarmBtn"),
    rstStopGnssBtn: document.getElementById("ubloxRstStopGnssBtn"),
    rstStartGnssBtn: document.getElementById("ubloxRstStartGnssBtn"),
    rstColdBtn: document.getElementById("ubloxRstColdBtn"),
    rstSwBtn: document.getElementById("ubloxRstSwBtn"),
    rstHwBtn: document.getElementById("ubloxRstHwBtn"),
    rstFactoryBtn: document.getElementById("ubloxRstFactoryBtn")
  };

  const tracker = G?.sharedTracker || null;
  const msgRowsByKey = new Map();
  const gnssRowsById = new Map();
  const cardFeedback = new Map();

  document.querySelectorAll("[data-ublox-card-status]").forEach((container) => {
    const key = container.dataset.ubloxCardStatus;
    const badge = container.querySelector(".result");
    const detail = container.querySelector(".summary-subtext");
    if (key && badge && detail) {
      cardFeedback.set(key, { container, badge, detail });
    }
  });

  const armedButtons = new Map();

  const state = {
    connected: false,
    monVer: null,
    valProbeSupported: null,
    cfgPrt: null,
    cfgPrts: {},
    cfgGnss: null,
    cfgRate: null,
    cfgNav5: null,
    cfgNavx5: null,
    cfgSbas: null,
    cfgNmea: null,
    cfgTp5: null,
    cfgTmode2: null,
    cfgTmode3: null,
    cfgAnt: null,
    cfgItfm: null,
    cfgInfByProto: {},
    cfgMsgRates: {},
    cfgMsgRatesFull: {},
    valCache: {},
    unsupportedValKeys: new Set(),
    unsupportedMsgKeys: new Set(),
    unsupportedGnssIds: new Set(),
    msgNoReplyKeys: new Set(),
    monHw: null,
    monHw2: null,
    monIo: null,
    monMsgpp: null,
    monTxbuf: null,
    monRxbuf: null,
    monRf: null,
    lastMonRfAt: 0,
    navTimeGps: null,
    navSbas: null,
    timTos: null,
    timVrfy: null,
    timFchg: null,
    txtLines: [],
    antennaFromTxt: "",
    trendLimit: 180,
    trends: {
      qerr: [],
      clkd: [],
      svin: [],
      noise: [],
      agc: [],
      jam: []
    },
    baudSelectTouched: false,
    pendingAck: null,
    pendingPoll: null,
    activeOpSeq: 0,
    activeOpBusy: false,
    renderTimer: null
  };

  function isConnected() {
    return window.gpsdoSerialIsConnected?.() === true;
  }

  function clampInt(val, min, max, fallback) {
    if (val === null || val === undefined || val === "" || typeof val === "boolean") return fallback;
    if (typeof val === "string" && val.trim() === "") return fallback;
    const n = Math.round(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function clampNum(val, min, max, fallback) {
    if (val === null || val === undefined || val === "" || typeof val === "boolean") return fallback;
    if (typeof val === "string" && val.trim() === "") return fallback;
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function setSelectValue(selectEl, value, suffixLabel) {
    if (!selectEl || value === undefined || value === null || value === "") return;
    const strVal = String(value);
    const hasOption = Array.from(selectEl.options || []).some((opt) => opt.value === strVal);
    if (!hasOption) {
      const opt = document.createElement("option");
      opt.value = strVal;
      opt.textContent = suffixLabel ? `${strVal} · ${suffixLabel}` : strVal;
      selectEl.appendChild(opt);
    }
    selectEl.value = strVal;
  }

  function setCardStatus(cardKey, label, tone, detail) {
    if (!cardKey) return;
    const entry = cardFeedback.get(cardKey);
    if (!entry) return;
    entry.container.hidden = false;
    entry.badge.textContent = label;
    entry.badge.className = `result ${tone || "neutral"}`;
    entry.detail.textContent = detail || "";
  }

  function clearCardStatuses() {
    for (const entry of cardFeedback.values()) {
      entry.container.hidden = true;
      entry.badge.textContent = "";
      entry.badge.className = "result neutral";
      entry.detail.textContent = "";
    }
  }

  function setCommandStatus(label, tone, detail, cardKey) {
    if (elements.cmdStatus) {
      elements.cmdStatus.textContent = label;
      elements.cmdStatus.className = `result ${tone || "neutral"}`;
    }
    if (elements.cmdDetail && detail !== undefined) {
      elements.cmdDetail.textContent = detail;
    }
    if (cardKey) {
      setCardStatus(cardKey, label, tone, detail);
      if (tone === "pass") {
        window.ubloxProfileClearCardMarks?.(cardKey);
      }
    }
  }

  function getGenMode() {
    return String(elements.genSelect?.value || "auto");
  }

  function isValMode() {
    const mode = getGenMode();
    if (mode === "val") return true;
    if (mode === "legacy") return false;
    if (state.monVer?.supportsValCfg === true) return true;
    if (state.monVer?.supportsValCfg === false) return false;
    return state.valProbeSupported === true;
  }

  function getValLayers() {
    const n = Number(elements.valLayers?.value || 7);
    return n === 1 || n === 3 || n === 7 ? n : 7;
  }

  function getValGetLayer() {
    const n = Number(elements.valGetLayer?.value ?? 0);
    return n === 0 || n === 1 || n === 2 || n === 7 ? n : 0;
  }

  function getValLayerLabel(layer) {
    if (layer === 1) return "BBR";
    if (layer === 2) return "Flash";
    if (layer === 7) return "Default";
    return "RAM";
  }

  function updateProtocolModeUi() {
    const valActive = isValMode();
    if (elements.valLayerWrap) {
      elements.valLayerWrap.hidden = !valActive;
    }
    if (elements.tmodeLegacyVariant) {
      elements.tmodeLegacyVariant.disabled = valActive;
    }
    for (const row of gnssRowsById.values()) {
      const unsupportedGnss = valActive
        ? state.unsupportedValKeys.has(row.item.valKey)
        : state.unsupportedGnssIds.has(row.item.id);
      row.row.classList.toggle("unsupported", unsupportedGnss);
      if (row.nameSpan) {
        row.nameSpan.textContent = unsupportedGnss ? `${row.item.name} (n/a)` : row.item.name;
      }
      row.row.title = unsupportedGnss ? `${row.item.name} is not reported/supported by this module` : "";
      if (row.cb) {
        row.cb.disabled = unsupportedGnss;
        if (unsupportedGnss) row.cb.checked = false;
      }
      if (row.resInput) row.resInput.disabled = valActive || unsupportedGnss;
      if (row.maxInput) row.maxInput.disabled = valActive || unsupportedGnss;
      if (row.extraWrap) row.extraWrap.hidden = valActive;
    }
    const selectedPortId = clampInt(elements.prtPortId?.value, 0, 5, 1);
    const portSuffix = U?.getValPortSuffix?.(selectedPortId) || "UART1";
    const isValUsb = valActive && selectedPortId === 3;
    if (elements.prtBaudSelect) elements.prtBaudSelect.disabled = isValUsb;
    if (elements.prtDataBits) elements.prtDataBits.disabled = isValUsb;
    if (elements.prtParity) elements.prtParity.disabled = isValUsb;
    if (elements.prtStopBits) elements.prtStopBits.disabled = isValUsb;

    for (const item of [...(U?.UBX_NAV_MESSAGES || []), ...(U?.UBX_NMEA_MESSAGES || [])]) {
      const row = msgRowsByKey.get(item.key);
      if (!row) continue;
      const portValKey = U?.getMsgOutValKey?.(item, selectedPortId) || item.valKey;
      const unsupportedByMode = valActive
        ? !portValKey
        : (item.cls === 0x0a && item.id === 0x38);
      const unsupportedByModule = valActive
        ? Boolean(portValKey && state.unsupportedValKeys.has(portValKey))
        : state.unsupportedMsgKeys.has(item.key);
      const noReply = !unsupportedByMode && !unsupportedByModule && state.msgNoReplyKeys.has(item.key);
      const isDisabled = unsupportedByMode || unsupportedByModule;

      row.row.classList.toggle("unsupported", isDisabled);
      if (row.descEl) {
        if (unsupportedByMode) {
          row.descEl.textContent = valActive ? `${item.desc} · Classic only` : `${item.desc} · M9+ only`;
        } else if (unsupportedByModule) {
          row.descEl.textContent = `${item.desc} · n/a on module`;
        } else if (noReply) {
          row.descEl.textContent = `${item.desc} · No response`;
        } else {
          row.descEl.textContent = item.desc;
        }
      }
      if (row.cb) {
        row.cb.disabled = isDisabled;
        if (unsupportedByModule) {
          row.cb.checked = false;
          row.row.classList.remove("active");
        }
      }
      if (row.rateInput) row.rateInput.disabled = isDisabled;
    }
    if (elements.gnssHwMeta) {
      const hwCh = state.cfgGnss?.numTrkChHw ? `${state.cfgGnss.numTrkChHw} ch` : "";
      elements.gnssHwMeta.textContent = valActive
        ? "Gen 9/10 · CFG-SIGNAL-*"
        : `Classic CFG-GNSS (06:3E)${hwCh ? ` · ${hwCh}` : ""}`;
    }
    if (elements.prtMeta) {
      elements.prtMeta.textContent = valActive
        ? (isValUsb ? "CFG-USBINPROT/OUTPROT-*" : `CFG-${portSuffix}-* (Key-Value)`)
        : "CFG-PRT (06:00)";
    }
    if (elements.tpMeta) {
      elements.tpMeta.textContent = valActive ? "CFG-TP-* (TP1 Key-Value)" : "CFG-TP5 (06:31)";
    }
    if (elements.antItfmMeta) {
      elements.antItfmMeta.textContent = valActive
        ? "CFG-HW-ANT_CFG_* · CFG-ITFM-* (Key-Value)"
        : "CFG-ANT (06:13) · CFG-ITFM (06:39)";
    }
    if (elements.navx5Meta) {
      elements.navx5Meta.textContent = valActive
        ? "Classic CFG-NAVX5 (06:23) · Gen 9/10 uses CFG-NAVSPG-*"
        : "06:23 · min/max SVs, C/N0, initial 3D fix, rollover & AOP";
    }
    if (elements.navx5Readout) {
      if (state.cfgNavx5) {
        const x = state.cfgNavx5;
        elements.navx5Readout.textContent = `Version: ${x.version} · usePPP: ${x.usePPP ? 1 : 0} · useAdr: ${x.useAdr ? 1 : 0} · mask1=0x${(x.mask1 >>> 0).toString(16).toUpperCase().padStart(4, "0")}`;
      } else {
        elements.navx5Readout.textContent = "Version: -- · usePPP: -- · useAdr: --";
      }
    }
    if (elements.antPinsReadout) {
      if (valActive) {
        elements.antPinsReadout.textContent = "VAL* mode: hardware pins configured via receiver OTP/defaults";
      } else if (state.cfgAnt) {
        const pinsHex = `0x${(state.cfgAnt.pins >>> 0).toString(16).toUpperCase().padStart(4, "0")}`;
        elements.antPinsReadout.textContent = `Pins mask: ${pinsHex} (SW=${state.cfgAnt.pinSwitch}, SCD=${state.cfgAnt.pinScd}, OCD=${state.cfgAnt.pinOcd}) · preserved on write`;
      } else {
        elements.antPinsReadout.textContent = "Pins mask: -- (preserved on write)";
      }
    }
    if (elements.moduleMeta) {
      const pv = state.monVer?.protVersion || "--";
      const modelHint = state.monVer?.isTimingLegacy ? " · Timing (TMODE2)" : "";
      const genTag = valActive ? "Gen 9/10 (CFG-VAL*)" : (getGenMode() === "auto" && !state.monVer ? "Auto (pending MON-VER)" : `Classic (CFG-*)${modelHint}`);
      elements.moduleMeta.textContent = `PROTVER: ${pv} · ${genTag}`;
    }
  }

  function updateButtonsEnabled() {
    const connected = isConnected();
    state.connected = connected;
    const disabled = !connected || state.activeOpBusy;
    const actionButtons = [
      elements.readBtn,
      elements.valdelBtn,
      elements.saveBbrBtn,
      elements.saveEepromBtn,
      elements.saveFlashBtn,
      elements.loadCfgBtn,
      elements.clearCfgBtn,
      elements.pollTimingBtn,
      elements.pollM8tDiagBtn,
      elements.pollSvinBtn,
      elements.pollRfBtn,
      elements.applyGnssBtn,
      elements.presetGnssTripleBtn,
      elements.presetGnssDualBtn,
      elements.presetGnssGpsBtn,
      elements.applyPrtBtn,
      elements.pollPrtBtn,
      elements.applyMsgBtn,
      elements.presetGpsdoMsgBtn,
      elements.presetDiagMsgBtn,
      elements.presetMinMsgBtn,
      elements.applyNavRateBtn,
      elements.applyTpBtn,
      elements.presetTp100msBtn,
      elements.presetTp500msBtn,
      elements.applyTmodeBtn,
      elements.fillCurrentPosBtn,
      elements.fillSvinMeanBtn,
      elements.pollNavx5Btn,
      elements.applyNavx5Btn,
      elements.pollAntItfmBtn,
      elements.applyAntItfmBtn,
      elements.queryMonVerBtn,
      elements.pollCfgInfBtn,
      elements.applyCfgInfBtn,
      elements.rstHotBtn,
      elements.rstWarmBtn,
      elements.rstStopGnssBtn,
      elements.rstStartGnssBtn,
      elements.rstColdBtn,
      elements.rstSwBtn,
      elements.rstHwBtn,
      elements.rstFactoryBtn
    ];
    for (const btn of actionButtons) {
      if (btn) btn.disabled = disabled;
    }
  }

  function resolvePendingAck(result) {
    const pending = state.pendingAck;
    if (!pending) return;
    state.pendingAck = null;
    if (pending.timer !== null) window.clearTimeout(pending.timer);
    pending.resolve(result);
  }

  function resolvePendingPoll(result) {
    const pending = state.pendingPoll;
    if (!pending) return;
    state.pendingPoll = null;
    if (pending.timer !== null) window.clearTimeout(pending.timer);
    if (pending.graceTimer !== null) window.clearTimeout(pending.graceTimer);
    pending.resolve(result);
  }

  function cancelPendingWaiters() {
    resolvePendingAck({ sent: false, acked: null, status: "cancelled" });
    resolvePendingPoll({ sent: false, acked: null, dataReceived: false, status: "cancelled" });
  }

  function beginOperation(cardKey) {
    cancelPendingWaiters();
    state.activeOpSeq += 1;
    state.activeOpBusy = true;
    updateButtonsEnabled();
    const seq = state.activeOpSeq;
    return {
      seq,
      cardKey: cardKey || null,
      isCurrent: () => seq === state.activeOpSeq && isConnected(),
      setStatus: (label, tone, detail) => {
        if (seq === state.activeOpSeq) {
          setCommandStatus(label, tone, detail, cardKey || null);
        }
      },
      finish: () => {
        if (seq === state.activeOpSeq) {
          state.activeOpBusy = false;
          updateButtonsEnabled();
        }
      }
    };
  }

  function sendUbxSetWaitAck(packet, cls, id, description, timeoutMs) {
    if (!isConnected() || !packet) {
      return Promise.resolve({ sent: false, acked: null, status: "disconnected" });
    }
    resolvePendingAck({ sent: false, acked: null, status: "superseded" });
    const targetKey = `${S.hexByte(cls)}:${S.hexByte(id)}`;
    return new Promise((resolve) => {
      const entry = { targetKey, timer: null, resolve };
      state.pendingAck = entry;
      entry.timer = window.setTimeout(() => {
        if (state.pendingAck === entry) {
          resolvePendingAck({ sent: true, acked: null, status: "timeout" });
        }
      }, timeoutMs || 1800);

      window.gpsdoSerialWriteBytes(packet)
        .then(() => {
          window.terminalLogTx?.(
            "TX-UBX",
            `${description} (${targetKey})`,
            S.formatHexBytes(packet)
          );
        })
        .catch((error) => {
          if (state.pendingAck === entry) {
            resolvePendingAck({
              sent: false,
              acked: null,
              status: "tx_error",
              error: error?.message || "Write error"
            });
          }
        });
    });
  }

  function sendUbxPollWait(packet, expectedCls, expectedId, label, options) {
    if (!isConnected() || !packet) {
      return Promise.resolve({ sent: false, acked: null, dataReceived: false, status: "disconnected" });
    }
    resolvePendingPoll({ sent: false, acked: null, dataReceived: false, status: "superseded" });
    const targetKey = `${S.hexByte(expectedCls)}:${S.hexByte(expectedId)}`;
    const timeoutMs = options?.timeoutMs || 1800;
    const matchFn = typeof options?.matchFn === "function" ? options.matchFn : null;
    const expectAck = expectedCls === U.CLASS_CFG;
    return new Promise((resolve) => {
      const entry = {
        targetKey,
        matchFn,
        expectAck,
        acked: null,
        dataReceived: false,
        lastDecoded: null,
        graceTimer: null,
        timer: null,
        resolve
      };
      state.pendingPoll = entry;
      entry.timer = window.setTimeout(() => {
        if (state.pendingPoll === entry) {
          resolvePendingPoll({
            sent: true,
            acked: entry.acked,
            dataReceived: entry.dataReceived,
            decoded: entry.lastDecoded,
            status: entry.dataReceived ? "ok_timeout_ack" : (entry.acked === false ? "nak" : "timeout")
          });
        }
      }, timeoutMs);

      window.gpsdoSerialWriteBytes(packet)
        .then(() => {
          const text = label && label.includes(targetKey) ? label : `${label || U.MESSAGE_NAMES[targetKey] || targetKey} (${targetKey})`;
          window.terminalLogTx?.("TX-UBX", text, S.formatHexBytes(packet));
        })
        .catch((error) => {
          if (state.pendingPoll === entry) {
            resolvePendingPoll({
              sent: false,
              acked: null,
              dataReceived: entry.dataReceived,
              status: "tx_error",
              error: error?.message || "Write error"
            });
          }
        });
    });
  }

  async function sendUbxFireForget(packet, cls, id, description) {
    if (!isConnected() || !packet) return false;
    const targetKey = `${S.hexByte(cls)}:${S.hexByte(id)}`;
    await window.gpsdoSerialWriteBytes(packet);
    window.terminalLogTx?.("TX-UBX", `${description} (${targetKey})`, S.formatHexBytes(packet));
    return true;
  }

  function disarmButton(key) {
    const entry = armedButtons.get(key);
    if (!entry) return;
    if (entry.timer !== null) window.clearTimeout(entry.timer);
    if (entry.btn) {
      entry.btn.textContent = entry.defaultLabel;
      entry.btn.classList.remove("armed");
    }
    armedButtons.delete(key);
  }

  function disarmAllButtons(exceptKey) {
    for (const key of Array.from(armedButtons.keys())) {
      if (key !== exceptKey) disarmButton(key);
    }
  }

  function requireDoubleClickArm(key, btn, armPromptText) {
    if (armedButtons.has(key)) {
      disarmButton(key);
      return true;
    }
    disarmAllButtons(key);
    const defaultLabel = btn.textContent;
    btn.textContent = armPromptText || "Confirm? Click again";
    btn.classList.add("armed");
    const timer = window.setTimeout(() => {
      disarmButton(key);
    }, 3500);
    armedButtons.set(key, { btn, defaultLabel, timer });
    return false;
  }

  // ---- Dynamic list builders ----

  function buildGnssRows() {
    if (!elements.gnssList) return;
    elements.gnssList.innerHTML = "";
    gnssRowsById.clear();
    for (const item of U?.UBX_GNSS_LABELS || []) {
      const row = document.createElement("div");
      row.className = "constellation-row";

      const left = document.createElement("label");
      left.className = "chart-toggle";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = item.id === 0 || item.id === 2 || item.id === 6;
      cb.dataset.ubxGnssId = String(item.id);
      const nameSpan = document.createElement("span");
      nameSpan.className = "constellation-name";
      nameSpan.textContent = item.name;
      left.append(cb, nameSpan);

      const right = document.createElement("div");
      right.className = "ubx-gnss-inputs";

      const resLabel = document.createElement("label");
      resLabel.className = "ubx-gnss-ch-label";
      const resTxt = document.createElement("span");
      resTxt.textContent = "Res";
      const resInput = document.createElement("input");
      resInput.type = "number";
      resInput.min = "0";
      resInput.max = "255";
      resInput.className = "ubx-gnss-ch-input";
      resInput.value = String(item.defaultRes);
      resInput.setAttribute("aria-label", `${item.name} reserved tracking channels`);
      resInput.dataset.ubxResId = String(item.id);
      resLabel.append(resTxt, resInput);

      const maxLabel = document.createElement("label");
      maxLabel.className = "ubx-gnss-ch-label";
      const maxTxt = document.createElement("span");
      maxTxt.textContent = "Max";
      const maxInput = document.createElement("input");
      maxInput.type = "number";
      maxInput.min = "0";
      maxInput.max = "255";
      maxInput.className = "ubx-gnss-ch-input";
      maxInput.value = String(item.defaultMax);
      maxInput.setAttribute("aria-label", `${item.name} max tracking channels`);
      maxInput.dataset.ubxMaxId = String(item.id);
      maxLabel.append(maxTxt, maxInput);

      right.append(resLabel, maxLabel);
      row.append(left, right);
      elements.gnssList.appendChild(row);
      gnssRowsById.set(item.id, { item, row, cb, nameSpan, resInput, maxInput, extraWrap: right });
    }
  }

  function createMsgRow(grid, item, isNmea) {
    const row = document.createElement("div");
    row.className = "msg-item";

    const cbId = `ubloxMsgCb_${item.key.replace(/[^a-zA-Z0-9]/g, "_")}`;
    const labelEl = document.createElement("label");
    labelEl.className = "msg-item-toggle";
    labelEl.setAttribute("for", cbId);

    const title = document.createElement("span");
    title.className = "msg-item-name";
    title.textContent = isNmea ? `NMEA ${item.name} (${item.key})` : `${item.name} (${item.key})`;

    const desc = document.createElement("span");
    desc.className = "msg-item-desc";
    desc.textContent = item.desc;

    labelEl.append(title, desc);

    const controls = document.createElement("div");
    controls.className = "msg-item-controls";

    const rateWrap = document.createElement("div");
    rateWrap.className = "msg-rate-wrap";

    const ratePrefix = document.createElement("span");
    ratePrefix.className = "msg-rate-prefix";
    ratePrefix.setAttribute("aria-hidden", "true");
    ratePrefix.textContent = "/";

    const rateInput = document.createElement("input");
    rateInput.type = "number";
    rateInput.min = "1";
    rateInput.max = "255";
    rateInput.value = String(Math.max(1, item.defaultRate || 1));
    rateInput.className = "msg-rate-input";
    rateInput.setAttribute("aria-label", `${item.name} divider`);
    rateInput.title = "Send every N epochs (1–255)";
    rateInput.dataset.ubxRateKey = item.key;

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = cbId;
    cb.className = "msg-enable-cb";
    cb.checked = item.defaultRate > 0 || item.key === "F0:00" || item.key === "F0:04";
    cb.dataset.ubxMsgKey = item.key;

    rateWrap.append(ratePrefix, rateInput);
    controls.append(rateWrap, cb);
    row.append(labelEl, controls);

    const syncRowClass = () => {
      row.classList.toggle("active", cb.checked);
    };
    cb.addEventListener("change", () => {
      syncRowClass();
      if (cb.checked && clampInt(rateInput.value, 1, 255, 0) < 1) {
        rateInput.value = "1";
      }
      if (item.key === "F0:00" || item.key === "F0:04") renderNmeaWarning();
    });
    rateInput.addEventListener("change", () => {
      rateInput.value = String(clampInt(rateInput.value, 1, 255, 1));
      if (item.key === "F0:00" || item.key === "F0:04") renderNmeaWarning();
    });

    syncRowClass();
    grid.appendChild(row);
    msgRowsByKey.set(item.key, { item, isNmea, row, cb, rateInput, descEl: desc });
  }

  function buildMessageGrids() {
    if (elements.msgGrid) {
      elements.msgGrid.innerHTML = "";
      for (const item of U?.UBX_NAV_MESSAGES || []) {
        createMsgRow(elements.msgGrid, item, false);
      }
    }
    if (elements.nmeaMsgGrid) {
      elements.nmeaMsgGrid.innerHTML = "";
      for (const item of U?.UBX_NMEA_MESSAGES || []) {
        createMsgRow(elements.nmeaMsgGrid, item, true);
      }
    }
  }

  function populateSelectOptions() {
    if (elements.dynModel && U?.DYN_MODELS) {
      elements.dynModel.innerHTML = "";
      for (const opt of U.DYN_MODELS) {
        const el = document.createElement("option");
        el.value = String(opt.value);
        el.textContent = opt.label;
        if (opt.value === 2) el.selected = true;
        elements.dynModel.appendChild(el);
      }
    }
    if (elements.nmeaVersion && U?.NMEA_VERSIONS) {
      elements.nmeaVersion.innerHTML = "";
      for (const opt of U.NMEA_VERSIONS) {
        const el = document.createElement("option");
        el.value = String(opt.value);
        el.textContent = opt.label;
        if (opt.value === 0x41) el.selected = true;
        elements.nmeaVersion.appendChild(el);
      }
    }
  }

  // ---- Framing & Warning helpers ----

  function updatePrtModeReadout() {
    if (!elements.prtModeReadout) return;
    const db = Number(elements.prtDataBits?.value || 8);
    const parity = elements.prtParity?.value || "N";
    const sb = String(elements.prtStopBits?.value || "1");
    const modeWord = U.encodeUartModeWord(db, parity, sb);
    elements.prtModeReadout.textContent = `${db}${parity}${sb} · 0x${modeWord.toString(16).toUpperCase().padStart(4, "0")}`;
  }

  function toggleTmodePosFields() {
    const posType = String(elements.tmodePosType?.value || "ecef");
    const isLla = posType === "lla";
    if (elements.tmodeEcefFields) elements.tmodeEcefFields.hidden = isLla;
    if (elements.tmodeLlaFields) elements.tmodeLlaFields.hidden = !isLla;
  }

  function updateTpUnitLabels() {
    const isFreq = Number(elements.tpPulseDef?.value || 0) === 1;
    const isLength = Number(elements.tpLenDef?.value ?? 1) === 1;
    if (elements.tpPeriodUnlockedLabel) elements.tpPeriodUnlockedLabel.textContent = isFreq ? "Unlocked Frequency (Hz)" : "Unlocked Period (µs)";
    if (elements.tpPeriodLockedLabel) elements.tpPeriodLockedLabel.textContent = isFreq ? "Locked Frequency (Hz)" : "Locked Period (µs)";
    if (elements.tpLenUnlockedLabel) elements.tpLenUnlockedLabel.textContent = isLength ? "Unlocked Length (µs, 0=off)" : "Unlocked Duty (%, 0=off)";
    if (elements.tpLenLockedLabel) elements.tpLenLockedLabel.textContent = isLength ? "Locked Length (µs)" : "Locked Duty (%)";
    if (elements.tpPeriodUnlocked) elements.tpPeriodUnlocked.step = isFreq ? "1" : "1000";
    if (elements.tpPeriodLocked) elements.tpPeriodLocked.step = isFreq ? "1" : "1000";
    if (elements.tpLenUnlocked) {
      elements.tpLenUnlocked.step = isLength ? "1000" : "0.1";
      elements.tpLenUnlocked.max = isLength ? "" : "100";
    }
    if (elements.tpLenLocked) {
      elements.tpLenLocked.step = isLength ? "1000" : "0.1";
      elements.tpLenLocked.max = isLength ? "" : "100";
    }
  }

  function renderNmeaWarning() {
    if (!elements.nmeaWarning) return;
    const outNmeaEnabled = elements.prtOutNmea ? elements.prtOutNmea.checked : true;
    const ggaRow = msgRowsByKey.get("F0:00");
    const rmcRow = msgRowsByKey.get("F0:04");
    const ggaOff = ggaRow ? !ggaRow.cb.checked : false;
    const rmcOff = rmcRow ? !rmcRow.cb.checked : false;
    elements.nmeaWarning.hidden = outNmeaEnabled && !ggaOff && !rmcOff;
  }

  function updateBaudWarningBanner() {
    const portId = state.cfgPrt ? Number(state.cfgPrt.portId) : null;
    const isCfgPrtUart = portId === 1 || portId === 2;
    const selectedPortId = elements.prtPortId ? Number(elements.prtPortId.value) : 1;
    const isSelectedUart = selectedPortId === 1 || selectedPortId === 2;
    S.renderLowBaudWarning({
      bannerEl: elements.baudWarning,
      hintEl: elements.portBaudHint,
      activeBaud: isCfgPrtUart ? state.cfgPrt?.baudRate : null,
      selectedBaud: isSelectedUart ? elements.prtBaudSelect?.value : null,
      showSelectedHint: isCfgPrtUart || state.baudSelectTouched,
      protocolLabel: "UBX"
    });
  }

  // ---- Apply decoded responses to UI ----

  function applyMonVerToState(data) {
    state.monVer = data;
    if (data.supportsValCfg === true) {
      state.valProbeSupported = true;
    }
    if (data.isTimingLegacy && !state.cfgTmode2 && !state.cfgTmode3) {
      setSelectValue(elements.tmodeLegacyVariant, "tmode2");
    } else if (data.mod && /\b(M8P|ZED-F9|NEO-F9|M9)\b/i.test(data.mod) && !state.cfgTmode2 && !state.cfgTmode3) {
      setSelectValue(elements.tmodeLegacyVariant, "tmode3");
    }
    const extSummary = [
      data.mod ? `MOD=${data.mod}` : "",
      data.fwVersion ? `FW=${data.fwVersion}` : "",
      data.protVersion ? `PROTVER=${data.protVersion}` : "",
      data.romBase || ""
    ].filter(Boolean);
    const line = `MON-VER: SW=${data.swVersion || "--"} | HW=${data.hwVersion || "--"}${extSummary.length ? ` | ${extSummary.join(" | ")}` : ""}`;
    appendTxtLine(line, true);
    updateProtocolModeUi();
    scheduleRender();
  }

  function applyCfgPrtToUi(prt, fromModule) {
    state.cfgPrts[prt.portId] = prt;
    state.cfgPrt = prt;
    setSelectValue(elements.prtPortId, prt.portId);
    setSelectValue(elements.prtBaudSelect, prt.baudRate, "custom");
    if (fromModule) state.baudSelectTouched = false;
    setSelectValue(elements.prtDataBits, prt.dataBits);
    setSelectValue(elements.prtParity, prt.parity);
    setSelectValue(elements.prtStopBits, prt.stopBits);
    if (elements.prtInUbx) elements.prtInUbx.checked = (prt.inProtoMask & 0x0001) !== 0;
    if (elements.prtInNmea) elements.prtInNmea.checked = (prt.inProtoMask & 0x0002) !== 0;
    if (elements.prtInRtcm) elements.prtInRtcm.checked = (prt.inProtoMask & 0x0020) !== 0;
    if (elements.prtOutUbx) elements.prtOutUbx.checked = (prt.outProtoMask & 0x0001) !== 0;
    if (elements.prtOutNmea) elements.prtOutNmea.checked = (prt.outProtoMask & 0x0002) !== 0;
    if (elements.prtOutRtcm) elements.prtOutRtcm.checked = (prt.outProtoMask & 0x0020) !== 0;
    updatePrtModeReadout();
    updateBaudWarningBanner();
    renderNmeaWarning();
    if (fromModule) window.ubloxProfileClearCardMarks?.("prt");
    scheduleRender();
  }

  function applyCfgGnssToUi(gnss, fromModule) {
    state.cfgGnss = gnss;
    const byId = new Map((gnss.blocks || []).map((b) => [b.gnssId, b]));
    for (const [id, row] of gnssRowsById.entries()) {
      const blk = byId.get(id);
      if (!blk) {
        state.unsupportedGnssIds.add(id);
        row.cb.checked = false;
        continue;
      }
      state.unsupportedGnssIds.delete(id);
      row.cb.checked = Boolean(blk.enable);
      if (row.resInput) row.resInput.value = String(blk.resTrkCh ?? row.item.defaultRes);
      if (row.maxInput) row.maxInput.value = String(blk.maxTrkCh ?? row.item.defaultMax);
    }
    updateProtocolModeUi();
    if (fromModule) window.ubloxProfileClearCardMarks?.("gnss");
    scheduleRender();
  }

  function getCfgMsgRateForSelectedPort(msg) {
    if (!msg) return 0;
    if (Array.isArray(msg.rates) && msg.rates.length >= 2) {
      const portId = clampInt(elements.prtPortId?.value, 0, msg.rates.length - 1, 1);
      return Number(msg.rates[portId] ?? 0) || 0;
    }
    return Number(msg.rate ?? 0) || 0;
  }

  function refreshMsgRatesForSelectedPort() {
    if (isValMode()) return;
    let updated = false;
    for (const [key, rates] of Object.entries(state.cfgMsgRatesFull)) {
      if (!Array.isArray(rates) || rates.length < 2) continue;
      const portId = clampInt(elements.prtPortId?.value, 0, rates.length - 1, 1);
      const rate = Number(rates[portId] ?? 0) || 0;
      state.cfgMsgRates[key] = rate;
      const row = msgRowsByKey.get(key);
      if (row && !row.cb.disabled) {
        row.cb.checked = rate > 0;
        if (rate > 0) row.rateInput.value = String(rate);
        row.row.classList.toggle("active", rate > 0);
        updated = true;
      }
    }
    if (updated) renderNmeaWarning();
  }

  function applyCfgMsgToUi(msg, fromModule) {
    if (!msg || !msg.targetKey) return;
    if (Array.isArray(msg.rates) && msg.rates.length > 0) {
      state.cfgMsgRatesFull[msg.targetKey] = msg.rates.slice();
    }
    const rate = getCfgMsgRateForSelectedPort(msg);
    state.cfgMsgRates[msg.targetKey] = rate;
    state.unsupportedMsgKeys.delete(msg.targetKey);
    state.msgNoReplyKeys.delete(msg.targetKey);
    const row = msgRowsByKey.get(msg.targetKey);
    if (row) {
      row.cb.checked = rate > 0;
      if (rate > 0) row.rateInput.value = String(rate);
      row.row.classList.toggle("active", rate > 0);
      row.row.title = Array.isArray(msg.rates) && msg.rates.length > 1
        ? `Port rates: ${msg.rates.map((r, idx) => `P${idx}:${r}`).join(", ")}`
        : "";
      renderNmeaWarning();
    }
    if (fromModule) window.ubloxProfileClearCardMarks?.("msg");
  }

  function applyCfgRateToUi(rate) {
    state.cfgRate = rate;
    setSelectValue(elements.rateSelect, rate.measRateMs, "custom");
    if (elements.navRate) elements.navRate.value = String(rate.navRate ?? 1);
    setSelectValue(elements.timeRef, rate.timeRef ?? 1);
  }

  function applyCfgNav5ToUi(nav5) {
    state.cfgNav5 = nav5;
    setSelectValue(elements.dynModel, nav5.dynModel ?? 2);
    setSelectValue(elements.fixMode, nav5.fixMode ?? 3);
    if (elements.minElev) elements.minElev.value = String(nav5.minElevDeg ?? 5);
    if (elements.minCno) elements.minCno.value = String(nav5.cnoThreshDbHz ?? 0);
    if (elements.maxPdop) elements.maxPdop.value = String(Number((nav5.pDop ?? 25).toFixed(1)));
    if (elements.staticHold) elements.staticHold.value = String(nav5.staticHoldThreshCmS ?? 0);
  }

  function applyCfgSbasToUi(sbas) {
    state.cfgSbas = sbas;
    setSelectValue(elements.sbasEnabled, sbas.enabled ? "1" : "0");
  }

  function applyCfgNmeaToUi(nmea) {
    state.cfgNmea = nmea;
    setSelectValue(elements.nmeaVersion, nmea.nmeaVersion ?? 0x41);
    if (elements.nmeaMaxSv) elements.nmeaMaxSv.value = String(nmea.numSV ?? 0);
  }

  function applyCfgTp5ToUi(tp5, fromModule) {
    state.cfgTp5 = tp5;
    const isFreq = Boolean(tp5.isFreq);
    const isLength = tp5.isLength !== false;
    const syncMode = Number(tp5.syncMode ?? 0) === 1 ? 1 : 0;
    setSelectValue(elements.tpIdx, tp5.tpIdx ?? 0);
    setSelectValue(elements.tpGrid, tp5.gridUtcGnss ?? 0);
    setSelectValue(elements.tpPolarity, tp5.polarity ?? 1);
    setSelectValue(elements.tpPulseDef, isFreq ? "1" : "0");
    setSelectValue(elements.tpLenDef, isLength ? "1" : "0");
    setSelectValue(elements.tpSyncMode, String(syncMode));
    updateTpUnitLabels();
    if (elements.tpPeriodUnlocked) elements.tpPeriodUnlocked.value = String(tp5.freqPeriod ?? (isFreq ? 1 : 1000000));
    if (elements.tpPeriodLocked) elements.tpPeriodLocked.value = String(tp5.freqPeriodLock ?? (isFreq ? 1 : 1000000));
    const fmtLen = (raw) => {
      if (isLength) return String(raw ?? 0);
      const pct = (Number(raw ?? 0) / 4294967296) * 100;
      return String(Number(Math.max(0, Math.min(100, pct)).toFixed(4)));
    };
    if (elements.tpLenUnlocked) elements.tpLenUnlocked.value = fmtLen(tp5.pulseLenRatio ?? 0);
    if (elements.tpLenLocked) elements.tpLenLocked.value = fmtLen(tp5.pulseLenRatioLock ?? (isLength ? 100000 : 0x80000000));
    if (elements.tpCableDelay) elements.tpCableDelay.value = String(tp5.antCableDelayNs ?? 0);
    if (elements.tpRfDelay) elements.tpRfDelay.value = String(tp5.rfGroupDelayNs ?? 0);
    if (elements.tpUserDelay) elements.tpUserDelay.value = String(tp5.userConfigDelayNs ?? 0);
    if (elements.tpActive) elements.tpActive.checked = Boolean(tp5.active);
    if (elements.tpLockGnss) elements.tpLockGnss.checked = Boolean(tp5.lockGnssFreq);
    if (elements.tpLockedOther) elements.tpLockedOther.checked = Boolean(tp5.lockedOtherSet);
    if (elements.tpAlignTow) elements.tpAlignTow.checked = Boolean(tp5.alignToTow);
    if (fromModule) window.ubloxProfileClearCardMarks?.("tp");
  }

  function applyCfgTmodeToUi(tmode, variant, fromModule) {
    if (variant === "tmode2") state.cfgTmode2 = tmode;
    else state.cfgTmode3 = tmode;
    setSelectValue(elements.tmodeMode, tmode.mode ?? 0);
    if (variant) setSelectValue(elements.tmodeLegacyVariant, variant);
    if (elements.svinMinDur) elements.svinMinDur.value = String(tmode.svinMinDurS ?? 60);
    if (elements.svinAccLimitM) {
      elements.svinAccLimitM.value = String(Number(((tmode.svinAccLimitMm ?? 2000) / 1000).toFixed(4)));
    }
    if (elements.fixedAccM) {
      elements.fixedAccM.value = String(Number(((tmode.fixedPosAccMm ?? 500) / 1000).toFixed(4)));
    }
    setSelectValue(elements.tmodePosType, tmode.isLla ? "lla" : "ecef");
    toggleTmodePosFields();
    if (tmode.isLla) {
      if (elements.fixedLat && Number.isFinite(tmode.latDeg)) elements.fixedLat.value = Number(tmode.latDeg).toFixed(8);
      if (elements.fixedLon && Number.isFinite(tmode.lonDeg)) elements.fixedLon.value = Number(tmode.lonDeg).toFixed(8);
      if (elements.fixedAlt && Number.isFinite(tmode.altM)) elements.fixedAlt.value = Number(tmode.altM).toFixed(4);
    } else {
      if (elements.fixedX && Number.isFinite(tmode.ecefXM)) elements.fixedX.value = Number(tmode.ecefXM).toFixed(4);
      if (elements.fixedY && Number.isFinite(tmode.ecefYM)) elements.fixedY.value = Number(tmode.ecefYM).toFixed(4);
      if (elements.fixedZ && Number.isFinite(tmode.ecefZM)) elements.fixedZ.value = Number(tmode.ecefZM).toFixed(4);
    }
    if (fromModule) window.ubloxProfileClearCardMarks?.("tmode");
  }

  function applyCfgAntToUi(ant, fromModule) {
    state.cfgAnt = ant;
    if (elements.antSvcs) elements.antSvcs.checked = Boolean(ant.svcs);
    if (elements.antScd) elements.antScd.checked = Boolean(ant.scd);
    if (elements.antOcd) elements.antOcd.checked = Boolean(ant.ocd);
    if (elements.antPdwn) elements.antPdwn.checked = Boolean(ant.pdwnOnScd);
    if (elements.antRecover) elements.antRecover.checked = Boolean(ant.recovery);
    updateProtocolModeUi();
    if (fromModule) window.ubloxProfileClearCardMarks?.("antitfm");
  }

  function applyCfgItfmToUi(itfm, fromModule) {
    state.cfgItfm = itfm;
    if (elements.itfmEnable) elements.itfmEnable.checked = Boolean(itfm.enable);
    if (elements.itfmEnable2) elements.itfmEnable2.checked = Boolean(itfm.enable2);
    if (elements.itfmAntSetting) setSelectValue(elements.itfmAntSetting, itfm.antSetting ?? 0);
    if (elements.itfmBbThresh) elements.itfmBbThresh.value = String(clampInt(itfm.bbThreshold, 0, 15, 3));
    if (elements.itfmCwThresh) elements.itfmCwThresh.value = String(clampInt(itfm.cwThreshold, 0, 31, 15));
    if (fromModule) window.ubloxProfileClearCardMarks?.("antitfm");
  }

  function applyCfgNavx5ToUi(navx5, fromModule) {
    state.cfgNavx5 = navx5;
    if (elements.navx5MinSvs) elements.navx5MinSvs.value = String(clampInt(navx5.minSVs, 0, 255, 0));
    if (elements.navx5MaxSvs) elements.navx5MaxSvs.value = String(clampInt(navx5.maxSVs, 0, 255, 0));
    if (elements.navx5MinCno) elements.navx5MinCno.value = String(clampInt(navx5.minCNO, 0, 63, 0));
    if (elements.navx5WknRollover) elements.navx5WknRollover.value = String(clampInt(navx5.wknRollover, 0, 65535, 0));
    if (elements.navx5AopMaxErr) elements.navx5AopMaxErr.value = String(clampInt(navx5.aopOrbMaxErr, 0, 1000, 0));
    if (elements.navx5SigAtten) elements.navx5SigAtten.value = String(clampInt(navx5.sigAttenCompMode, 0, 255, 0));
    if (elements.navx5IniFix3d) elements.navx5IniFix3d.checked = Boolean(navx5.iniFix3D);
    if (elements.navx5AckAiding) elements.navx5AckAiding.checked = Boolean(navx5.ackAiding);
    if (elements.navx5AopEnable) elements.navx5AopEnable.checked = Boolean(navx5.useAOP);
    updateProtocolModeUi();
    if (fromModule) window.ubloxProfileClearCardMarks?.("navx5");
  }

  function refreshInfCheckboxesForSelection() {
    const protoId = clampInt(elements.infProto?.value, 0, 1, 0);
    const portId = clampInt(elements.infPort?.value, 0, 5, 1);
    const masks = state.cfgInfByProto[protoId];
    if (!Array.isArray(masks)) return;
    const mask = Number(masks[portId] ?? 0) & 0x1f;
    if (elements.infErr) elements.infErr.checked = (mask & 0x01) !== 0;
    if (elements.infWarn) elements.infWarn.checked = (mask & 0x02) !== 0;
    if (elements.infNotice) elements.infNotice.checked = (mask & 0x04) !== 0;
    if (elements.infTest) elements.infTest.checked = (mask & 0x08) !== 0;
    if (elements.infDebug) elements.infDebug.checked = (mask & 0x10) !== 0;
  }

  function applyCfgInfToUi(inf, fromModule) {
    if (!inf) return;
    const blocks = Array.isArray(inf.blocks) && inf.blocks.length > 0
      ? inf.blocks
      : [{ protocolId: inf.protocolId ?? 0, masks: inf.masks || [0, 0, 0, 0, 0, 0] }];
    for (const blk of blocks) {
      if (Number.isFinite(Number(blk.protocolId)) && Array.isArray(blk.masks)) {
        state.cfgInfByProto[Number(blk.protocolId)] = blk.masks.slice(0, 6);
      }
    }
    refreshInfCheckboxesForSelection();
    if (fromModule) window.ubloxProfileClearCardMarks?.("inf");
  }

  function applyValgetToUi(valMap) {
    const incoming = valMap && typeof valMap === "object" ? valMap : {};
    const incomingKeys = Object.keys(incoming);
    if (incomingKeys.length === 0) return;

    Object.assign(state.valCache, incoming);
    const v = state.valCache;
    const hasAny = (names) => names.some((n) => Object.prototype.hasOwnProperty.call(incoming, n));

    const selectedPortId = clampInt(elements.prtPortId?.value, 0, 5, 1);
    const portSuffix = U?.getValPortSuffix?.(selectedPortId) || "UART1";
    const portKeys = portSuffix === "USB"
      ? [
          "CFG-USBINPROT-UBX", "CFG-USBINPROT-NMEA", "CFG-USBINPROT-RTCM3X",
          "CFG-USBOUTPROT-UBX", "CFG-USBOUTPROT-NMEA", "CFG-USBOUTPROT-RTCM3X"
        ]
      : [
          `CFG-${portSuffix}-BAUDRATE`, `CFG-${portSuffix}-DATABITS`, `CFG-${portSuffix}-STOPBITS`, `CFG-${portSuffix}-PARITY`,
          `CFG-${portSuffix}INPROT-UBX`, `CFG-${portSuffix}INPROT-NMEA`, `CFG-${portSuffix}INPROT-RTCM3X`,
          `CFG-${portSuffix}OUTPROT-UBX`, `CFG-${portSuffix}OUTPROT-NMEA`, `CFG-${portSuffix}OUTPROT-RTCM3X`
        ];
    if (hasAny(portKeys)) {
      const dbMap = { 0: 8, 1: 7 };
      const parMap = { 0: "N", 1: "O", 2: "E" };
      const sbMap = { 0: "0.5", 1: "1", 2: "1.5", 3: "2" };
      const inUbx = v[`CFG-${portSuffix}INPROT-UBX`] !== undefined ? Boolean(v[`CFG-${portSuffix}INPROT-UBX`]) : Boolean(elements.prtInUbx?.checked);
      const inNmea = v[`CFG-${portSuffix}INPROT-NMEA`] !== undefined ? Boolean(v[`CFG-${portSuffix}INPROT-NMEA`]) : Boolean(elements.prtInNmea?.checked);
      const inRtcm = v[`CFG-${portSuffix}INPROT-RTCM3X`] !== undefined ? Boolean(v[`CFG-${portSuffix}INPROT-RTCM3X`]) : Boolean(elements.prtInRtcm?.checked);
      const outUbx = v[`CFG-${portSuffix}OUTPROT-UBX`] !== undefined ? Boolean(v[`CFG-${portSuffix}OUTPROT-UBX`]) : Boolean(elements.prtOutUbx?.checked);
      const outNmea = v[`CFG-${portSuffix}OUTPROT-NMEA`] !== undefined ? Boolean(v[`CFG-${portSuffix}OUTPROT-NMEA`]) : Boolean(elements.prtOutNmea?.checked);
      const outRtcm = v[`CFG-${portSuffix}OUTPROT-RTCM3X`] !== undefined ? Boolean(v[`CFG-${portSuffix}OUTPROT-RTCM3X`]) : Boolean(elements.prtOutRtcm?.checked);
      const inMask = (inUbx ? 0x01 : 0) | (inNmea ? 0x02 : 0) | (inRtcm ? 0x20 : 0);
      const outMask = (outUbx ? 0x01 : 0) | (outNmea ? 0x02 : 0) | (outRtcm ? 0x20 : 0);
      applyCfgPrtToUi({
        portId: selectedPortId,
        baudRate: portSuffix === "USB" ? (Number(elements.prtBaudSelect?.value) || 115200) : (v[`CFG-${portSuffix}-BAUDRATE`] ?? (Number(elements.prtBaudSelect?.value) || 115200)),
        dataBits: portSuffix === "USB" ? 8 : (dbMap[v[`CFG-${portSuffix}-DATABITS`]] ?? (Number(elements.prtDataBits?.value) || 8)),
        parity: portSuffix === "USB" ? "N" : (parMap[v[`CFG-${portSuffix}-PARITY`]] ?? (elements.prtParity?.value || "N")),
        stopBits: portSuffix === "USB" ? "1" : (sbMap[v[`CFG-${portSuffix}-STOPBITS`]] ?? (String(elements.prtStopBits?.value || "1"))),
        inProtoMask: inMask,
        outProtoMask: outMask
      }, true);
    }

    // GNSS Signal toggles
    let anySig = false;
    for (const item of U?.UBX_GNSS_LABELS || []) {
      if (Object.prototype.hasOwnProperty.call(incoming, item.valKey)) {
        anySig = true;
        state.unsupportedValKeys.delete(item.valKey);
        state.unsupportedGnssIds.delete(item.id);
        const row = gnssRowsById.get(item.id);
        if (row) {
          row.cb.checked = Boolean(incoming[item.valKey]);
        }
      }
    }
    if (anySig) window.ubloxProfileClearCardMarks?.("gnss");

    // Message rates (for selected port suffix)
    let anyMsg = false;
    for (const item of [...(U?.UBX_NAV_MESSAGES || []), ...(U?.UBX_NMEA_MESSAGES || [])]) {
      const portValKey = U?.getMsgOutValKey?.(item, selectedPortId);
      if (portValKey && Object.prototype.hasOwnProperty.call(incoming, portValKey)) {
        anyMsg = true;
        state.unsupportedValKeys.delete(portValKey);
        applyCfgMsgToUi({ targetKey: item.key, rate: Number(incoming[portValKey]) || 0 }, true);
      }
    }
    if (anyMsg) window.ubloxProfileClearCardMarks?.("msg");

    // Rate & Nav engine & SBAS & NMEA
    let anyNavRate = false;
    if (hasAny(["CFG-RATE-MEAS", "CFG-RATE-NAV", "CFG-RATE-TIMEREF"])) {
      anyNavRate = true;
      applyCfgRateToUi({
        measRateMs: v["CFG-RATE-MEAS"] ?? (Number(elements.rateSelect?.value) || 1000),
        navRate: v["CFG-RATE-NAV"] ?? (Number(elements.navRate?.value) || 1),
        timeRef: v["CFG-RATE-TIMEREF"] ?? (Number(elements.timeRef?.value) || 1)
      });
    }
    if (hasAny(["CFG-NAVSPG-DYNMODEL", "CFG-NAVSPG-FIXMODE", "CFG-NAVSPG-INFIL_MINELEV", "CFG-NAVSPG-INFIL_MINCNO", "CFG-NAVSPG-OUTFIL_PDOP", "CFG-MOT-GNSSSPEED_THRS"])) {
      anyNavRate = true;
      applyCfgNav5ToUi({
        dynModel: v["CFG-NAVSPG-DYNMODEL"] ?? (Number(elements.dynModel?.value) || 2),
        fixMode: v["CFG-NAVSPG-FIXMODE"] ?? (Number(elements.fixMode?.value) || 3),
        minElevDeg: v["CFG-NAVSPG-INFIL_MINELEV"] ?? (Number(elements.minElev?.value) || 5),
        cnoThreshDbHz: v["CFG-NAVSPG-INFIL_MINCNO"] ?? (Number(elements.minCno?.value) || 0),
        pDop: v["CFG-NAVSPG-OUTFIL_PDOP"] !== undefined ? v["CFG-NAVSPG-OUTFIL_PDOP"] * 0.1 : Number(elements.maxPdop?.value || 25),
        staticHoldThreshCmS: v["CFG-MOT-GNSSSPEED_THRS"] !== undefined ? v["CFG-MOT-GNSSSPEED_THRS"] : Number(elements.staticHold?.value || 0)
      });
    }
    if (hasAny(["CFG-SBAS-USE_RANGING", "CFG-SBAS-USE_DIFFCORR", "CFG-SBAS-USE_INTEGRITY", "CFG-SBAS-USE_TESTMODE"])) {
      anyNavRate = true;
      const enabled = Boolean(v["CFG-SBAS-USE_RANGING"] || v["CFG-SBAS-USE_DIFFCORR"] || v["CFG-SBAS-USE_INTEGRITY"]);
      applyCfgSbasToUi({ enabled });
    }
    if (hasAny(["CFG-NMEA-PROTVER", "CFG-NMEA-MAXSVS"])) {
      anyNavRate = true;
      const match = (U?.NMEA_VERSIONS || []).find((n) => n.valEnum === Number(v["CFG-NMEA-PROTVER"]));
      applyCfgNmeaToUi({
        nmeaVersion: match ? match.value : (Number(elements.nmeaVersion?.value) || 0x41),
        numSV: v["CFG-NMEA-MAXSVS"] ?? (Number(elements.nmeaMaxSv?.value) || 0)
      });
    }
    if (anyNavRate) {
      window.ubloxProfileClearCardMarks?.("navrate");
    }

    // TP1
    const tpKeys = [
      "CFG-TP-TP1_ENA", "CFG-TP-SYNC_GNSS_TP1", "CFG-TP-USE_LOCKED_TP1", "CFG-TP-ALIGN_TO_TOW_TP1",
      "CFG-TP-POL_TP1", "CFG-TP-TIMEGRID_TP1", "CFG-TP-PULSE_DEF", "CFG-TP-PULSE_LENGTH_DEF",
      "CFG-TP-PERIOD_TP1", "CFG-TP-PERIOD_LOCK_TP1", "CFG-TP-FREQ_TP1", "CFG-TP-FREQ_LOCK_TP1",
      "CFG-TP-LEN_TP1", "CFG-TP-LEN_LOCK_TP1", "CFG-TP-DUTY_TP1", "CFG-TP-DUTY_LOCK_TP1",
      "CFG-TP-ANT_CABLEDELAY", "CFG-TP-USER_DELAY_TP1"
    ];
    if (hasAny(tpKeys)) {
      const isFreq = v["CFG-TP-PULSE_DEF"] !== undefined
        ? Number(v["CFG-TP-PULSE_DEF"]) === 1
        : Number(elements.tpPulseDef?.value || 0) === 1;
      const isLength = v["CFG-TP-PULSE_LENGTH_DEF"] !== undefined
        ? Number(v["CFG-TP-PULSE_LENGTH_DEF"]) === 1
        : Number(elements.tpLenDef?.value ?? 1) === 1;
      const freqPeriod = isFreq
        ? (v["CFG-TP-FREQ_TP1"] ?? (Number(elements.tpPeriodUnlocked?.value) || 1))
        : (v["CFG-TP-PERIOD_TP1"] ?? (Number(elements.tpPeriodUnlocked?.value) || 1000000));
      const freqPeriodLock = isFreq
        ? (v["CFG-TP-FREQ_LOCK_TP1"] ?? (Number(elements.tpPeriodLocked?.value) || 1))
        : (v["CFG-TP-PERIOD_LOCK_TP1"] ?? (Number(elements.tpPeriodLocked?.value) || 1000000));
      const pulseLenRatio = isLength
        ? (v["CFG-TP-LEN_TP1"] ?? (Number(elements.tpLenUnlocked?.value) || 0))
        : Math.min(0xffffffff, Math.round(((v["CFG-TP-DUTY_TP1"] ?? (Number(elements.tpLenUnlocked?.value) || 0)) / 100) * 4294967296));
      const pulseLenRatioLock = isLength
        ? (v["CFG-TP-LEN_LOCK_TP1"] ?? (Number(elements.tpLenLocked?.value) || 100000))
        : Math.min(0xffffffff, Math.round(((v["CFG-TP-DUTY_LOCK_TP1"] ?? (Number(elements.tpLenLocked?.value) || 50)) / 100) * 4294967296));
      applyCfgTp5ToUi({
        tpIdx: 0,
        gridUtcGnss: v["CFG-TP-TIMEGRID_TP1"] ?? (Number(elements.tpGrid?.value) || 0),
        polarity: v["CFG-TP-POL_TP1"] !== undefined ? (v["CFG-TP-POL_TP1"] ? 1 : 0) : (Number(elements.tpPolarity?.value) || 1),
        isFreq,
        isLength,
        syncMode: Number(elements.tpSyncMode?.value || 0),
        freqPeriod,
        freqPeriodLock,
        pulseLenRatio,
        pulseLenRatioLock,
        antCableDelayNs: v["CFG-TP-ANT_CABLEDELAY"] ?? (Number(elements.tpCableDelay?.value) || 0),
        rfGroupDelayNs: 0,
        userConfigDelayNs: v["CFG-TP-USER_DELAY_TP1"] ?? (Number(elements.tpUserDelay?.value) || 0),
        active: v["CFG-TP-TP1_ENA"] !== undefined ? Boolean(v["CFG-TP-TP1_ENA"]) : Boolean(elements.tpActive?.checked),
        lockGnssFreq: v["CFG-TP-SYNC_GNSS_TP1"] !== undefined ? Boolean(v["CFG-TP-SYNC_GNSS_TP1"]) : Boolean(elements.tpLockGnss?.checked),
        lockedOtherSet: v["CFG-TP-USE_LOCKED_TP1"] !== undefined ? Boolean(v["CFG-TP-USE_LOCKED_TP1"]) : Boolean(elements.tpLockedOther?.checked),
        alignToTow: v["CFG-TP-ALIGN_TO_TOW_TP1"] !== undefined ? Boolean(v["CFG-TP-ALIGN_TO_TOW_TP1"]) : Boolean(elements.tpAlignTow?.checked)
      }, true);
    }

    // TMODE
    const tmodeKeys = Object.keys(incoming).filter((k) => k.startsWith("CFG-TMODE-"));
    if (tmodeKeys.length > 0 && v["CFG-TMODE-MODE"] !== undefined) {
      const isLla = Number(v["CFG-TMODE-POS_TYPE"] || 0) === 1;
      const ex = (v["CFG-TMODE-ECEF_X"] || 0) * 0.01 + (v["CFG-TMODE-ECEF_X_HP"] || 0) * 0.0001;
      const ey = (v["CFG-TMODE-ECEF_Y"] || 0) * 0.01 + (v["CFG-TMODE-ECEF_Y_HP"] || 0) * 0.0001;
      const ez = (v["CFG-TMODE-ECEF_Z"] || 0) * 0.01 + (v["CFG-TMODE-ECEF_Z_HP"] || 0) * 0.0001;
      const lat = (v["CFG-TMODE-LAT"] || 0) * 1e-7 + (v["CFG-TMODE-LAT_HP"] || 0) * 1e-9;
      const lon = (v["CFG-TMODE-LON"] || 0) * 1e-7 + (v["CFG-TMODE-LON_HP"] || 0) * 1e-9;
      const alt = (v["CFG-TMODE-HEIGHT"] || 0) * 0.01 + (v["CFG-TMODE-HEIGHT_HP"] || 0) * 0.0001;
      applyCfgTmodeToUi({
        mode: v["CFG-TMODE-MODE"] ?? 0,
        isLla,
        ecefXM: isLla ? null : ex,
        ecefYM: isLla ? null : ey,
        ecefZM: isLla ? null : ez,
        latDeg: isLla ? lat : null,
        lonDeg: isLla ? lon : null,
        altM: isLla ? alt : null,
        fixedPosAccMm: (v["CFG-TMODE-FIXED_POS_ACC"] ?? 5000) * 0.1,
        svinMinDurS: v["CFG-TMODE-SVIN_MIN_DUR"] ?? 60,
        svinAccLimitMm: (v["CFG-TMODE-SVIN_ACC_LIMIT"] ?? 20000) * 0.1
      }, null, true);
    }

    // Antenna supervisor & ITFM
    const antKeys = [
      "CFG-HW-ANT_CFG_VOLTCTRL", "CFG-HW-ANT_CFG_SHORTDET", "CFG-HW-ANT_CFG_OPENDET",
      "CFG-HW-ANT_CFG_PWRDOWN", "CFG-HW-ANT_CFG_RECOVER"
    ];
    if (hasAny(antKeys)) {
      applyCfgAntToUi({
        svcs: v["CFG-HW-ANT_CFG_VOLTCTRL"] !== undefined ? Boolean(v["CFG-HW-ANT_CFG_VOLTCTRL"]) : Boolean(elements.antSvcs?.checked),
        scd: v["CFG-HW-ANT_CFG_SHORTDET"] !== undefined ? Boolean(v["CFG-HW-ANT_CFG_SHORTDET"]) : Boolean(elements.antScd?.checked),
        ocd: v["CFG-HW-ANT_CFG_OPENDET"] !== undefined ? Boolean(v["CFG-HW-ANT_CFG_OPENDET"]) : Boolean(elements.antOcd?.checked),
        pdwnOnScd: v["CFG-HW-ANT_CFG_PWRDOWN"] !== undefined ? Boolean(v["CFG-HW-ANT_CFG_PWRDOWN"]) : Boolean(elements.antPdwn?.checked),
        recovery: v["CFG-HW-ANT_CFG_RECOVER"] !== undefined ? Boolean(v["CFG-HW-ANT_CFG_RECOVER"]) : Boolean(elements.antRecover?.checked),
        pins: state.cfgAnt?.pins ?? 0x39f0
      }, true);
    }
    const itfmKeys = [
      "CFG-ITFM-ENABLE", "CFG-ITFM-ENABLE_AUX", "CFG-ITFM-ANTSETTING",
      "CFG-ITFM-BBTHRESHOLD", "CFG-ITFM-CWTHRESHOLD"
    ];
    if (hasAny(itfmKeys)) {
      applyCfgItfmToUi({
        enable: v["CFG-ITFM-ENABLE"] !== undefined ? Boolean(v["CFG-ITFM-ENABLE"]) : Boolean(elements.itfmEnable?.checked),
        enable2: v["CFG-ITFM-ENABLE_AUX"] !== undefined ? Boolean(v["CFG-ITFM-ENABLE_AUX"]) : Boolean(elements.itfmEnable2?.checked),
        antSetting: v["CFG-ITFM-ANTSETTING"] ?? Number(elements.itfmAntSetting?.value || 0),
        bbThreshold: v["CFG-ITFM-BBTHRESHOLD"] ?? Number(elements.itfmBbThresh?.value || 3),
        cwThreshold: v["CFG-ITFM-CWTHRESHOLD"] ?? Number(elements.itfmCwThresh?.value || 15)
      }, true);
    }

    scheduleRender();
  }

  // ---- Incoming Frame & NMEA Hooks ----

  function appendTxtLine(line, skipDuplicates) {
    if (!line) return;
    if (skipDuplicates && state.txtLines[state.txtLines.length - 1] === line) return;
    state.txtLines.push(line);
    if (state.txtLines.length > 40) {
      state.txtLines = state.txtLines.slice(-40);
    }
    if (elements.txtLog) {
      elements.txtLog.textContent = state.txtLines.join("\n");
      elements.txtLog.scrollTop = elements.txtLog.scrollHeight;
    }
  }

  function handlePollIncomingFrame(decoded) {
    const p = state.pendingPoll;
    if (!p) return;
    if (decoded.type === "ACK-NAK" && p.expectAck && decoded.data.targetKey === p.targetKey) {
      p.acked = false;
      resolvePendingPoll({ sent: true, acked: false, dataReceived: p.dataReceived, decoded: p.lastDecoded, status: "nak" });
      return;
    }
    if (decoded.type === "ACK-ACK" && p.expectAck && decoded.data.targetKey === p.targetKey) {
      p.acked = true;
      if (p.dataReceived) {
        resolvePendingPoll({ sent: true, acked: true, dataReceived: true, decoded: p.lastDecoded, status: "ok" });
      } else {
        if (p.graceTimer !== null) window.clearTimeout(p.graceTimer);
        p.graceTimer = window.setTimeout(() => {
          if (state.pendingPoll === p) {
            resolvePendingPoll({ sent: true, acked: true, dataReceived: p.dataReceived, decoded: p.lastDecoded, status: p.dataReceived ? "ok" : "ack_no_data" });
          }
        }, 120);
      }
      return;
    }
    if (decoded.key === p.targetKey && (!p.matchFn || p.matchFn(decoded))) {
      p.dataReceived = true;
      p.lastDecoded = decoded;
      if (!p.expectAck || p.acked === true) {
        resolvePendingPoll({ sent: true, acked: p.acked, dataReceived: true, decoded, status: "ok" });
      } else {
        if (p.graceTimer !== null) window.clearTimeout(p.graceTimer);
        p.graceTimer = window.setTimeout(() => {
          if (state.pendingPoll === p) {
            resolvePendingPoll({ sent: true, acked: p.acked, dataReceived: true, decoded, status: "ok" });
          }
        }, 120);
      }
    }
  }

  function onUbloxBinaryFrame(frame, preDecoded) {
    if (!frame || frame.protocol !== "UBX") return;
    const decoded = preDecoded !== undefined ? preDecoded : U?.decodeBinaryFrame?.(frame);
    if (!decoded) return;

    if (decoded.type === "ACK-ACK" || decoded.type === "ACK-NAK") {
      const targetKey = decoded.data.targetKey;
      const isAck = decoded.data.ack;
      if (state.pendingAck && state.pendingAck.targetKey === targetKey) {
        resolvePendingAck({ sent: true, acked: isAck, status: isAck ? "ack" : "nak" });
      }
      handlePollIncomingFrame(decoded);
      return;
    }

    if (decoded.type === "MON-VER") {
      applyMonVerToState(decoded.data);
    } else if (decoded.type === "MON-HW") {
      state.monHw = decoded.data;
      if (!state.lastMonRfAt || Date.now() - state.lastMonRfAt > 3000) {
        if (Number.isFinite(decoded.data.noisePerMS)) pushTrendPoint("noise", decoded.data.noisePerMS);
        if (Number.isFinite(decoded.data.agcPct)) pushTrendPoint("agc", decoded.data.agcPct);
        if (Number.isFinite(decoded.data.jamInd)) pushTrendPoint("jam", decoded.data.jamInd);
      }
    } else if (decoded.type === "MON-HW2") {
      state.monHw2 = decoded.data;
    } else if (decoded.type === "MON-IO") {
      state.monIo = decoded.data;
    } else if (decoded.type === "MON-MSGPP") {
      state.monMsgpp = decoded.data;
    } else if (decoded.type === "MON-TXBUF") {
      state.monTxbuf = decoded.data;
    } else if (decoded.type === "MON-RXBUF") {
      state.monRxbuf = decoded.data;
    } else if (decoded.type === "MON-RF") {
      state.monRf = decoded.data;
      state.lastMonRfAt = Date.now();
      if (Number.isFinite(decoded.data.noisePerMS)) pushTrendPoint("noise", decoded.data.noisePerMS);
      if (Number.isFinite(decoded.data.agcPct)) pushTrendPoint("agc", decoded.data.agcPct);
      if (Number.isFinite(decoded.data.jamInd)) pushTrendPoint("jam", decoded.data.jamInd);
    } else if (decoded.type === "NAV-TIMEGPS") {
      state.navTimeGps = decoded.data;
    } else if (decoded.type === "NAV-SBAS") {
      state.navSbas = decoded.data;
    } else if (decoded.type === "TIM-TOS") {
      state.timTos = decoded.data;
    } else if (decoded.type === "TIM-VRFY") {
      state.timVrfy = decoded.data;
    } else if (decoded.type === "TIM-FCHG") {
      state.timFchg = decoded.data;
    } else if (decoded.type === "CFG-PRT") {
      applyCfgPrtToUi(decoded.data, true);
    } else if (decoded.type === "CFG-GNSS") {
      applyCfgGnssToUi(decoded.data, true);
    } else if (decoded.type === "CFG-MSG") {
      applyCfgMsgToUi(decoded.data, true);
    } else if (decoded.type === "CFG-INF") {
      applyCfgInfToUi(decoded.data, true);
    } else if (decoded.type === "CFG-RATE") {
      applyCfgRateToUi(decoded.data);
    } else if (decoded.type === "CFG-NAV5") {
      applyCfgNav5ToUi(decoded.data);
    } else if (decoded.type === "CFG-NAVX5") {
      applyCfgNavx5ToUi(decoded.data, true);
    } else if (decoded.type === "CFG-SBAS") {
      applyCfgSbasToUi(decoded.data);
    } else if (decoded.type === "CFG-NMEA") {
      applyCfgNmeaToUi(decoded.data);
    } else if (decoded.type === "CFG-ANT") {
      applyCfgAntToUi(decoded.data, true);
    } else if (decoded.type === "CFG-ITFM") {
      applyCfgItfmToUi(decoded.data, true);
    } else if (decoded.type === "CFG-TP5") {
      applyCfgTp5ToUi(decoded.data, true);
    } else if (decoded.type === "CFG-TMODE2") {
      applyCfgTmodeToUi(decoded.data, "tmode2", true);
    } else if (decoded.type === "CFG-TMODE3") {
      applyCfgTmodeToUi(decoded.data, "tmode3", true);
    } else if (decoded.type === "CFG-VALGET") {
      state.valProbeSupported = true;
      updateProtocolModeUi();
      applyValgetToUi(decoded.data.byKey);
    } else if (decoded.type.startsWith("INF-")) {
      const msg = decoded.data.text || "(empty)";
      appendTxtLine(`INF-${decoded.data.level}: ${msg}`, false);
    } else if (decoded.type === "TIM-TP") {
      if (!decoded.data.qErrInvalid && Number.isFinite(decoded.data.qErrNs)) {
        pushTrendPoint("qerr", decoded.data.qErrNs);
      }
    } else if (decoded.type === "NAV-CLOCK") {
      if (Number.isFinite(decoded.data.driftPpb)) {
        pushTrendPoint("clkd", decoded.data.driftPpb);
      }
    } else if (decoded.type === "NAV-SVIN" || decoded.type === "TIM-SVIN") {
      if (Number.isFinite(decoded.data.meanAccM) && (decoded.data.obs > 0 || decoded.data.active || decoded.data.valid)) {
        pushTrendPoint("svin", decoded.data.meanAccM);
      }
    }

    handlePollIncomingFrame(decoded);
    scheduleRender();
  }

  function onUbloxNmeaFrame(payload, _rawFrame, alreadyFed) {
    if (!alreadyFed && tracker && typeof payload === "string") {
      tracker.feedNmeaPayload(payload);
    }
    if (typeof payload !== "string") return;
    if (/^G[PNLBA]TXT,/.test(payload)) {
      const fields = payload.split(",");
      const talker = fields[0].slice(0, 2);
      const text = fields.slice(4).join(",").trim();
      if (!text) return;
      if (/antstatus=/i.test(text)) {
        const m = text.match(/antstatus=([a-z0-9_-]+)/i);
        if (m) state.antennaFromTxt = `ANTENNA ${m[1].toUpperCase()}`;
      }
      if (/u-blox|rom base|rom core|mod=|fwver=|protver=|hw ubx|antsup|antstatus|gnss/i.test(text)) {
        appendTxtLine(`$${talker}TXT: ${text}`, true);
        scheduleRender();
      }
    }
  }

  // ---- Poll & Read Sequences ----

  function buildLogicalValKeyGroups() {
    const allKeys = Object.keys(U?.VAL_KEYS || {});
    const selectedPortId = clampInt(elements.prtPortId?.value, 0, 5, 1);
    const portSuffix = U?.getValPortSuffix?.(selectedPortId) || "UART1";
    const portKeyPrefix = `CFG-${portSuffix}`;
    const msgSuffix = `_${portSuffix}`;
    const groups = [
      { label: portSuffix, keys: allKeys.filter((k) => k.startsWith(portKeyPrefix)) },
      { label: "RATE", keys: allKeys.filter((k) => k.startsWith("CFG-RATE-")) },
      { label: "SIGNAL", keys: allKeys.filter((k) => k.startsWith("CFG-SIGNAL-")) },
      { label: `MSGOUT-UBX-${portSuffix}`, keys: allKeys.filter((k) => k.startsWith("CFG-MSGOUT-UBX_") && k.endsWith(msgSuffix)) },
      { label: `MSGOUT-NMEA-${portSuffix}`, keys: allKeys.filter((k) => k.startsWith("CFG-MSGOUT-NMEA_") && k.endsWith(msgSuffix)) },
      { label: "NAVSPG", keys: allKeys.filter((k) => k.startsWith("CFG-NAVSPG-")) },
      { label: "MOT", keys: allKeys.filter((k) => k.startsWith("CFG-MOT-")) },
      { label: "HW-ANT", keys: allKeys.filter((k) => k.startsWith("CFG-HW-ANT_")) },
      { label: "ITFM", keys: allKeys.filter((k) => k.startsWith("CFG-ITFM-")) },
      { label: "SBAS", keys: allKeys.filter((k) => k.startsWith("CFG-SBAS-")) },
      { label: "NMEA", keys: allKeys.filter((k) => k.startsWith("CFG-NMEA-")) },
      { label: "TP1", keys: allKeys.filter((k) => k.startsWith("CFG-TP-")) },
      { label: "TMODE", keys: allKeys.filter((k) => k.startsWith("CFG-TMODE-")) }
    ];
    return groups.filter((g) => g.keys.length > 0);
  }

  async function pollValKeysRecursive(keys, label, op, stats, timeoutMs) {
    if (!keys.length || (op && !op.isCurrent())) return;
    const readLayer = getValGetLayer();
    const pkt = U.encodeCfgValget(keys, readLayer, 0);
    const res = await sendUbxPollWait(
      pkt,
      U.CLASS_CFG,
      0x8b,
      keys.length === 1 ? `CFG-VALGET[${getValLayerLabel(readLayer)}] ${keys[0]}` : `CFG-VALGET[${getValLayerLabel(readLayer)}] ${label} (${keys.length})`,
      { timeoutMs: timeoutMs || 1400 }
    );
    if (op && !op.isCurrent()) return;

    if (res.dataReceived) {
      stats.ackGroups += 1;
      const got = res.decoded?.data?.byKey || {};
      const gotCount = Object.keys(got).length;
      stats.okKeys += gotCount;
      for (const k of keys) {
        if (!Object.prototype.hasOwnProperty.call(got, k)) {
          state.unsupportedValKeys.add(k);
          stats.nakKeys += 1;
        }
      }
      return;
    }

    if (res.acked === false) {
      if (keys.length === 1) {
        state.unsupportedValKeys.add(keys[0]);
        stats.nakKeys += 1;
        return;
      }
      // u-blox returns ACK-NAK for the whole CFG-VALGET batch if even one key is unsupported.
      // Bisect to isolate unsupported key(s) while reading every supported key.
      const mid = Math.ceil(keys.length / 2);
      await pollValKeysRecursive(keys.slice(0, mid), `${label}a`, op, stats, timeoutMs);
      if (op && !op.isCurrent()) return;
      await pollValKeysRecursive(keys.slice(mid), `${label}b`, op, stats, timeoutMs);
      return;
    }

    stats.timeoutKeys += keys.length;
  }

  async function pollValKeysInBatches(groups, op) {
    const stats = { ackGroups: 0, okKeys: 0, nakKeys: 0, timeoutKeys: 0 };
    const list = Array.isArray(groups) && groups.length > 0 && groups[0]?.keys
      ? groups
      : [{ label: "VAL", keys: Array.isArray(groups) ? groups : [] }];
    for (const grp of list) {
      if (op && !op.isCurrent()) break;
      const beforeOk = stats.okKeys;
      const beforeNak = stats.nakKeys;
      const beforeTo = stats.timeoutKeys;
      op?.setStatus("Reading VAL*...", "neutral", `Querying ${grp.label} (${grp.keys.length} keys)...`);
      await pollValKeysRecursive(grp.keys, grp.label, op, stats, 1400);
      // If the very first group completely timed out with zero replies, stop probing
      if (stats.okKeys === beforeOk && stats.nakKeys === beforeNak && stats.timeoutKeys > beforeTo && stats.ackGroups === 0 && grp === list[0]) {
        break;
      }
    }
    return stats;
  }

  async function pollSinglePort(portId) {
    if (isValMode()) {
      const suffix = U?.getValPortSuffix?.(portId) || "UART1";
      const keys = suffix === "USB"
        ? [
            "CFG-USBINPROT-UBX",
            "CFG-USBINPROT-NMEA",
            "CFG-USBINPROT-RTCM3X",
            "CFG-USBOUTPROT-UBX",
            "CFG-USBOUTPROT-NMEA",
            "CFG-USBOUTPROT-RTCM3X"
          ]
        : [
            `CFG-${suffix}-BAUDRATE`,
            `CFG-${suffix}-DATABITS`,
            `CFG-${suffix}-STOPBITS`,
            `CFG-${suffix}-PARITY`,
            `CFG-${suffix}INPROT-UBX`,
            `CFG-${suffix}INPROT-NMEA`,
            `CFG-${suffix}INPROT-RTCM3X`,
            `CFG-${suffix}OUTPROT-UBX`,
            `CFG-${suffix}OUTPROT-NMEA`,
            `CFG-${suffix}OUTPROT-RTCM3X`
          ];
      const readLayer = getValGetLayer();
      const pkt = U.encodeCfgValget(keys, readLayer, 0);
      return sendUbxPollWait(pkt, U.CLASS_CFG, 0x8b, `CFG-VALGET[${getValLayerLabel(readLayer)}] ${suffix}`);
    }
    const pkt = U.encodeCfgPrtPoll(portId);
    return sendUbxPollWait(pkt, U.CLASS_CFG, 0x00, `CFG-PRT Port ${portId}`, {
      matchFn: (d) => d.data.portId === Number(portId)
    });
  }

  async function pollValPortAndMsgout(portId) {
    if (!isConnected() || !isValMode() || state.activeOpBusy) return;
    const op = beginOperation("prt");
    try {
      const suffix = U?.getValPortSuffix?.(portId) || "UART1";
      const allKeys = Object.keys(U?.VAL_KEYS || {});
      const msgSuffix = `_${suffix}`;
      const groups = [
        { label: suffix, keys: allKeys.filter((k) => k.startsWith(`CFG-${suffix}`)) },
        { label: `MSGOUT-UBX-${suffix}`, keys: allKeys.filter((k) => k.startsWith("CFG-MSGOUT-UBX_") && k.endsWith(msgSuffix)) },
        { label: `MSGOUT-NMEA-${suffix}`, keys: allKeys.filter((k) => k.startsWith("CFG-MSGOUT-NMEA_") && k.endsWith(msgSuffix)) }
      ].filter((g) => g.keys.length > 0);
      const stats = await pollValKeysInBatches(groups, op);
      if (!op.isCurrent()) return;
      updateProtocolModeUi();
      if (stats.okKeys > 0) {
        op.setStatus(`Synced ${suffix}`, "pass", `Auto-read ${stats.okKeys} keys (${getValLayerLabel(getValGetLayer())}) for ${suffix} & MSGOUT`);
      } else {
        op.setStatus(`No ${suffix} reply`, "warn", `Could not read ${suffix} keys from ${getValLayerLabel(getValGetLayer())}`);
      }
    } finally {
      op.finish();
    }
  }

  async function readAllSettings() {
    if (!isConnected()) return;
    const op = beginOperation("header");
    try {
      state.valCache = {};
      state.cfgMsgRates = {};
      state.cfgMsgRatesFull = {};
      state.unsupportedValKeys.clear();
      state.unsupportedMsgKeys.clear();
      state.unsupportedGnssIds.clear();
      state.msgNoReplyKeys.clear();

      op.setStatus("Reading...", "neutral", "Querying MON-VER (0A:04)...");
      await sendUbxPollWait(U.encodeMonVerPoll(), U.CLASS_MON, 0x04, "MON-VER", { timeoutMs: 2000 });
      if (!op.isCurrent()) return;

      if (getGenMode() === "auto" && state.monVer?.supportsValCfg === null) {
        const probe = await sendUbxPollWait(
          U.encodeCfgValget(["CFG-UART1-BAUDRATE"], getValGetLayer(), 0),
          U.CLASS_CFG,
          0x8b,
          "Probe CFG-VALGET",
          { timeoutMs: 1200 }
        );
        if (!op.isCurrent()) return;
        state.valProbeSupported = probe.status === "ok";
        updateProtocolModeUi();
      }
      if (!op.isCurrent()) return;

      if (isValMode()) {
        const layerName = getValLayerLabel(getValGetLayer());
        op.setStatus("Reading VAL*...", "neutral", `Reading Gen 9/10 CFG-VALGET keys from ${layerName}...`);
        const groups = buildLogicalValKeyGroups();
        const stats = await pollValKeysInBatches(groups, op);
        if (!op.isCurrent()) return;
        updateProtocolModeUi();
        await sendUbxPollWait(U.encodeMonRfPoll(), U.CLASS_MON, 0x38, "MON-RF", { timeoutMs: 1400 });
        if (!op.isCurrent()) return;
        if (stats.okKeys > 0) {
          const extraParts = [];
          if (stats.nakKeys > 0) extraParts.push(`${stats.nakKeys} n/a`);
          if (stats.timeoutKeys > 0) extraParts.push(`${stats.timeoutKeys} timeout`);
          op.setStatus(
            stats.timeoutKeys > 0 ? "Read partial (VAL*)" : `Read OK (${layerName})`,
            stats.timeoutKeys > 0 ? "warn" : "pass",
            `Synced ${stats.okKeys} keys from ${layerName}${extraParts.length ? ` · ${extraParts.join(", ")}` : ""}`
          );
        } else {
          op.setStatus("No VALGET reply", "warn", `No reply from ${layerName} layer — try RAM layer or Classic M6–M8 mode`);
        }
        return;
      }

      // Classic M6-M8 CFG-* sequence
      op.setStatus("Reading CFG-*...", "neutral", "Polling Classic u-blox settings...");
      const portId = Number(elements.prtPortId?.value ?? 1);
      const tpIdx = Number(elements.tpIdx?.value ?? 0);
      const infProto = clampInt(elements.infProto?.value, 0, 1, 0);
      const polls = [
        () => pollSinglePort(portId),
        () => sendUbxPollWait(U.encodeCfgGnssPoll(), U.CLASS_CFG, 0x3e, "CFG-GNSS"),
        () => sendUbxPollWait(U.encodeCfgRatePoll(), U.CLASS_CFG, 0x08, "CFG-RATE"),
        () => sendUbxPollWait(U.encodeCfgNav5Poll(), U.CLASS_CFG, 0x24, "CFG-NAV5"),
        () => sendUbxPollWait(U.encodeCfgNavx5Poll(), U.CLASS_CFG, 0x23, "CFG-NAVX5", { timeoutMs: 1100 }),
        () => sendUbxPollWait(U.encodeCfgSbasPoll(), U.CLASS_CFG, 0x16, "CFG-SBAS"),
        () => sendUbxPollWait(U.encodeCfgNmeaPoll(), U.CLASS_CFG, 0x17, "CFG-NMEA"),
        () => sendUbxPollWait(U.encodeCfgAntPoll(), U.CLASS_CFG, 0x13, "CFG-ANT"),
        () => sendUbxPollWait(U.encodeCfgItfmPoll(), U.CLASS_CFG, 0x39, "CFG-ITFM"),
        () => sendUbxPollWait(U.encodeCfgInfPoll(infProto), U.CLASS_CFG, 0x02, `CFG-INF p${infProto}`, { matchFn: (d) => d.data?.blocks?.some((b) => b.protocolId === infProto) }),
        () => sendUbxPollWait(U.encodeCfgTp5Poll(tpIdx), U.CLASS_CFG, 0x31, `CFG-TP5 #${tpIdx}`, { matchFn: (d) => d.data?.tpIdx === tpIdx }),
        () => sendUbxPollWait(U.encodeMonHwPoll(), U.CLASS_MON, 0x09, "MON-HW"),
        () => sendUbxPollWait(U.encodeMonHw2Poll(), U.CLASS_MON, 0x0b, "MON-HW2", { timeoutMs: 1100 }),
        () => sendUbxPollWait(U.encodeMonIoPoll(), U.CLASS_MON, 0x02, "MON-IO", { timeoutMs: 1100 }),
        () => sendUbxPollWait(U.encodeMonMsgppPoll(), U.CLASS_MON, 0x06, "MON-MSGPP", { timeoutMs: 1100 }),
        () => sendUbxPollWait(U.encodeMonTxbufPoll(), U.CLASS_MON, 0x08, "MON-TXBUF", { timeoutMs: 1100 }),
        () => sendUbxPollWait(U.encodeMonRxbufPoll(), U.CLASS_MON, 0x07, "MON-RXBUF", { timeoutMs: 1100 })
      ];
      let replied = 0;
      for (const step of polls) {
        if (!op.isCurrent()) return;
        const r = await step();
        if (r.dataReceived) replied += 1;
      }

      // Prefer CFG-TMODE2 on M8T/timing receivers, CFG-TMODE3 on M8P/others
      if (!op.isCurrent()) return;
      const preferTmode2 = Boolean(state.monVer?.isTimingLegacy) || String(elements.tmodeLegacyVariant?.value || "tmode2") === "tmode2";
      if (preferTmode2) {
        const tm2 = await sendUbxPollWait(U.encodeCfgTmode2Poll(), U.CLASS_CFG, 0x3d, "CFG-TMODE2", { timeoutMs: 1300 });
        if (tm2.dataReceived) {
          replied += 1;
        } else if (op.isCurrent()) {
          const tm3 = await sendUbxPollWait(U.encodeCfgTmode3Poll(), U.CLASS_CFG, 0x71, "CFG-TMODE3", { timeoutMs: 1300 });
          if (tm3.dataReceived) replied += 1;
        }
      } else {
        const tm3 = await sendUbxPollWait(U.encodeCfgTmode3Poll(), U.CLASS_CFG, 0x71, "CFG-TMODE3", { timeoutMs: 1300 });
        if (tm3.dataReceived) {
          replied += 1;
        } else if (op.isCurrent()) {
          const tm2 = await sendUbxPollWait(U.encodeCfgTmode2Poll(), U.CLASS_CFG, 0x3d, "CFG-TMODE2", { timeoutMs: 1300 });
          if (tm2.dataReceived) replied += 1;
        }
      }

      // Poll key CFG-MSG entries
      const msgTargets = [...(U?.UBX_NAV_MESSAGES || []), ...(U?.UBX_NMEA_MESSAGES || [])];
      let msgOk = 0;
      let msgNak = 0;
      let msgTimeout = 0;
      for (const item of msgTargets) {
        if (!op.isCurrent()) return;
        if (item.cls === 0x0a && item.id === 0x38) continue; // MON-RF M9+ only
        const res = await sendUbxPollWait(
          U.encodeCfgMsgPoll(item.cls, item.id),
          U.CLASS_CFG,
          0x01,
          `CFG-MSG ${item.name}`,
          { timeoutMs: 1100, matchFn: (d) => d.data.targetKey === item.key }
        );
        if (!op.isCurrent()) return;
        if (res.dataReceived) {
          msgOk += 1;
          state.unsupportedMsgKeys.delete(item.key);
          state.msgNoReplyKeys.delete(item.key);
        } else if (res.acked === false) {
          msgNak += 1;
          state.unsupportedMsgKeys.add(item.key);
          state.msgNoReplyKeys.delete(item.key);
        } else {
          msgTimeout += 1;
          state.msgNoReplyKeys.add(item.key);
        }
      }

      updateProtocolModeUi();
      if (!op.isCurrent()) return;
      if (replied > 0 || msgOk > 0) {
        const parts = [`${replied} CFG-*`, `MSG ${msgOk} OK`];
        if (msgNak > 0) parts.push(`${msgNak} n/a`);
        if (msgTimeout > 0) parts.push(`${msgTimeout} timeout`);
        op.setStatus(
          msgTimeout > 0 ? "Read partial (CFG-*)" : "Read OK (CFG-*)",
          msgTimeout > 0 ? "warn" : "pass",
          `Synced ${parts.join(" · ")} from u-blox receiver`
        );
      } else {
        op.setStatus("No UBX reply", "warn", "No CFG-* replies received — verify UBX input protocol and baud rate");
      }
    } finally {
      op.finish();
    }
  }

  // ---- Apply Handlers ----

  async function applyGnssConfig() {
    if (!isConnected()) return;
    const op = beginOperation("gnss");
    try {
      if (isValMode()) {
        const items = [];
        for (const [id, row] of gnssRowsById.entries()) {
          if (state.unsupportedValKeys.has(row.item.valKey)) continue;
          items.push({ key: row.item.valKey, value: Boolean(row.cb.checked) });
        }
        if (items.length === 0) {
          op.setStatus("No keys", "warn", "No supported CFG-SIGNAL-* keys to apply");
          return;
        }
        const pkt = U.encodeCfgValset(items, getValLayers());
        op.setStatus("Applying...", "neutral", "Sending CFG-VALSET (CFG-SIGNAL-*)...");
        const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x8a, "CFG-VALSET SIGNAL");
        if (!op.isCurrent()) return;
        if (res.acked === true) op.setStatus("Applied (VALSET)", "pass", "GNSS constellations updated");
        else if (res.acked === false) op.setStatus("Rejected (NAK)", "fail", "Receiver rejected CFG-SIGNAL-* changes");
        else op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-VALSET SIGNAL");
        return;
      }

      const existing = new Map((state.cfgGnss?.blocks || []).map((b) => [b.gnssId, b]));
      const blocks = [];
      for (const [id, row] of gnssRowsById.entries()) {
        if (state.unsupportedGnssIds.has(id)) continue;
        const prev = existing.get(id);
        const resTrkCh = clampInt(row.resInput?.value, 0, 255, row.item.defaultRes);
        const maxTrkCh = clampInt(row.maxInput?.value, resTrkCh, 255, row.item.defaultMax);
        blocks.push({
          gnssId: id,
          resTrkCh,
          maxTrkCh,
          enable: Boolean(row.cb.checked),
          sigCfgMask: prev?.sigCfgMask ?? row.item.defaultSig ?? 0x01,
          rawFlags: prev?.rawFlags ?? 0x01010000
        });
      }
      const pkt = U.encodeCfgGnssSet({
        msgVer: state.cfgGnss?.msgVer ?? 0,
        numTrkChHw: state.cfgGnss?.numTrkChHw ?? 32,
        numTrkChUse: state.cfgGnss?.numTrkChUse ?? 0xff,
        blocks
      });
      op.setStatus("Applying...", "neutral", "Sending CFG-GNSS (06:3E)...");
      const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x3e, "CFG-GNSS");
      if (!op.isCurrent()) return;
      if (res.acked === true) {
        op.setStatus("Applied (ACK)", "pass", "CFG-GNSS updated — some constellations may take 1s to acquire");
        await sendUbxPollWait(U.encodeCfgGnssPoll(), U.CLASS_CFG, 0x3e, "Verify CFG-GNSS");
      } else if (res.acked === false) {
        op.setStatus("Rejected (NAK)", "fail", "Invalid channel budget or unsupported constellation combination");
      } else {
        op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-GNSS");
      }
    } finally {
      op.finish();
    }
  }

  async function applyPrtConfig() {
    if (!isConnected()) return;
    const op = beginOperation("prt");
    try {
      const portId = clampInt(elements.prtPortId?.value, 0, 5, 1);
      const baudRate = clampInt(elements.prtBaudSelect?.value, 4800, 921600, 115200);
      const dataBits = clampInt(elements.prtDataBits?.value, 7, 8, 8);
      const parity = String(elements.prtParity?.value || "N");
      const stopBits = String(elements.prtStopBits?.value || "1");
      const inUbx = Boolean(elements.prtInUbx?.checked);
      const inNmea = Boolean(elements.prtInNmea?.checked);
      const inRtcm = Boolean(elements.prtInRtcm?.checked);
      const outUbx = Boolean(elements.prtOutUbx?.checked);
      const outNmea = Boolean(elements.prtOutNmea?.checked);
      const outRtcm = Boolean(elements.prtOutRtcm?.checked);

      if (isValMode()) {
        const suffix = U?.getValPortSuffix?.(portId) || "UART1";
        const dbCode = dataBits === 7 ? 1 : 0;
        const parCode = parity === "O" ? 1 : parity === "E" ? 2 : 0;
        const sbCode = stopBits === "0.5" ? 0 : stopBits === "2" ? 3 : stopBits === "1.5" ? 2 : 1;
        const items = suffix === "USB"
          ? [
              { key: "CFG-USBINPROT-UBX", value: inUbx },
              { key: "CFG-USBINPROT-NMEA", value: inNmea },
              { key: "CFG-USBINPROT-RTCM3X", value: inRtcm },
              { key: "CFG-USBOUTPROT-UBX", value: outUbx },
              { key: "CFG-USBOUTPROT-NMEA", value: outNmea },
              { key: "CFG-USBOUTPROT-RTCM3X", value: outRtcm }
            ]
          : [
              { key: `CFG-${suffix}-BAUDRATE`, value: baudRate },
              { key: `CFG-${suffix}-DATABITS`, value: dbCode },
              { key: `CFG-${suffix}-PARITY`, value: parCode },
              { key: `CFG-${suffix}-STOPBITS`, value: sbCode },
              { key: `CFG-${suffix}INPROT-UBX`, value: inUbx },
              { key: `CFG-${suffix}INPROT-NMEA`, value: inNmea },
              { key: `CFG-${suffix}INPROT-RTCM3X`, value: inRtcm },
              { key: `CFG-${suffix}OUTPROT-UBX`, value: outUbx },
              { key: `CFG-${suffix}OUTPROT-NMEA`, value: outNmea },
              { key: `CFG-${suffix}OUTPROT-RTCM3X`, value: outRtcm }
            ];
        op.setStatus("Applying...", "neutral", `Sending CFG-VALSET ${suffix}...`);
        const res = await sendUbxSetWaitAck(U.encodeCfgValset(items, getValLayers()), U.CLASS_CFG, 0x8a, `CFG-VALSET ${suffix}`);
        if (!op.isCurrent()) return;
        if (res.acked === true) {
          op.setStatus("Applied (VALSET)", "pass", suffix === "USB" ? "USB protocols updated" : `${suffix} set to ${baudRate} bps (${dataBits}${parity}${stopBits})`);
        } else if (res.acked === false) {
          op.setStatus("Rejected (NAK)", "fail", `Receiver rejected ${suffix} VALSET`);
        } else {
          op.setStatus("Sent (baud changed?)", "warn", "No ACK-ACK received (expected if active baud rate changed)");
        }
        return;
      }

      const inMask = (inUbx ? 0x01 : 0) | (inNmea ? 0x02 : 0) | (inRtcm ? 0x20 : 0);
      const outMask = (outUbx ? 0x01 : 0) | (outNmea ? 0x02 : 0) | (outRtcm ? 0x20 : 0);
      const cached = state.cfgPrts[portId];
      const pkt = U.encodeCfgPrtSet({
        raw20: cached?.raw20,
        portId,
        baudRate,
        dataBits,
        parity,
        stopBits,
        inProtoMask: inMask,
        outProtoMask: outMask
      });
      op.setStatus("Applying...", "neutral", `Sending CFG-PRT Port ${portId} @ ${baudRate}...`);
      const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x00, `CFG-PRT Port ${portId}`);
      if (!op.isCurrent()) return;
      if (res.acked === true) {
        op.setStatus("Applied (ACK)", "pass", `Port ${portId}: ${baudRate} bps · ${dataBits}${parity}${stopBits}`);
        await pollSinglePort(portId);
      } else if (res.acked === false) {
        op.setStatus("Rejected (NAK)", "fail", "Receiver rejected CFG-PRT");
      } else {
        op.setStatus("Sent (check baud)", "warn", "No ACK-ACK received (may happen immediately after baud change)");
      }
    } finally {
      op.finish();
    }
  }

  async function applyMsgConfig() {
    if (!isConnected()) return;
    const op = beginOperation("msg");
    try {
      if (isValMode()) {
        const portId = clampInt(elements.prtPortId?.value, 0, 5, 1);
        const portSuffix = U?.getValPortSuffix?.(portId) || "UART1";
        const items = [];
        for (const item of [...(U?.UBX_NAV_MESSAGES || []), ...(U?.UBX_NMEA_MESSAGES || [])]) {
          const portValKey = U?.getMsgOutValKey?.(item, portId);
          if (!portValKey || state.unsupportedValKeys.has(portValKey)) continue;
          const row = msgRowsByKey.get(item.key);
          if (!row) continue;
          const rate = row.cb.checked ? clampInt(row.rateInput.value, 1, 255, 1) : 0;
          items.push({ key: portValKey, value: rate });
        }
        if (items.length === 0) {
          op.setStatus("No keys", "warn", `No supported MSGOUT keys to apply for ${portSuffix}`);
          return;
        }
        op.setStatus("Applying...", "neutral", `Sending CFG-VALSET MSGOUT (${items.length} keys, ${portSuffix})...`);
        const pkt = U.encodeCfgValset(items, getValLayers());
        const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x8a, `CFG-VALSET MSGOUT ${portSuffix}`);
        if (!op.isCurrent()) return;
        if (res.acked === true) op.setStatus("Applied (VALSET)", "pass", `Updated ${items.length} message output rates on ${portSuffix}`);
        else if (res.acked === false) op.setStatus("Rejected (NAK)", "fail", "Receiver rejected one or more MSGOUT keys");
        else op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-VALSET MSGOUT");
        return;
      }

      const targets = [...(U?.UBX_NAV_MESSAGES || []), ...(U?.UBX_NMEA_MESSAGES || [])]
        .filter((item) => !(item.cls === 0x0a && item.id === 0x38) && !state.unsupportedMsgKeys.has(item.key));
      const portId = clampInt(elements.prtPortId?.value, 0, 5, 1);
      let ok = 0;
      let nak = 0;
      op.setStatus("Applying...", "neutral", `Writing ${targets.length} CFG-MSG rates...`);
      for (const item of targets) {
        if (!op.isCurrent()) return;
        const row = msgRowsByKey.get(item.key);
        if (!row) continue;
        const rate = row.cb.checked ? clampInt(row.rateInput.value, 1, 255, 1) : 0;
        const existingRates = state.cfgMsgRatesFull[item.key];
        let payloadRates = rate;
        if (Array.isArray(existingRates) && existingRates.length >= 6) {
          payloadRates = existingRates.slice(0, 6);
          payloadRates[portId] = rate;
        }
        const pkt = U.encodeCfgMsgSet(item.cls, item.id, payloadRates);
        const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x01, `CFG-MSG ${item.name}=${rate}`, 1000);
        if (!op.isCurrent()) return;
        if (res.acked === true) {
          ok += 1;
          if (Array.isArray(payloadRates)) state.cfgMsgRatesFull[item.key] = payloadRates;
          state.cfgMsgRates[item.key] = rate;
        } else if (res.acked === false) {
          nak += 1;
        }
      }
      if (!op.isCurrent()) return;
      if (ok > 0 && nak === 0) op.setStatus("Applied (ACK)", "pass", `Configured ${ok} CFG-MSG rates (Port ${portId})`);
      else if (ok > 0) op.setStatus("Partial", "warn", `${ok} ACK · ${nak} NAK (some messages unsupported on this firmware)`);
      else op.setStatus("Failed", "fail", `0 ACK · ${nak} NAK`);
    } finally {
      op.finish();
    }
  }

  async function applyNavRateConfig() {
    if (!isConnected()) return;
    const op = beginOperation("navrate");
    try {
      const measRateMs = clampInt(elements.rateSelect?.value, 25, 65535, 1000);
      const navRate = clampInt(elements.navRate?.value, 1, 127, 1);
      const timeRef = clampInt(elements.timeRef?.value, 0, 4, 1);
      const dynModel = clampInt(elements.dynModel?.value, 0, 12, 2);
      const fixMode = clampInt(elements.fixMode?.value, 1, 3, 3);
      const minElevDeg = clampInt(elements.minElev?.value, -15, 89, 5);
      const cnoThreshDbHz = clampInt(elements.minCno?.value, 0, 63, 0);
      const pDop = clampNum(elements.maxPdop?.value, 0, 500, 25);
      const staticHold = clampInt(elements.staticHold?.value, 0, 255, 0);
      const sbasOn = Number(elements.sbasEnabled?.value ?? 1) === 1;
      const nmeaVerHex = clampInt(elements.nmeaVersion?.value, 0x20, 0x50, 0x41);
      const nmeaMaxSv = clampInt(elements.nmeaMaxSv?.value, 0, 99, 0);

      if (isValMode()) {
        const verMeta = (U?.NMEA_VERSIONS || []).find((n) => n.value === nmeaVerHex);
        const candidates = [
          { key: "CFG-RATE-MEAS", value: measRateMs },
          { key: "CFG-RATE-NAV", value: navRate },
          { key: "CFG-RATE-TIMEREF", value: timeRef },
          { key: "CFG-NAVSPG-DYNMODEL", value: dynModel },
          { key: "CFG-NAVSPG-FIXMODE", value: fixMode },
          { key: "CFG-NAVSPG-INFIL_MINELEV", value: minElevDeg },
          { key: "CFG-NAVSPG-INFIL_MINCNO", value: cnoThreshDbHz },
          { key: "CFG-NAVSPG-OUTFIL_PDOP", value: Math.round(pDop * 10) },
          { key: "CFG-MOT-GNSSSPEED_THRS", value: staticHold },
          { key: "CFG-SBAS-USE_RANGING", value: sbasOn },
          { key: "CFG-SBAS-USE_DIFFCORR", value: sbasOn },
          { key: "CFG-SBAS-USE_INTEGRITY", value: sbasOn },
          { key: "CFG-NMEA-PROTVER", value: verMeta ? verMeta.valEnum : 41 },
          { key: "CFG-NMEA-MAXSVS", value: nmeaMaxSv === 0 ? 0 : (nmeaMaxSv <= 8 ? 8 : (nmeaMaxSv <= 12 ? 12 : 16)) }
        ];
        const items = candidates.filter((it) => !state.unsupportedValKeys.has(it.key));
        if (items.length === 0) {
          op.setStatus("No keys", "warn", "No supported RATE/NAVSPG/MOT/SBAS/NMEA keys to apply");
          return;
        }
        op.setStatus("Applying...", "neutral", "Sending CFG-VALSET RATE/NAVSPG/MOT/SBAS/NMEA...");
        const res = await sendUbxSetWaitAck(U.encodeCfgValset(items, getValLayers()), U.CLASS_CFG, 0x8a, "CFG-VALSET NAV");
        if (!op.isCurrent()) return;
        if (res.acked === true) op.setStatus("Applied (VALSET)", "pass", `Rate ${measRateMs} ms · dynModel=${dynModel} · minElev=${minElevDeg}° · pDOP=${pDop}`);
        else if (res.acked === false) op.setStatus("Rejected (NAK)", "fail", "Receiver rejected CFG-VALSET nav/rate keys");
        else op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-VALSET NAV");
        return;
      }

      op.setStatus("Applying...", "neutral", "Sending CFG-RATE / NAV5 / SBAS / NMEA...");
      const steps = [
        { cls: U.CLASS_CFG, id: 0x08, name: "CFG-RATE", pkt: U.encodeCfgRateSet({ measRateMs, navRate, timeRef }) },
        {
          cls: U.CLASS_CFG,
          id: 0x24,
          name: "CFG-NAV5",
          pkt: U.encodeCfgNav5Set({
            dynModel,
            fixMode,
            minElevDeg,
            pDop,
            tDop: pDop,
            staticHoldThreshCmS: staticHold,
            cnoThreshNumSVs: cnoThreshDbHz > 0 ? 4 : 0,
            cnoThreshDbHz
          })
        },
        { cls: U.CLASS_CFG, id: 0x16, name: "CFG-SBAS", pkt: U.encodeCfgSbasSet({ enabled: sbasOn, usage: 0x07, maxSbas: 3 }) },
        { cls: U.CLASS_CFG, id: 0x17, name: "CFG-NMEA", pkt: U.encodeCfgNmeaSet({ nmeaVersion: nmeaVerHex, numSV: nmeaMaxSv }) }
      ];
      let acks = 0;
      let naks = 0;
      for (const s of steps) {
        if (!op.isCurrent()) return;
        const r = await sendUbxSetWaitAck(s.pkt, s.cls, s.id, s.name, 1400);
        if (r.acked === true) acks += 1;
        else if (r.acked === false) naks += 1;
      }
      if (!op.isCurrent()) return;
      if (acks > 0 && naks === 0) op.setStatus("Applied (ACK)", "pass", `RATE ${measRateMs}ms · NAV5 dyn=${dynModel} · SBAS/NMEA synced`);
      else if (acks > 0) op.setStatus("Partial", "warn", `${acks} ACK · ${naks} NAK`);
      else op.setStatus("Failed", "fail", "No CFG-* accepted");
    } finally {
      op.finish();
    }
  }

  async function applyTpConfig() {
    if (!isConnected()) return;
    const op = beginOperation("tp");
    try {
      const tpIdx = clampInt(elements.tpIdx?.value, 0, 1, 0);
      const gridUtcGnss = clampInt(elements.tpGrid?.value, 0, 4, 0);
      const polarity = clampInt(elements.tpPolarity?.value, 0, 1, 1);
      const isFreq = Number(elements.tpPulseDef?.value || 0) === 1;
      const isLength = Number(elements.tpLenDef?.value ?? 1) === 1;
      const syncMode = Number(elements.tpSyncMode?.value || 0) === 1 ? 1 : 0;
      const periodMax = isFreq ? 24000000 : 100000000;
      const periodUnl = clampInt(elements.tpPeriodUnlocked?.value, 0, periodMax, isFreq ? 1 : 1000000);
      const periodLck = clampInt(elements.tpPeriodLocked?.value, 1, periodMax, isFreq ? 1 : 1000000);
      const rawLenUnl = isLength
        ? clampInt(elements.tpLenUnlocked?.value, 0, 100000000, 0)
        : clampNum(elements.tpLenUnlocked?.value, 0, 100, 0);
      const rawLenLck = isLength
        ? clampInt(elements.tpLenLocked?.value, 0, 100000000, 100000)
        : clampNum(elements.tpLenLocked?.value, 0, 100, 50);
      const cableDelay = clampInt(elements.tpCableDelay?.value, -32768, 32767, 0);
      const rfDelay = clampInt(elements.tpRfDelay?.value, -32768, 32767, 0);
      const userDelay = clampInt(elements.tpUserDelay?.value, -2000000000, 2000000000, 0);
      const active = Boolean(elements.tpActive?.checked);
      const lockGnssFreq = Boolean(elements.tpLockGnss?.checked);
      const lockedOtherSet = Boolean(elements.tpLockedOther?.checked);
      const alignToTow = Boolean(elements.tpAlignTow?.checked);
      const pUnit = isFreq ? "Hz" : "µs";
      const lUnit = isLength ? "µs" : "%";

      if (isValMode()) {
        const items = [
          { key: "CFG-TP-TP1_ENA", value: active },
          { key: "CFG-TP-SYNC_GNSS_TP1", value: lockGnssFreq },
          { key: "CFG-TP-USE_LOCKED_TP1", value: lockedOtherSet },
          { key: "CFG-TP-ALIGN_TO_TOW_TP1", value: alignToTow },
          { key: "CFG-TP-POL_TP1", value: polarity === 1 },
          { key: "CFG-TP-TIMEGRID_TP1", value: gridUtcGnss },
          { key: "CFG-TP-PULSE_DEF", value: isFreq ? 1 : 0 },
          { key: "CFG-TP-PULSE_LENGTH_DEF", value: isLength ? 1 : 0 },
          isFreq
            ? { key: "CFG-TP-FREQ_TP1", value: Math.max(1, periodUnl) }
            : { key: "CFG-TP-PERIOD_TP1", value: Math.max(1, periodUnl) },
          isFreq
            ? { key: "CFG-TP-FREQ_LOCK_TP1", value: periodLck }
            : { key: "CFG-TP-PERIOD_LOCK_TP1", value: periodLck },
          isLength
            ? { key: "CFG-TP-LEN_TP1", value: rawLenUnl }
            : { key: "CFG-TP-DUTY_TP1", value: rawLenUnl },
          isLength
            ? { key: "CFG-TP-LEN_LOCK_TP1", value: rawLenLck }
            : { key: "CFG-TP-DUTY_LOCK_TP1", value: rawLenLck },
          { key: "CFG-TP-ANT_CABLEDELAY", value: cableDelay },
          { key: "CFG-TP-USER_DELAY_TP1", value: userDelay }
        ];
        op.setStatus("Applying...", "neutral", "Sending CFG-VALSET (CFG-TP-* TP1)...");
        const res = await sendUbxSetWaitAck(U.encodeCfgValset(items, getValLayers()), U.CLASS_CFG, 0x8a, "CFG-VALSET TP1");
        if (!op.isCurrent()) return;
        if (res.acked === true) op.setStatus("Applied (VALSET)", "pass", `TP1: ${periodLck} ${pUnit} / ${rawLenLck} ${lUnit} (unlocked ${rawLenUnl} ${lUnit})`);
        else if (res.acked === false) op.setStatus("Rejected (NAK)", "fail", "Receiver rejected CFG-TP-* parameters");
        else op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-VALSET TP1");
        return;
      }

      const lenUnl = isLength ? rawLenUnl : Math.min(0xffffffff, Math.round((rawLenUnl / 100) * 4294967296));
      const lenLck = isLength ? rawLenLck : Math.min(0xffffffff, Math.round((rawLenLck / 100) * 4294967296));
      const pkt = U.encodeCfgTp5Set({
        tpIdx,
        antCableDelayNs: cableDelay,
        rfGroupDelayNs: rfDelay,
        freqPeriod: Math.max(1, periodUnl),
        freqPeriodLock: periodLck,
        pulseLenRatio: lenUnl,
        pulseLenRatioLock: lenLck,
        userConfigDelayNs: userDelay,
        active,
        lockGnssFreq,
        lockedOtherSet,
        isFreq,
        isLength,
        alignToTow,
        polarity,
        gridUtcGnss,
        syncMode
      });
      op.setStatus("Applying...", "neutral", `Sending CFG-TP5 #${tpIdx} (06:31)...`);
      const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x31, `CFG-TP5 #${tpIdx}`);
      if (!op.isCurrent()) return;
      if (res.acked === true) {
        op.setStatus("Applied (ACK)", "pass", `TP${tpIdx + 1}: ${periodLck} ${pUnit} / ${rawLenLck} ${lUnit} (cable=${cableDelay} ns)`);
        await sendUbxPollWait(U.encodeCfgTp5Poll(tpIdx), U.CLASS_CFG, 0x31, `Verify CFG-TP5 #${tpIdx}`, { matchFn: (d) => d.data?.tpIdx === tpIdx });
      } else if (res.acked === false) {
        op.setStatus("Rejected (NAK)", "fail", "Receiver rejected CFG-TP5");
      } else {
        op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-TP5");
      }
    } finally {
      op.finish();
    }
  }

  async function applyTmodeConfig() {
    if (!isConnected()) return;
    const op = beginOperation("tmode");
    try {
      const mode = clampInt(elements.tmodeMode?.value, 0, 2, 0);
      const isLla = String(elements.tmodePosType?.value || "ecef") === "lla";
      const svinMinDurS = clampInt(elements.svinMinDur?.value, 0, 86400, 60);
      const svinAccLimitMm = Math.round(clampNum(elements.svinAccLimitM?.value, 0.001, 100000, 2.0) * 1000);
      const fixedPosAccMm = Math.round(clampNum(elements.fixedAccM?.value, 0, 100000, 0.5) * 1000);
      const ecefXM = clampNum(elements.fixedX?.value, -1e8, 1e8, 0);
      const ecefYM = clampNum(elements.fixedY?.value, -1e8, 1e8, 0);
      const ecefZM = clampNum(elements.fixedZ?.value, -1e8, 1e8, 0);
      const latDeg = clampNum(elements.fixedLat?.value, -90, 90, 0);
      const lonDeg = clampNum(elements.fixedLon?.value, -180, 180, 0);
      const altM = clampNum(elements.fixedAlt?.value, -10000, 100000, 0);

      if (isValMode()) {
        const items = [
          { key: "CFG-TMODE-MODE", value: mode },
          { key: "CFG-TMODE-POS_TYPE", value: isLla ? 1 : 0 },
          { key: "CFG-TMODE-FIXED_POS_ACC", value: Math.round(fixedPosAccMm * 10) },
          { key: "CFG-TMODE-SVIN_MIN_DUR", value: svinMinDurS },
          { key: "CFG-TMODE-SVIN_ACC_LIMIT", value: Math.round(svinAccLimitMm * 10) }
        ];
        if (isLla) {
          const lat1e9 = Math.round(latDeg * 1e9);
          const latMain = Math.trunc(lat1e9 / 100);
          const lon1e9 = Math.round(lonDeg * 1e9);
          const lonMain = Math.trunc(lon1e9 / 100);
          const alt01 = Math.round(altM * 10000);
          const altMain = Math.trunc(alt01 / 100);
          items.push(
            { key: "CFG-TMODE-LAT", value: latMain },
            { key: "CFG-TMODE-LON", value: lonMain },
            { key: "CFG-TMODE-HEIGHT", value: altMain },
            { key: "CFG-TMODE-LAT_HP", value: lat1e9 - latMain * 100 },
            { key: "CFG-TMODE-LON_HP", value: lon1e9 - lonMain * 100 },
            { key: "CFG-TMODE-HEIGHT_HP", value: alt01 - altMain * 100 }
          );
        } else {
          const x01 = Math.round(ecefXM * 10000);
          const xMain = Math.trunc(x01 / 100);
          const y01 = Math.round(ecefYM * 10000);
          const yMain = Math.trunc(y01 / 100);
          const z01 = Math.round(ecefZM * 10000);
          const zMain = Math.trunc(z01 / 100);
          items.push(
            { key: "CFG-TMODE-ECEF_X", value: xMain },
            { key: "CFG-TMODE-ECEF_Y", value: yMain },
            { key: "CFG-TMODE-ECEF_Z", value: zMain },
            { key: "CFG-TMODE-ECEF_X_HP", value: x01 - xMain * 100 },
            { key: "CFG-TMODE-ECEF_Y_HP", value: y01 - yMain * 100 },
            { key: "CFG-TMODE-ECEF_Z_HP", value: z01 - zMain * 100 }
          );
        }
        op.setStatus("Applying...", "neutral", "Sending CFG-VALSET (CFG-TMODE-*)...");
        const res = await sendUbxSetWaitAck(U.encodeCfgValset(items, getValLayers()), U.CLASS_CFG, 0x8a, "CFG-VALSET TMODE");
        if (!op.isCurrent()) return;
        if (res.acked === true) op.setStatus("Applied (VALSET)", "pass", `TMODE mode=${mode} applied`);
        else if (res.acked === false) op.setStatus("Rejected (NAK)", "fail", "Timing (TMODE) not supported on non-timing receiver variant");
        else op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-VALSET TMODE");
        return;
      }

      const variant = String(elements.tmodeLegacyVariant?.value || "tmode2");
      const opts = {
        mode,
        isLla,
        ecefXM,
        ecefYM,
        ecefZM,
        latDeg,
        lonDeg,
        altM,
        fixedPosAccMm,
        svinMinDurS,
        svinAccLimitMm
      };
      const cls = U.CLASS_CFG;
      const id = variant === "tmode2" ? 0x3d : 0x71;
      const pkt = variant === "tmode2" ? U.encodeCfgTmode2Set(opts) : U.encodeCfgTmode3Set(opts);
      const label = variant === "tmode2" ? "CFG-TMODE2" : "CFG-TMODE3";
      op.setStatus("Applying...", "neutral", `Sending ${label}...`);
      const res = await sendUbxSetWaitAck(pkt, cls, id, label);
      if (!op.isCurrent()) return;
      if (res.acked === true) {
        op.setStatus("Applied (ACK)", "pass", `${label} mode=${mode} active`);
        await sendUbxPollWait(variant === "tmode2" ? U.encodeCfgTmode2Poll() : U.encodeCfgTmode3Poll(), cls, id, `Verify ${label}`);
      } else if (res.acked === false) {
        op.setStatus("Rejected (NAK)", "fail", `${label} rejected — try switching Legacy Packet (TMODE2 vs TMODE3) or receiver lacks timing firmware`);
      } else {
        op.setStatus("ACK Timeout", "warn", `No ACK-ACK for ${label}`);
      }
    } finally {
      op.finish();
    }
  }

  async function pollAntItfmConfig() {
    if (!isConnected()) return;
    const op = beginOperation("antitfm");
    try {
      if (isValMode()) {
        const groups = [
          { label: "HW-ANT", keys: Object.keys(U?.VAL_KEYS || {}).filter((k) => k.startsWith("CFG-HW-ANT_")) },
          { label: "ITFM", keys: Object.keys(U?.VAL_KEYS || {}).filter((k) => k.startsWith("CFG-ITFM-")) }
        ].filter((g) => g.keys.length > 0);
        const stats = await pollValKeysInBatches(groups, op);
        if (!op.isCurrent()) return;
        op.setStatus(stats.okKeys > 0 ? "Polled OK" : "No Reply", stats.okKeys > 0 ? "pass" : "warn", `Read ${stats.okKeys} ANT/ITFM keys from ${getValLayerLabel(getValGetLayer())}`);
        return;
      }
      const ant = await sendUbxPollWait(U.encodeCfgAntPoll(), U.CLASS_CFG, 0x13, "CFG-ANT");
      if (!op.isCurrent()) return;
      const itfm = await sendUbxPollWait(U.encodeCfgItfmPoll(), U.CLASS_CFG, 0x39, "CFG-ITFM");
      if (!op.isCurrent()) return;
      const count = (ant.dataReceived ? 1 : 0) + (itfm.dataReceived ? 1 : 0);
      op.setStatus(count > 0 ? "Polled OK" : "No Reply", count > 0 ? "pass" : "warn", `ANT: ${ant.dataReceived ? "OK" : "n/a"} · ITFM: ${itfm.dataReceived ? "OK" : "n/a"}`);
    } finally {
      op.finish();
    }
  }

  async function applyAntItfmConfig() {
    if (!isConnected()) return;
    const op = beginOperation("antitfm");
    try {
      const svcs = Boolean(elements.antSvcs?.checked);
      const scd = Boolean(elements.antScd?.checked);
      const ocd = Boolean(elements.antOcd?.checked);
      const pdwnOnScd = Boolean(elements.antPdwn?.checked);
      const recovery = Boolean(elements.antRecover?.checked);
      const enable = Boolean(elements.itfmEnable?.checked);
      const enable2 = Boolean(elements.itfmEnable2?.checked);
      const antSetting = clampInt(elements.itfmAntSetting?.value, 0, 2, 0);
      const bbThreshold = clampInt(elements.itfmBbThresh?.value, 0, 15, 3);
      const cwThreshold = clampInt(elements.itfmCwThresh?.value, 0, 31, 15);

      if (isValMode()) {
        const candidates = [
          { key: "CFG-HW-ANT_CFG_VOLTCTRL", value: svcs },
          { key: "CFG-HW-ANT_CFG_SHORTDET", value: scd },
          { key: "CFG-HW-ANT_CFG_OPENDET", value: ocd },
          { key: "CFG-HW-ANT_CFG_PWRDOWN", value: pdwnOnScd },
          { key: "CFG-HW-ANT_CFG_RECOVER", value: recovery },
          { key: "CFG-ITFM-ENABLE", value: enable },
          { key: "CFG-ITFM-ENABLE_AUX", value: enable2 },
          { key: "CFG-ITFM-ANTSETTING", value: antSetting },
          { key: "CFG-ITFM-BBTHRESHOLD", value: bbThreshold },
          { key: "CFG-ITFM-CWTHRESHOLD", value: cwThreshold }
        ];
        const items = candidates.filter((it) => !state.unsupportedValKeys.has(it.key));
        if (items.length === 0) {
          op.setStatus("No keys", "warn", "No supported ANT/ITFM keys to apply");
          return;
        }
        op.setStatus("Applying...", "neutral", `Sending CFG-VALSET (${items.length} ANT/ITFM keys)...`);
        const res = await sendUbxSetWaitAck(U.encodeCfgValset(items, getValLayers()), U.CLASS_CFG, 0x8a, "CFG-VALSET ANT/ITFM");
        if (!op.isCurrent()) return;
        if (res.acked === true) op.setStatus("Applied (VALSET)", "pass", `ANT/ITFM updated (${items.length} keys)`);
        else if (res.acked === false) op.setStatus("Rejected (NAK)", "fail", "Receiver rejected ANT/ITFM VALSET keys");
        else op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-VALSET ANT/ITFM");
        return;
      }

      op.setStatus("Applying...", "neutral", "Sending CFG-ANT (06:13) & CFG-ITFM (06:39)...");
      const antPkt = U.encodeCfgAntSet({
        svcs,
        scd,
        ocd,
        pdwnOnScd,
        recovery,
        pins: state.cfgAnt?.pins
      });
      const itfmPkt = U.encodeCfgItfmSet({
        enable,
        enable2,
        antSetting,
        bbThreshold,
        cwThreshold,
        algorithmBits: state.cfgItfm?.algorithmBits,
        generalBits: state.cfgItfm?.generalBits
      });
      const antRes = await sendUbxSetWaitAck(antPkt, U.CLASS_CFG, 0x13, "CFG-ANT");
      if (!op.isCurrent()) return;
      const itfmRes = await sendUbxSetWaitAck(itfmPkt, U.CLASS_CFG, 0x39, "CFG-ITFM");
      if (!op.isCurrent()) return;
      const acks = (antRes.acked === true ? 1 : 0) + (itfmRes.acked === true ? 1 : 0);
      const naks = (antRes.acked === false ? 1 : 0) + (itfmRes.acked === false ? 1 : 0);
      if (acks === 2) {
        op.setStatus("Applied (ACK)", "pass", `ANT & ITFM updated (BB=${bbThreshold}, CW=${cwThreshold})`);
        await sendUbxPollWait(U.encodeCfgAntPoll(), U.CLASS_CFG, 0x13, "Verify CFG-ANT", { timeoutMs: 1000 });
        if (op.isCurrent()) await sendUbxPollWait(U.encodeCfgItfmPoll(), U.CLASS_CFG, 0x39, "Verify CFG-ITFM", { timeoutMs: 1000 });
      } else if (acks > 0) {
        op.setStatus("Partial", "warn", `ANT:${antRes.acked === true ? "ACK" : antRes.acked === false ? "NAK" : "TO"} · ITFM:${itfmRes.acked === true ? "ACK" : itfmRes.acked === false ? "NAK" : "TO"}`);
      } else {
        op.setStatus(naks > 0 ? "Rejected (NAK)" : "ACK Timeout", naks > 0 ? "fail" : "warn", "Receiver did not accept CFG-ANT / CFG-ITFM");
      }
    } finally {
      op.finish();
    }
  }

  async function pollCfgInfConfig() {
    if (!isConnected()) return;
    const op = beginOperation("inf");
    try {
      const protoId = clampInt(elements.infProto?.value, 0, 1, 0);
      op.setStatus("Polling...", "neutral", `Polling CFG-INF protocol ${protoId === 0 ? "UBX" : "NMEA"}...`);
      const res = await sendUbxPollWait(U.encodeCfgInfPoll(protoId), U.CLASS_CFG, 0x02, `CFG-INF p${protoId}`, { matchFn: (d) => d.data?.blocks?.some((b) => b.protocolId === protoId) });
      if (!op.isCurrent()) return;
      if (res.dataReceived) {
        const portId = clampInt(elements.infPort?.value, 0, 5, 1);
        const mask = state.cfgInfByProto[protoId]?.[portId] ?? 0;
        op.setStatus("Polled OK", "pass", `CFG-INF ${protoId === 0 ? "UBX" : "NMEA"} port ${portId}: 0x${S.hexByte(mask)}`);
      } else if (res.acked === false) {
        op.setStatus("Rejected (NAK)", "fail", "Receiver NAK'd CFG-INF poll");
      } else {
        op.setStatus("No Reply", "warn", "No CFG-INF reply received");
      }
    } finally {
      op.finish();
    }
  }

  async function applyCfgInfConfig() {
    if (!isConnected()) return;
    const op = beginOperation("inf");
    try {
      const protoId = clampInt(elements.infProto?.value, 0, 1, 0);
      const portId = clampInt(elements.infPort?.value, 0, 5, 1);
      const mask =
        (elements.infErr?.checked ? 0x01 : 0) |
        (elements.infWarn?.checked ? 0x02 : 0) |
        (elements.infNotice?.checked ? 0x04 : 0) |
        (elements.infTest?.checked ? 0x08 : 0) |
        (elements.infDebug?.checked ? 0x10 : 0);
      const masks = Array.isArray(state.cfgInfByProto[protoId])
        ? state.cfgInfByProto[protoId].slice(0, 6)
        : [0, 0, 0, 0, 0, 0];
      masks[portId] = mask;
      op.setStatus("Applying...", "neutral", `Sending CFG-INF ${protoId === 0 ? "UBX" : "NMEA"} port ${portId}=0x${S.hexByte(mask)}...`);
      const res = await sendUbxSetWaitAck(U.encodeCfgInfSet({ protocolId: protoId, masks }), U.CLASS_CFG, 0x02, "CFG-INF");
      if (!op.isCurrent()) return;
      if (res.acked === true) {
        state.cfgInfByProto[protoId] = masks.slice(0, 6);
        op.setStatus("Applied (ACK)", "pass", `CFG-INF ${protoId === 0 ? "UBX" : "NMEA"} port ${portId} set to 0x${S.hexByte(mask)}`);
      } else if (res.acked === false) {
        op.setStatus("Rejected (NAK)", "fail", "Receiver rejected CFG-INF");
      } else {
        op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-INF");
      }
    } finally {
      op.finish();
    }
  }

  async function pollNavx5Config() {
    if (!isConnected()) return;
    if (isValMode()) {
      setCardStatus("navx5", "Classic only", "warn", "CFG-NAVX5 (06:23) is for M6/M7/M8 receivers");
      return;
    }
    const op = beginOperation("navx5");
    try {
      op.setStatus("Polling...", "neutral", "Polling CFG-NAVX5 (06:23)...");
      const res = await sendUbxPollWait(U.encodeCfgNavx5Poll(), U.CLASS_CFG, 0x23, "CFG-NAVX5", { timeoutMs: 1200 });
      if (!op.isCurrent()) return;
      if (res.dataReceived && res.decoded?.data) {
        const d = res.decoded.data;
        op.setStatus("Polled OK", "pass", `v${d.version} · SV ${d.minSVs}..${d.maxSVs} · C/N0≥${d.minCNO} dBHz · AOP=${d.useAOP ? 1 : 0}`);
      } else if (res.acked === false) {
        op.setStatus("Rejected (NAK)", "fail", "Receiver NAK'd CFG-NAVX5 poll");
      } else {
        op.setStatus("No Reply", "warn", "No CFG-NAVX5 reply received");
      }
    } finally {
      op.finish();
    }
  }

  async function applyNavx5Config() {
    if (!isConnected()) return;
    if (isValMode()) {
      setCardStatus("navx5", "Classic only", "warn", "CFG-NAVX5 (06:23) is for M6/M7/M8 receivers");
      return;
    }
    const op = beginOperation("navx5");
    try {
      const minSVs = clampInt(elements.navx5MinSvs?.value, 0, 255, 0);
      const maxSVs = clampInt(elements.navx5MaxSvs?.value, 0, 255, 0);
      const minCNO = clampInt(elements.navx5MinCno?.value, 0, 63, 0);
      const wknRollover = clampInt(elements.navx5WknRollover?.value, 0, 65535, 0);
      const aopOrbMaxErr = clampInt(elements.navx5AopMaxErr?.value, 0, 1000, 0);
      const sigAttenCompMode = clampInt(elements.navx5SigAtten?.value, 0, 255, 0);
      const iniFix3D = Boolean(elements.navx5IniFix3d?.checked);
      const ackAiding = Boolean(elements.navx5AckAiding?.checked);
      const useAOP = Boolean(elements.navx5AopEnable?.checked);
      const applySigAttenComp = Boolean(elements.navx5ApplySigAtten?.checked);
      const prevAop = state.cfgNavx5?.aopCfg ?? 0;
      const aopCfg = (prevAop & 0xfe) | (useAOP ? 0x01 : 0x00);
      const version = applySigAttenComp
        ? Math.max(3, state.cfgNavx5?.version ?? 3)
        : (state.cfgNavx5?.version ?? 2);
      op.setStatus("Applying...", "neutral", `Sending CFG-NAVX5 v${version}...`);
      const pkt = U.encodeCfgNavx5Set({
        version,
        minSVs,
        maxSVs,
        minCNO,
        iniFix3D,
        ackAiding,
        wknRollover,
        applyWknRollover: wknRollover > 0 || (state.cfgNavx5?.wknRollover || 0) > 0,
        sigAttenCompMode,
        applySigAttenComp,
        usePPP: Boolean(state.cfgNavx5?.usePPP),
        aopCfg,
        aopOrbMaxErr,
        useAdr: Boolean(state.cfgNavx5?.useAdr)
      });
      const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x23, "CFG-NAVX5");
      if (!op.isCurrent()) return;
      if (res.acked === true) {
        await sendUbxPollWait(U.encodeCfgNavx5Poll(), U.CLASS_CFG, 0x23, "Verify CFG-NAVX5", { timeoutMs: 1100 });
        if (!op.isCurrent()) return;
        op.setStatus("Applied (ACK)", "pass", `SV ${minSVs}..${maxSVs} · C/N0≥${minCNO} · 3D=${iniFix3D ? 1 : 0} · AOP=${useAOP ? 1 : 0}`);
      } else if (res.acked === false) {
        op.setStatus("Rejected (NAK)", "fail", "Receiver rejected CFG-NAVX5");
      } else {
        op.setStatus("ACK Timeout", "warn", "No ACK-ACK for CFG-NAVX5");
      }
    } finally {
      op.finish();
    }
  }

  async function runCfgValdel() {
    if (!isConnected() || !isValMode()) return;
    const op = beginOperation("header");
    try {
      const targetLayers = (getValLayers() & 0x06) || 0x06;
      const layerTag = targetLayers === 0x06 ? "BBR+Flash" : (targetLayers === 0x02 ? "BBR" : "Flash");
      const allKeys = Object.keys(U?.VAL_KEYS || {}).filter((k) => !state.unsupportedValKeys.has(k));
      const chunkSize = 40;
      let okChunks = 0;
      let nakChunks = 0;
      op.setStatus("Deleting...", "neutral", `Sending CFG-VALDEL (${layerTag})...`);
      for (let i = 0; i < allKeys.length; i += chunkSize) {
        if (!op.isCurrent()) return;
        const chunk = allKeys.slice(i, i + chunkSize);
        const pkt = U.encodeCfgValdel(chunk, targetLayers);
        const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x8c, `CFG-VALDEL ${layerTag} (${chunk.length})`, 1400);
        if (res.acked === true) okChunks += 1;
        else if (res.acked === false) nakChunks += 1;
      }
      if (!op.isCurrent()) return;
      if (okChunks > 0 && nakChunks === 0) {
        op.setStatus(`VALDEL OK (${layerTag})`, "pass", `Deleted saved keys from ${layerTag} — RAM keeps current values until reboot`);
      } else if (okChunks > 0) {
        op.setStatus(`VALDEL partial`, "warn", `${okChunks} ACK · ${nakChunks} NAK (${layerTag})`);
      } else {
        op.setStatus("VALDEL NAK", "fail", `Receiver rejected CFG-VALDEL on ${layerTag}`);
      }
    } finally {
      op.finish();
    }
  }

  function getDefaultCfgDeviceMask() {
    const pv = state.monVer?.protVersionNum;
    const dev = U?.CFG_CFG_DEVICE || { ALL_LEGACY: 0x07, ALL: 0x17 };
    // Avoid setting reserved bit 0x10 (devSpiFlash) on u-blox 6/7 (PROTVER < 15 or unknown)
    return pv !== null && pv !== undefined && pv >= 15 ? dev.ALL : dev.ALL_LEGACY;
  }

  async function runCfgCfgAction(action, label, deviceMask) {
    if (!isConnected()) return;
    const op = beginOperation("header");
    try {
      const targetMask = deviceMask !== undefined ? deviceMask : getDefaultCfgDeviceMask();
      const maskHex = targetMask === null ? "auto(12B)" : `0x${S.hexByte(targetMask)}`;
      op.setStatus(`${label}...`, "neutral", `Running ${label}...`);
      const pkt = U.encodeCfgCfgAction(action, 0x0000ffff, targetMask);
      const res = await sendUbxSetWaitAck(pkt, U.CLASS_CFG, 0x09, `CFG-CFG ${action} dev=${maskHex}`);
      if (!op.isCurrent()) return;
      if (res.acked === true) op.setStatus(`${label} OK`, "pass", `${label} confirmed by module`);
      else if (res.acked === false) op.setStatus("Rejected", "fail", `${label} rejected by module — this memory may not be available`);
      else op.setStatus("No response", "warn", `No confirmation from module for ${label}`);
    } finally {
      op.finish();
    }
  }

  async function runReset(navBbrMask, resetMode, label, alsoClearCfg) {
    if (!isConnected()) return;
    const op = beginOperation("reset");
    try {
      if (alsoClearCfg) {
        const clearDev = getDefaultCfgDeviceMask();
        op.setStatus("Clearing config...", "neutral", "Clearing saved configuration before reset...");
        await sendUbxSetWaitAck(U.encodeCfgCfgAction("clear", 0x0000ffff, clearDev), U.CLASS_CFG, 0x09, "CFG-CFG clear", 1200);
      }
      if (!op.isCurrent()) return;
      const pkt = U.encodeCfgRst(navBbrMask, resetMode);
      await sendUbxFireForget(pkt, U.CLASS_CFG, 0x04, `CFG-RST ${label}`);
      op.setStatus("Sent", "pass", `${label} command sent`);
    } catch (error) {
      op.setStatus("Send failed", "fail", error?.message || "Write error");
    } finally {
      op.finish();
    }
  }

  // ---- Trend History & Mini-Charts ----

  function pushTrendPoint(seriesKey, value) {
    const arr = state.trends[seriesKey];
    if (!arr || !Number.isFinite(value)) return;
    arr.push({ t: Date.now(), v: Number(value) });
    const limit = clampInt(state.trendLimit, 30, 1000, 180);
    if (arr.length > limit) {
      arr.splice(0, arr.length - limit);
    }
  }

  function trendValues(series) {
    if (!Array.isArray(series)) return [];
    return series.map((pt) => (typeof pt === "number" ? pt : pt.v)).filter((v) => Number.isFinite(v));
  }

  function clearTrendHistory() {
    for (const k of Object.keys(state.trends)) {
      state.trends[k] = [];
    }
    renderTrendCharts();
  }

  function exportTrendsCsv() {
    const columns = [
      { key: "qerr", header: "qerr_ns", format: (v) => String(Number(v.toFixed(3))) },
      { key: "clkd", header: "clk_drift_ppb", format: (v) => String(Number(v.toFixed(3))) },
      { key: "svin", header: "svin_mean_acc_m", format: (v) => String(Number(v.toFixed(4))) },
      { key: "noise", header: "rf_noise_per_ms", format: (v) => String(Math.round(v)) },
      { key: "agc", header: "rf_agc_pct", format: (v) => String(Number(v.toFixed(2))) },
      { key: "jam", header: "rf_jam_ind", format: (v) => String(Math.round(v)) }
    ];
    const samples = [];
    for (const col of columns) {
      const arr = state.trends[col.key];
      if (!Array.isArray(arr)) continue;
      for (const pt of arr) {
        const t = typeof pt === "number" ? Date.now() : pt.t;
        const v = typeof pt === "number" ? pt : pt.v;
        if (!Number.isFinite(v)) continue;
        samples.push({ t, key: col.key, value: v });
      }
    }
    if (samples.length === 0) {
      setCommandStatus("No data", "warn", "No trend samples collected yet to export");
      return;
    }
    samples.sort((a, b) => a.t - b.t);

    // Group samples from the same second into one wide row without dropping >1 Hz repeats
    const rows = [];
    for (const s of samples) {
      const sec = Math.floor(s.t / 1000);
      const last = rows[rows.length - 1];
      if (last && last.sec === sec && last.values[s.key] === undefined) {
        last.values[s.key] = s.value;
      } else {
        rows.push({ t: s.t, sec, values: { [s.key]: s.value } });
      }
    }

    const t0 = rows[0].t;
    const formatUtc = (ms) => new Date(ms).toISOString().slice(0, 19).replace("T", " ");
    const header = ["timestamp_utc", "elapsed_s", "unix_ms", ...columns.map((c) => c.header)].join(",");
    const lines = [header];
    for (const row of rows) {
      const elapsedS = ((row.t - t0) / 1000).toFixed(1);
      const metricCells = columns.map((c) => {
        const v = row.values[c.key];
        return v === undefined ? "" : c.format(v);
      });
      lines.push([formatUtc(row.t), elapsedS, row.t, ...metricCells].join(","));
    }

    const blob = new Blob([lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    a.href = url;
    a.download = `ubx-trends-${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setCommandStatus("Exported CSV", "pass", `Saved ${rows.length} rows (${samples.length} samples) to ${a.download}`);
  }

  function drawSparklineChart(canvas, values, options) {
    if (!canvas || typeof canvas.getContext !== "function") return;
    const rect = canvas.getBoundingClientRect?.();
    const cssW = Math.max(180, Math.round(rect?.width || canvas.width || 320));
    const cssH = Math.max(80, Math.round(rect?.height || canvas.height || 112));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const padL = 8;
    const padR = 8;
    const padT = 10;
    const padB = 10;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;

    // Subtle horizontal grid
    ctx.strokeStyle = "#e6edf3";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 2; i += 1) {
      const y = padT + (plotH * i) / 2;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(cssW - padR, y);
      ctx.stroke();
    }

    if (!values || values.length === 0) {
      ctx.fillStyle = "#8a99ab";
      ctx.font = "11px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(options.emptyText || "Waiting for data", cssW / 2, cssH / 2);
      return;
    }

    let min = Math.min(...values);
    let max = Math.max(...values);
    if (options.zeroFloor) min = Math.min(0, min);
    if (options.includeZero && min > 0) min = 0;
    if (options.includeZero && max < 0) max = 0;
    let span = max - min;
    if (span < (options.minSpan || 1e-6)) {
      const pad = Math.max(options.minSpan || 0.5, Math.abs(max) * 0.1 || 0.5);
      min -= pad / 2;
      max += pad / 2;
      span = max - min;
    } else {
      min -= span * 0.08;
      max += span * 0.08;
      span = max - min;
    }

    const toY = (v) => padT + plotH - ((v - min) / span) * plotH;
    const toX = (idx) => (values.length === 1 ? padL + plotW / 2 : padL + (idx / (values.length - 1)) * plotW);

    if (options.includeZero && min < 0 && max > 0) {
      const y0 = toY(0);
      ctx.save();
      ctx.strokeStyle = "#cbd5e1";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(padL, y0);
      ctx.lineTo(cssW - padR, y0);
      ctx.stroke();
      ctx.restore();
    }

    // Fill area
    ctx.beginPath();
    values.forEach((v, i) => {
      const x = toX(i);
      const y = toY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (values.length > 1) {
      const baseY = options.includeZero && min <= 0 && max >= 0 ? toY(0) : padT + plotH;
      ctx.lineTo(toX(values.length - 1), baseY);
      ctx.lineTo(toX(0), baseY);
      ctx.closePath();
      ctx.fillStyle = options.fillColor || "rgba(15, 118, 110, 0.12)";
      ctx.fill();
    }

    // Stroke line
    ctx.beginPath();
    values.forEach((v, i) => {
      const x = toX(i);
      const y = toY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = options.lineColor || "#0f766e";
    ctx.lineWidth = 1.75;
    ctx.lineJoin = "round";
    ctx.stroke();

    // Last point dot
    const lastX = toX(values.length - 1);
    const lastY = toY(values[values.length - 1]);
    ctx.beginPath();
    ctx.arc(lastX, lastY, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = options.lineColor || "#0f766e";
    ctx.fill();
  }

  function renderTrendCharts() {
    const q = trendValues(state.trends.qerr);
    if (elements.trendQerrNow && elements.trendQerrRange && elements.trendQerrCount) {
      if (q.length > 0) {
        const last = q[q.length - 1];
        const min = Math.min(...q);
        const max = Math.max(...q);
        const sign = last >= 0 ? "+" : "";
        elements.trendQerrNow.textContent = `${sign}${last.toFixed(2)} ns`;
        elements.trendQerrRange.textContent = `${min.toFixed(1)}..${max.toFixed(1)} (pp ${(max - min).toFixed(1)})`;
      } else {
        elements.trendQerrNow.textContent = "--";
        elements.trendQerrRange.textContent = "Min/Max: --";
      }
      elements.trendQerrCount.textContent = `n=${q.length}`;
    }
    drawSparklineChart(elements.trendQerrCanvas, q, {
      lineColor: "#0f766e",
      fillColor: "rgba(15, 118, 110, 0.14)",
      includeZero: true,
      minSpan: 1,
      emptyText: "Waiting for TIM-TP"
    });

    const c = trendValues(state.trends.clkd);
    if (elements.trendClkDNow && elements.trendClkDRange && elements.trendClkDCount) {
      if (c.length > 0) {
        const last = c[c.length - 1];
        const min = Math.min(...c);
        const max = Math.max(...c);
        const sign = last >= 0 ? "+" : "";
        elements.trendClkDNow.textContent = `${sign}${last.toFixed(1)} ppb`;
        elements.trendClkDRange.textContent = `${min.toFixed(1)}..${max.toFixed(1)} ppb`;
      } else {
        elements.trendClkDNow.textContent = "--";
        elements.trendClkDRange.textContent = "Min/Max: --";
      }
      elements.trendClkDCount.textContent = `n=${c.length}`;
    }
    drawSparklineChart(elements.trendClkDCanvas, c, {
      lineColor: "#2563eb",
      fillColor: "rgba(37, 99, 235, 0.12)",
      includeZero: false,
      minSpan: 1,
      emptyText: "Waiting for NAV-CLOCK"
    });

    const s = trendValues(state.trends.svin);
    if (elements.trendSvinNow && elements.trendSvinRange && elements.trendSvinCount) {
      if (s.length > 0) {
        const last = s[s.length - 1];
        const best = Math.min(...s);
        elements.trendSvinNow.textContent = `${last.toFixed(3)} m`;
        elements.trendSvinRange.textContent = `Best: ${best.toFixed(3)} m`;
      } else {
        elements.trendSvinNow.textContent = "--";
        elements.trendSvinRange.textContent = "Best: --";
      }
      elements.trendSvinCount.textContent = `n=${s.length}`;
    }
    drawSparklineChart(elements.trendSvinCanvas, s, {
      lineColor: "#b45309",
      fillColor: "rgba(180, 83, 9, 0.12)",
      zeroFloor: true,
      minSpan: 0.1,
      emptyText: "Waiting for SVIN"
    });

    const n = trendValues(state.trends.noise);
    if (elements.trendNoiseNow && elements.trendNoiseRange && elements.trendNoiseCount) {
      if (n.length > 0) {
        const last = n[n.length - 1];
        const min = Math.min(...n);
        const max = Math.max(...n);
        elements.trendNoiseNow.textContent = `${Math.round(last)}`;
        elements.trendNoiseRange.textContent = `Min/Max: ${Math.round(min)}..${Math.round(max)}`;
      } else {
        elements.trendNoiseNow.textContent = "--";
        elements.trendNoiseRange.textContent = "Min/Max: --";
      }
      elements.trendNoiseCount.textContent = `n=${n.length}`;
    }
    drawSparklineChart(elements.trendNoiseCanvas, n, {
      lineColor: "#6d28d9",
      fillColor: "rgba(109, 40, 217, 0.12)",
      zeroFloor: true,
      minSpan: 5,
      emptyText: "Waiting for MON-HW/RF"
    });

    const a = trendValues(state.trends.agc);
    if (elements.trendAgcNow && elements.trendAgcRange && elements.trendAgcCount) {
      if (a.length > 0) {
        const last = a[a.length - 1];
        const min = Math.min(...a);
        const max = Math.max(...a);
        elements.trendAgcNow.textContent = `${last.toFixed(1)}%`;
        elements.trendAgcRange.textContent = `Min/Max: ${min.toFixed(1)}..${max.toFixed(1)}%`;
      } else {
        elements.trendAgcNow.textContent = "--";
        elements.trendAgcRange.textContent = "Min/Max: --";
      }
      elements.trendAgcCount.textContent = `n=${a.length}`;
    }
    drawSparklineChart(elements.trendAgcCanvas, a, {
      lineColor: "#0284c7",
      fillColor: "rgba(2, 132, 199, 0.12)",
      zeroFloor: true,
      minSpan: 2,
      emptyText: "Waiting for MON-HW/RF"
    });

    const j = trendValues(state.trends.jam);
    if (elements.trendJamNow && elements.trendJamRange && elements.trendJamCount) {
      if (j.length > 0) {
        const last = j[j.length - 1];
        const max = Math.max(...j);
        elements.trendJamNow.textContent = `${Math.round(last)}/255`;
        elements.trendJamRange.textContent = `Max: ${Math.round(max)}/255`;
      } else {
        elements.trendJamNow.textContent = "--";
        elements.trendJamRange.textContent = "Max: --";
      }
      elements.trendJamCount.textContent = `n=${j.length}`;
    }
    drawSparklineChart(elements.trendJamCanvas, j, {
      lineColor: "#dc2626",
      fillColor: "rgba(220, 38, 38, 0.12)",
      zeroFloor: true,
      minSpan: 5,
      emptyText: "Waiting for MON-HW/RF"
    });
  }

  // ---- Telemetry Rendering ----

  function formatUtcTime(u) {
    if (!u || !Number.isFinite(u.year) || u.year < 1980) return "--";
    const p2 = (n) => String(Math.max(0, Math.trunc(n))).padStart(2, "0");
    return `${u.year}-${p2(u.month)}-${p2(u.day)} ${p2(u.hour)}:${p2(u.min)}:${p2(u.sec)}`;
  }

  function renderTelemetry() {
    state.renderTimer = null;
    updateProtocolModeUi();
    updateBaudWarningBanner();
    renderNmeaWarning();

    const snap = tracker?.getSnapshot();
    const fix = snap?.fix;

    if (elements.versionValue) {
      if (state.monVer) {
        elements.versionValue.textContent = state.monVer.mod || state.monVer.hwVersion || state.monVer.swVersion || "--";
      } else if (snap?.versionText) {
        elements.versionValue.textContent = snap.versionText;
      } else {
        elements.versionValue.textContent = "--";
      }
    }
    if (elements.monVerDetailBadge) {
      elements.monVerDetailBadge.textContent = state.monVer
        ? `PROTVER ${state.monVer.protVersion || "--"}${state.monVer.fwVersion ? ` · ${state.monVer.fwVersion}` : ""}`
        : "MON-VER: --";
    }

    if (elements.fixSummary) {
      const fixLabel = G?.formatFixQualityLabel(fix, snap?.navStatus) || "waiting";
      const used = fix?.satsUsed ?? 0;
      const visible = snap?.satellites?.length ?? 0;
      elements.fixSummary.textContent = fix?.hasData ? `Fix: ${fixLabel} · SVs ${used}/${visible}` : "Fix: waiting";
    }

    if (elements.protoSummary && elements.portBaud) {
      const prt = state.cfgPrt;
      if (prt) {
        const ins = [
          (prt.inProtoMask & 0x01) ? "UBX" : "",
          (prt.inProtoMask & 0x02) ? "NMEA" : "",
          (prt.inProtoMask & 0x20) ? "RTCM" : ""
        ].filter(Boolean).join("+") || "None";
        const outs = [
          (prt.outProtoMask & 0x01) ? "UBX" : "",
          (prt.outProtoMask & 0x02) ? "NMEA" : "",
          (prt.outProtoMask & 0x20) ? "RTCM" : ""
        ].filter(Boolean).join("+") || "None";
        elements.protoSummary.textContent = `IN[${ins}] / OUT[${outs}]`;
        elements.portBaud.textContent = `Port ${prt.portId} · ${prt.baudRate} bps · ${prt.dataBits || 8}${prt.parity || "N"}${prt.stopBits || "1"}`;
      } else {
        elements.protoSummary.textContent = "Unknown";
        const baud = window.gpsdoSerialGetBaudRate?.();
        elements.portBaud.textContent = baud ? `Host serial: ${baud} bps` : "Baud: --";
      }
    }

    if (elements.constellationSummary && elements.constellationDetail) {
      const enabledNames = [];
      for (const row of gnssRowsById.values()) {
        if (row.cb.checked) enabledNames.push(row.item.name);
      }
      elements.constellationSummary.textContent = enabledNames.length ? enabledNames.join(" + ") : "None";
      const activeObs = Object.entries(snap?.observedSystems || {})
        .filter(([, on]) => on)
        .map(([k]) => k.toUpperCase());
      elements.constellationDetail.textContent = activeObs.length
        ? `Live stream: ${activeObs.join(", ")}`
        : "Waiting for stream or poll";
    }

    // Timing & RF Grid (guarded by protocol === "UBX")
    const clk = snap?.clock?.protocol === "UBX" ? snap.clock : null;
    const tp = snap?.timTp?.protocol === "UBX" ? snap.timTp : null;
    const tm2 = snap?.timTm2?.protocol === "UBX" ? snap.timTm2 : null;
    const utc = snap?.timeUtc?.protocol === "UBX" ? snap.timeUtc : null;
    const svin = snap?.navSvin?.protocol === "UBX" ? snap.navSvin : null;
    const rf = (snap?.ubxRf?.protocol === "UBX" ? snap.ubxRf : null) || state.monRf || state.monHw;

    if (elements.timingStreamState) {
      const active = Boolean(clk?.active || tp?.active || svin?.active || rf?.active || tm2?.active);
      elements.timingStreamState.textContent = active ? "Live UBX" : (state.connected ? "Connected" : "Idle");
      elements.timingStreamState.className = `result ${active ? "pass" : "neutral"}`;
    }

    if (elements.clkDriftValue && elements.clkDriftDetail) {
      if (clk && clk.hasData !== false && Number.isFinite(clk.driftPpb)) {
        const sign = clk.driftPpb >= 0 ? "+" : "";
        elements.clkDriftValue.textContent = `${sign}${clk.driftPpb.toFixed(1)} ppb`;
        elements.clkDriftDetail.textContent = `Bias: ${clk.clkBNs ?? "--"} ns · iTOW: ${clk.iTOW ?? "--"}`;
      } else {
        elements.clkDriftValue.textContent = "--";
        elements.clkDriftDetail.textContent = "NAV-CLOCK (01:22)";
      }
    }

    if (elements.clkAccValue && elements.clkAccDetail) {
      if (clk && clk.hasData !== false && Number.isFinite(clk.fAccPpb)) {
        elements.clkAccValue.textContent = `${clk.tAccNs ?? "--"} ns / ${clk.fAccPpb.toFixed(3)} ppb`;
        elements.clkAccDetail.textContent = `1σ time & freq uncertainty (${clk.fAccPsS ?? "--"} ps/s)`;
      } else {
        elements.clkAccValue.textContent = "--";
        elements.clkAccDetail.textContent = "tAcc / fAcc";
      }
    }

    if (elements.tpQerrValue && elements.tpQerrDetail) {
      if (tp && tp.hasData !== false) {
        if (tp.qErrInvalid) {
          elements.tpQerrValue.textContent = "Invalid";
        } else if (Number.isFinite(tp.qErrNs)) {
          const sign = tp.qErrNs >= 0 ? "+" : "";
          elements.tpQerrValue.textContent = `${sign}${tp.qErrNs.toFixed(3)} ns`;
        } else {
          elements.tpQerrValue.textContent = "--";
        }
        elements.tpQerrDetail.textContent = `${tp.qErrPs ?? "--"} ps · ${tp.refGnss || tp.timeBaseName} · WN ${tp.wn ?? "--"}`;
      } else {
        elements.tpQerrValue.textContent = "--";
        elements.tpQerrDetail.textContent = "TIM-TP (0D:01) · qErr in ns & ps";
      }
    }

    if (elements.tm2Value && elements.tm2Detail) {
      if (tm2 && tm2.hasData !== false) {
        const edge = tm2.newRisingEdge ? "Rising" : (tm2.newFallingEdge ? "Falling" : "Idle");
        elements.tm2Value.textContent = `Ch${tm2.ch} · #${tm2.count} (${edge})`;
        elements.tm2Detail.textContent = `Est acc: ${tm2.accEstNs} ns · Valid: ${tm2.timeValid ? "Yes" : "No"}`;
      } else {
        elements.tm2Value.textContent = "--";
        elements.tm2Detail.textContent = "EXTINT pulse timestamps";
      }
    }

    const ls = snap?.navTimels?.protocol === "UBX" ? snap.navTimels : null;
    if (elements.timeUtcValue && elements.timeUtcDetail) {
      if (utc && utc.hasData !== false) {
        elements.timeUtcValue.textContent = formatUtcTime(utc);
        const validTow = (utc.valid & 0x01) !== 0;
        const validWkn = (utc.valid & 0x02) !== 0;
        const validUtc = (utc.valid & 0x04) !== 0;
        const lsPart = ls && ls.validCurrLs ? ` · LS:${ls.currLs}s` : "";
        elements.timeUtcDetail.textContent = `TOW:${validTow ? "OK" : "-"} WKN:${validWkn ? "OK" : "-"} UTC:${validUtc ? "OK" : "-"}${lsPart} · ${utc.source || "NAV-TIMEUTC"}`;
      } else if (ls && ls.hasData !== false && ls.validCurrLs) {
        elements.timeUtcValue.textContent = `LS: ${ls.currLs} s`;
        elements.timeUtcDetail.textContent = `NAV-TIMELS · ${ls.srcOfCurrLsName} · chg ${ls.lsChange}s`;
      } else {
        elements.timeUtcValue.textContent = "--";
        elements.timeUtcDetail.textContent = "NAV-TIMEUTC / NAV-PVT";
      }
    }

    if (elements.svinStateValue && elements.svinProgressDetail && elements.svinSigmaValue && elements.svinSigmaDetail) {
      if (svin && svin.hasData !== false) {
        const srcTag = svin.source || "NAV-SVIN";
        elements.svinStateValue.textContent = svin.valid ? "● Survey Valid" : (svin.active ? "◐ Surveying" : "○ Inactive");
        elements.svinProgressDetail.textContent = `Dur: ${svin.durS} s · Obs: ${svin.obs} · ${srcTag}`;
        elements.svinSigmaValue.textContent = `${Number(svin.meanAccM).toFixed(3)} m`;
        elements.svinSigmaDetail.textContent = `ECEF (${Number(svin.meanXM).toFixed(1)}, ${Number(svin.meanYM).toFixed(1)}, ${Number(svin.meanZM).toFixed(1)})`;
      } else {
        elements.svinStateValue.textContent = "--";
        elements.svinProgressDetail.textContent = "NAV-SVIN (01:3B) / TIM-SVIN (0D:04)";
        elements.svinSigmaValue.textContent = "--";
        elements.svinSigmaDetail.textContent = "Mean ECEF & target";
      }
    }

    const antName = rf?.aStatusName || (state.antennaFromTxt ? state.antennaFromTxt.replace("ANTENNA ", "") : "");
    const antGlyph = antName === "OK" ? "●" : (antName === "SHORT" || antName === "OPEN" ? "▲" : "○");
    const antTone = antName === "OK" ? "pass" : (antName === "SHORT" || antName === "OPEN" ? "fail" : "neutral");
    if (elements.antStateValue && elements.antDetail) {
      if (rf) {
        elements.antStateValue.textContent = `${antGlyph} ${rf.aStatusName} (Bias: ${rf.aPowerName})`;
        elements.antDetail.textContent = `${rf.source}${rf.nBlocks > 1 ? ` · ${rf.nBlocks} RF blocks` : ""}`;
      } else if (state.antennaFromTxt) {
        elements.antStateValue.textContent = `${antGlyph} ${antName}`;
        elements.antDetail.textContent = "Detected via NMEA $G*TXT";
      } else {
        elements.antStateValue.textContent = "--";
        elements.antDetail.textContent = "MON-HW / MON-RF & $GNTXT";
      }
    }
    if (elements.antennaBadge) {
      elements.antennaBadge.textContent = antName ? `Antenna: ${antGlyph} ${antName}` : "Antenna: --";
      elements.antennaBadge.className = `result ${antTone}`;
    }

    if (elements.rfJamValue && elements.rfJamDetail) {
      if (rf && rf.noisePerMS !== null && rf.noisePerMS !== undefined) {
        elements.rfJamValue.textContent = `Noise ${rf.noisePerMS} · AGC ${rf.agcPct}%`;
        const blocksInfo = Array.isArray(rf.blocks) && rf.blocks.length > 1
          ? ` · B1:${rf.blocks[1].agcPct}%`
          : "";
        elements.rfJamDetail.textContent = `JamInd ${rf.jamInd}/255 · ${rf.jammingStateName}${blocksInfo}`;
      } else {
        elements.rfJamValue.textContent = "--";
        elements.rfJamDetail.textContent = "noisePerMS · agcCnt · jamInd";
      }
    }

    const tGps = state.navTimeGps;
    if (elements.timeGpsValue && elements.timeGpsDetail) {
      if (tGps) {
        elements.timeGpsValue.textContent = `W${tGps.week} · ${(tGps.iTOW / 1000).toFixed(1)} s`;
        const fTag = `${tGps.fTOW >= 0 ? "+" : ""}${tGps.fTOW} ns`;
        elements.timeGpsDetail.textContent = `fTOW ${fTag} · LS ${tGps.leapS}s · tAcc ${tGps.tAccNs}ns · W:${tGps.weekValid ? "OK" : "-"} T:${tGps.towValid ? "OK" : "-"} L:${tGps.leapSValid ? "OK" : "-"}`;
      } else {
        elements.timeGpsValue.textContent = "--";
        elements.timeGpsDetail.textContent = "NAV-TIMEGPS (01:20) · week, TOW & leapS";
      }
    }

    if (elements.timeLsValue && elements.timeLsDetail) {
      if (ls && ls.hasData !== false) {
        const chgSign = ls.lsChange > 0 ? "+" : "";
        elements.timeLsValue.textContent = ls.validCurrLs ? `${ls.currLs} s (${ls.srcOfCurrLsName})` : `Unk (${ls.srcOfCurrLsName})`;
        let evtText = "no pending event";
        if (ls.validTimeToLsEvent && ls.lsChange !== 0) {
          const secs = Number(ls.timeToLsEvent);
          if (Math.abs(secs) >= 86400) evtText = `${chgSign}${ls.lsChange}s in ${(secs / 86400).toFixed(1)}d`;
          else if (Math.abs(secs) >= 3600) evtText = `${chgSign}${ls.lsChange}s in ${(secs / 3600).toFixed(1)}h`;
          else evtText = `${chgSign}${ls.lsChange}s in ${secs}s`;
          if (ls.dateOfLsGpsWn) evtText += ` (W${ls.dateOfLsGpsWn} D${ls.dateOfLsGpsDn})`;
        } else if (ls.validTimeToLsEvent) {
          evtText = `chg ${ls.lsChange}s · W${ls.dateOfLsGpsWn} D${ls.dateOfLsGpsDn}`;
        }
        elements.timeLsDetail.textContent = `NAV-TIMELS · ${evtText}`;
      } else {
        elements.timeLsValue.textContent = "--";
        elements.timeLsDetail.textContent = "NAV-TIMELS (01:26) · event & date";
      }
    }

    const tos = state.timTos;
    if (elements.timTosValue && elements.timTosDetail) {
      if (tos) {
        const lockLabel = tos.lockedPulse ? "● Locked" : (tos.cohPulse ? "◐ Coherent" : "○ Free");
        elements.timTosValue.textContent = `${lockLabel} · ${tos.discSrcName}`;
        const gnssOff = `${tos.gnssOffsetNs >= 0 ? "+" : ""}${tos.gnssOffsetNs} ns`;
        const utcOff = `${tos.utcOffsetNs >= 0 ? "+" : ""}${tos.utcOffsetNs} ns`;
        const raimTag = tos.raim ? " · RAIM" : "";
        elements.timTosDetail.textContent = `${tos.gnssName} ${gnssOff} · UTC ${utcOff} · Int ${tos.intOscOffsetPpb.toFixed(1)} ppb${raimTag}`;
      } else {
        elements.timTosValue.textContent = "--";
        elements.timTosDetail.textContent = "TIM-TOS (0D:12) · M8T pulse offset & lock";
      }
    }

    const fchg = state.timFchg;
    const vrfy = state.timVrfy;
    if (elements.timFchgValue && elements.timFchgDetail) {
      if (fchg) {
        const iSign = fchg.intFreqPpb >= 0 ? "+" : "";
        elements.timFchgValue.textContent = `Int ${iSign}${fchg.intFreqPpb.toFixed(2)} ppb`;
        const vrfyPart = vrfy ? ` · VRFY Δ${vrfy.deltaMs}ms/${vrfy.deltaNs}ns (${vrfy.srcName})` : "";
        elements.timFchgDetail.textContent = `±${fchg.intFreqUncPpb.toFixed(2)} ppb · Ext ${fchg.extFreqPpb.toFixed(2)} ppb${vrfyPart}`;
      } else if (vrfy) {
        elements.timFchgValue.textContent = `Δ${vrfy.deltaMs} ms / ${vrfy.deltaNs} ns`;
        elements.timFchgDetail.textContent = `TIM-VRFY · WN ${vrfy.wn} · ${vrfy.srcName}`;
      } else {
        elements.timFchgValue.textContent = "--";
        elements.timFchgDetail.textContent = "TIM-FCHG (0D:16) · TIM-VRFY (0D:06)";
      }
    }

    const hw2 = state.monHw2;
    if (elements.hw2Value && elements.hw2Detail) {
      if (hw2) {
        elements.hw2Value.textContent = `I(${hw2.ofsI}/${hw2.magI}) · Q(${hw2.ofsQ}/${hw2.magQ})`;
        elements.hw2Detail.textContent = `cfg=${hw2.cfgSourceName} · lowLev=0x${(hw2.lowLevCfg >>> 0).toString(16).toUpperCase()} · POST=0x${(hw2.postStatus >>> 0).toString(16).toUpperCase()}`;
      } else {
        elements.hw2Value.textContent = "--";
        elements.hw2Detail.textContent = "MON-HW2 (0A:0B) · ofsI/Q, magI/Q & POST";
      }
    }

    const txb = state.monTxbuf;
    const rxb = state.monRxbuf;
    if (elements.bufValue && elements.bufDetail) {
      if (txb || rxb) {
        const pid = clampInt(elements.prtPortId?.value, 0, 5, 1);
        const txStr = txb ? `TX ${txb.tUsage}% (pk ${txb.tPeakUsage}%)` : "TX --";
        const rxStr = rxb ? `RX P${pid} ${rxb.usage[pid]}% (pk ${rxb.peakUsage[pid]}%)` : "RX --";
        elements.bufValue.textContent = `${txStr} · ${rxStr}`;
        const parts = [];
        if (txb) {
          parts.push(`TX P${pid}: ${txb.usage[pid]}%/${txb.pending[pid]}B`);
          const errs = [];
          if (txb.limitMask) errs.push(`lim=0x${S.hexByte(txb.limitMask)}`);
          if (txb.memError) errs.push("MEM!");
          if (txb.allocError) errs.push("ALLOC!");
          if (errs.length) parts.push(errs.join(" "));
        }
        if (rxb) parts.push(`RX pend: ${rxb.pending[pid]}B`);
        elements.bufDetail.textContent = parts.join(" · ") || "Buffer OK";
      } else {
        elements.bufValue.textContent = "--";
        elements.bufDetail.textContent = "MON-TXBUF (0A:08) · MON-RXBUF (0A:07)";
      }
    }

    const sbas = state.navSbas;
    if (elements.sbasValue && elements.sbasDetail) {
      if (sbas) {
        const svc = [];
        if (sbas.svcRanging) svc.push("R");
        if (sbas.svcCorrections) svc.push("C");
        if (sbas.svcIntegrity) svc.push("I");
        if (sbas.svcTest) svc.push("T");
        elements.sbasValue.textContent = `${sbas.sysName} · ${sbas.modeName}`;
        elements.sbasDetail.textContent = `GEO ${sbas.geo} · svc ${svc.join("") || "none"} · ${sbas.cnt} SVs`;
      } else {
        elements.sbasValue.textContent = "--";
        elements.sbasDetail.textContent = "NAV-SBAS (01:32) · sys, mode & SVs";
      }
    }

    const activePid = clampInt(elements.prtPortId?.value, 0, 5, 1);
    const mio = state.monIo;
    if (elements.monIoValue && elements.monIoDetail) {
      const pStats = mio?.ports?.[activePid] || mio?.ports?.[0] || null;
      if (pStats) {
        const portShown = mio?.ports?.[activePid] ? activePid : 0;
        const fmtB = (n) => (n >= 1024 ? `${(n / 1024).toFixed(1)}k` : `${n}`);
        elements.monIoValue.textContent = `P${portShown}: RX ${fmtB(pStats.rxBytes)} · TX ${fmtB(pStats.txBytes)}`;
        elements.monIoDetail.textContent = `par=${pStats.parityErrs} · frm=${pStats.framingErrs} · ovr=${pStats.overrunErrs} · brk=${pStats.breakCond}`;
      } else {
        elements.monIoValue.textContent = "--";
        elements.monIoDetail.textContent = "MON-IO (0A:02) · rx/tx bytes & errors";
      }
    }

    const msgpp = state.monMsgpp;
    if (elements.msgppValue && elements.msgppDetail) {
      const mp = msgpp?.ports?.[activePid] || null;
      if (mp) {
        elements.msgppValue.textContent = `P${activePid}: UBX ${mp.ubx} · NMEA ${mp.nmea}`;
        const skip = msgpp.skipped?.[activePid] ?? 0;
        elements.msgppDetail.textContent = `RTCM2=${mp.rtcm2} · RTCM3=${mp.rtcm3} · skipped=${skip}B`;
      } else {
        elements.msgppValue.textContent = "--";
        elements.msgppDetail.textContent = "MON-MSGPP (0A:06) · UBX/NMEA/RTCM & skipped";
      }
    }

    renderTrendCharts();
  }

  function scheduleRender() {
    if (state.renderTimer !== null) return;
    state.renderTimer = window.setTimeout(renderTelemetry, 120);
  }

  // ---- Event Wiring ----

  function bindEvents() {
    elements.genSelect?.addEventListener("change", () => {
      updateProtocolModeUi();
      saveUiPrefs();
    });
    elements.valLayers?.addEventListener("change", saveUiPrefs);
    elements.valGetLayer?.addEventListener("change", saveUiPrefs);
    elements.valdelBtn?.addEventListener("click", () => {
      const targetLayers = (getValLayers() & 0x06) || 0x06;
      const tag = targetLayers === 0x06 ? "BBR+Flash" : (targetLayers === 0x02 ? "BBR" : "Flash");
      if (requireDoubleClickArm("valdel", elements.valdelBtn, `Confirm DEL ${tag}?`)) {
        runCfgValdel();
      }
    });

    elements.trendLimit?.addEventListener("change", () => {
      state.trendLimit = clampInt(elements.trendLimit.value, 30, 1000, 180);
      for (const k of Object.keys(state.trends)) {
        const arr = state.trends[k];
        if (arr.length > state.trendLimit) arr.splice(0, arr.length - state.trendLimit);
      }
      saveUiPrefs();
      renderTrendCharts();
    });
    elements.trendExportBtn?.addEventListener("click", exportTrendsCsv);
    elements.trendClearBtn?.addEventListener("click", clearTrendHistory);

    elements.readBtn?.addEventListener("click", readAllSettings);
    elements.saveBbrBtn?.addEventListener("click", () => runCfgCfgAction("save", "Save BBR", U.CFG_CFG_DEVICE.BBR));
    elements.saveEepromBtn?.addEventListener("click", () => runCfgCfgAction("save", "Save EEPROM", U.CFG_CFG_DEVICE.EEPROM));
    elements.saveFlashBtn?.addEventListener("click", () => runCfgCfgAction("save", "Save Flash", U.CFG_CFG_DEVICE.FLASH));
    elements.loadCfgBtn?.addEventListener("click", () => runCfgCfgAction("load", "Load"));
    elements.clearCfgBtn?.addEventListener("click", () => {
      if (requireDoubleClickArm("clearCfg", elements.clearCfgBtn, "Confirm Revert?")) {
        runCfgCfgAction("clear", "Revert Defaults");
      }
    });

    elements.pollTimingBtn?.addEventListener("click", async () => {
      const op = beginOperation();
      try {
        op.setStatus("Polling...", "neutral", "Polling NAV-CLOCK, TIMEGPS, TIMEUTC, TIMELS & TIM-TP...");
        await sendUbxPollWait(U.encodePoll(U.CLASS_NAV, 0x22), U.CLASS_NAV, 0x22, "Poll NAV-CLOCK", { timeoutMs: 1100 });
        if (op.isCurrent()) await sendUbxPollWait(U.encodePoll(U.CLASS_NAV, 0x20), U.CLASS_NAV, 0x20, "Poll NAV-TIMEGPS", { timeoutMs: 1100 });
        if (op.isCurrent()) await sendUbxPollWait(U.encodePoll(U.CLASS_NAV, 0x21), U.CLASS_NAV, 0x21, "Poll NAV-TIMEUTC", { timeoutMs: 1100 });
        if (op.isCurrent()) await sendUbxPollWait(U.encodePoll(U.CLASS_NAV, 0x26), U.CLASS_NAV, 0x26, "Poll NAV-TIMELS", { timeoutMs: 1100 });
        if (op.isCurrent()) await sendUbxPollWait(U.encodePoll(U.CLASS_TIM, 0x01), U.CLASS_TIM, 0x01, "Poll TIM-TP", { timeoutMs: 1100 });
        if (op.isCurrent()) op.setStatus("Polled Timing", "pass", "Timing poll complete");
      } finally {
        op.finish();
      }
    });

    elements.pollM8tDiagBtn?.addEventListener("click", async () => {
      const op = beginOperation();
      try {
        op.setStatus("Polling M8T...", "neutral", "Polling TIMEGPS, TIMELS, SBAS, TIM-TOS/VRFY/FCHG, MON-HW2/IO/MSGPP/TXBUF/RXBUF...");
        const steps = [
          () => sendUbxPollWait(U.encodePoll(U.CLASS_NAV, 0x20), U.CLASS_NAV, 0x20, "Poll NAV-TIMEGPS", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodePoll(U.CLASS_NAV, 0x26), U.CLASS_NAV, 0x26, "Poll NAV-TIMELS", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodePoll(U.CLASS_NAV, 0x32), U.CLASS_NAV, 0x32, "Poll NAV-SBAS", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodePoll(U.CLASS_TIM, 0x12), U.CLASS_TIM, 0x12, "Poll TIM-TOS", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodePoll(U.CLASS_TIM, 0x06), U.CLASS_TIM, 0x06, "Poll TIM-VRFY", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodePoll(U.CLASS_TIM, 0x16), U.CLASS_TIM, 0x16, "Poll TIM-FCHG", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodeMonHw2Poll(), U.CLASS_MON, 0x0b, "Poll MON-HW2", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodeMonIoPoll(), U.CLASS_MON, 0x02, "Poll MON-IO", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodeMonMsgppPoll(), U.CLASS_MON, 0x06, "Poll MON-MSGPP", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodeMonTxbufPoll(), U.CLASS_MON, 0x08, "Poll MON-TXBUF", { timeoutMs: 1000 }),
          () => sendUbxPollWait(U.encodeMonRxbufPoll(), U.CLASS_MON, 0x07, "Poll MON-RXBUF", { timeoutMs: 1000 })
        ];
        let ok = 0;
        for (const fn of steps) {
          if (!op.isCurrent()) return;
          const r = await fn();
          if (r.dataReceived) ok += 1;
        }
        if (op.isCurrent()) {
          op.setStatus(ok > 0 ? `M8T Diag ${ok}/${steps.length}` : "No M8T Diag", ok > 0 ? "pass" : "warn", `Received ${ok} of ${steps.length} M8T diagnostic messages`);
        }
      } finally {
        op.finish();
      }
    });

    elements.pollSvinBtn?.addEventListener("click", async () => {
      const op = beginOperation();
      try {
        let res = await sendUbxPollWait(U.encodePoll(U.CLASS_NAV, 0x3b), U.CLASS_NAV, 0x3b, "Poll NAV-SVIN", { timeoutMs: 1100 });
        let src = "NAV-SVIN (01:3B)";
        if (!res.dataReceived && op.isCurrent()) {
          res = await sendUbxPollWait(U.encodePoll(U.CLASS_TIM, 0x04), U.CLASS_TIM, 0x04, "Poll TIM-SVIN", { timeoutMs: 1100 });
          if (res.dataReceived) src = "TIM-SVIN (0D:04)";
        }
        op.setStatus(res.dataReceived ? "SVIN OK" : "No SVIN", res.dataReceived ? "pass" : "warn", `${src} polled`);
      } finally {
        op.finish();
      }
    });

    elements.pollRfBtn?.addEventListener("click", async () => {
      const op = beginOperation();
      try {
        if (isValMode()) {
          const res = await sendUbxPollWait(U.encodeMonRfPoll(), U.CLASS_MON, 0x38, "Poll MON-RF", { timeoutMs: 1200 });
          op.setStatus(res.dataReceived ? "MON-RF OK" : "No MON-RF", res.dataReceived ? "pass" : "warn", "MON-RF polled");
        } else {
          const hw = await sendUbxPollWait(U.encodeMonHwPoll(), U.CLASS_MON, 0x09, "Poll MON-HW", { timeoutMs: 1200 });
          let rf = null;
          if (!hw.dataReceived && op.isCurrent()) {
            rf = await sendUbxPollWait(U.encodeMonRfPoll(), U.CLASS_MON, 0x38, "Poll MON-RF", { timeoutMs: 1200 });
          }
          const ok = Boolean(hw.dataReceived || rf?.dataReceived);
          op.setStatus(ok ? "RF Polled" : "No RF Reply", ok ? "pass" : "warn", ok ? "Antenna / RF diagnostics queried" : "No MON-HW or MON-RF reply received");
        }
      } finally {
        op.finish();
      }
    });

    elements.applyGnssBtn?.addEventListener("click", applyGnssConfig);
    const applyGnssPreset = (enabledIds) => {
      for (const [id, row] of gnssRowsById.entries()) {
        if (row.cb.disabled) continue;
        row.cb.checked = enabledIds.includes(id);
      }
      applyGnssConfig();
    };
    elements.presetGnssTripleBtn?.addEventListener("click", () => applyGnssPreset([0, 1, 2, 6]));
    elements.presetGnssDualBtn?.addEventListener("click", () => applyGnssPreset([0, 1, 3]));
    elements.presetGnssGpsBtn?.addEventListener("click", () => applyGnssPreset([0, 1]));

    [elements.prtDataBits, elements.prtParity, elements.prtStopBits].forEach((el) => {
      el?.addEventListener("change", updatePrtModeReadout);
    });
    elements.prtPortId?.addEventListener("change", () => {
      updateProtocolModeUi();
      const portId = clampInt(elements.prtPortId?.value, 0, 5, 1);
      if (isValMode()) {
        applyValgetToUi(state.valCache);
        if (isConnected() && !state.activeOpBusy) {
          pollValPortAndMsgout(portId);
        }
      } else {
        refreshMsgRatesForSelectedPort();
        if (state.cfgPrts[portId]) {
          applyCfgPrtToUi(state.cfgPrts[portId], false);
        }
      }
      scheduleRender();
    });
    elements.prtBaudSelect?.addEventListener("change", () => {
      state.baudSelectTouched = true;
      updateBaudWarningBanner();
    });
    elements.prtOutNmea?.addEventListener("change", renderNmeaWarning);
    elements.applyPrtBtn?.addEventListener("click", applyPrtConfig);
    elements.pollPrtBtn?.addEventListener("click", async () => {
      const op = beginOperation("prt");
      try {
        const portId = clampInt(elements.prtPortId?.value, 0, 5, 1);
        const res = await pollSinglePort(portId);
        if (!op.isCurrent()) return;
        op.setStatus(res.dataReceived || res.status === "ok" ? "Polled OK" : "No Reply", res.dataReceived || res.status === "ok" ? "pass" : "warn", `Port ${portId} polled`);
      } finally {
        op.finish();
      }
    });

    elements.applyMsgBtn?.addEventListener("click", applyMsgConfig);
    const applyMsgPreset = (enabledMap) => {
      for (const [key, row] of msgRowsByKey.entries()) {
        if (row.cb.disabled) continue;
        const rate = enabledMap[key] ?? 0;
        row.cb.checked = rate > 0;
        if (rate > 0) row.rateInput.value = String(rate);
        row.row.classList.toggle("active", rate > 0);
      }
      renderNmeaWarning();
      applyMsgConfig();
    };
    elements.presetGpsdoMsgBtn?.addEventListener("click", () => applyMsgPreset({
      "01:07": 1, "01:22": 1, "01:3B": 1, "0D:04": 1, "0D:01": 1, "F0:00": 1, "F0:04": 1
    }));
    elements.presetDiagMsgBtn?.addEventListener("click", () => applyMsgPreset({
      "01:07": 1, "01:35": 1, "01:04": 1, "01:22": 1, "01:21": 1, "01:26": 1, "01:3B": 1, "0D:04": 1,
      "0D:01": 1, "0A:09": 1, "0A:38": 1,
      "F0:00": 1, "F0:02": 1, "F0:03": 1, "F0:04": 1, "F0:08": 1
    }));
    elements.presetMinMsgBtn?.addEventListener("click", () => applyMsgPreset({
      "F0:00": 1, "F0:02": 1, "F0:03": 1, "F0:04": 1
    }));

    elements.applyNavRateBtn?.addEventListener("click", applyNavRateConfig);
    elements.applyTpBtn?.addEventListener("click", applyTpConfig);
    elements.tpIdx?.addEventListener("change", async () => {
      if (!isConnected() || isValMode()) return;
      const op = beginOperation("tp");
      try {
        const idx = Number(elements.tpIdx.value);
        await sendUbxPollWait(U.encodeCfgTp5Poll(idx), U.CLASS_CFG, 0x31, `Poll CFG-TP5 #${idx}`, { matchFn: (d) => d.data?.tpIdx === idx });
      } finally {
        op.finish();
      }
    });
    elements.tpPulseDef?.addEventListener("change", updateTpUnitLabels);
    elements.tpLenDef?.addEventListener("change", updateTpUnitLabels);
    elements.presetTp100msBtn?.addEventListener("click", () => {
      setSelectValue(elements.tpPulseDef, "0");
      setSelectValue(elements.tpLenDef, "1");
      setSelectValue(elements.tpSyncMode, "0");
      updateTpUnitLabels();
      if (elements.tpPeriodUnlocked) elements.tpPeriodUnlocked.value = "1000000";
      if (elements.tpLenUnlocked) elements.tpLenUnlocked.value = "0";
      if (elements.tpPeriodLocked) elements.tpPeriodLocked.value = "1000000";
      if (elements.tpLenLocked) elements.tpLenLocked.value = "100000";
      if (elements.tpActive) elements.tpActive.checked = true;
      if (elements.tpLockGnss) elements.tpLockGnss.checked = true;
      if (elements.tpLockedOther) elements.tpLockedOther.checked = true;
      if (elements.tpAlignTow) elements.tpAlignTow.checked = true;
      applyTpConfig();
    });
    elements.presetTp500msBtn?.addEventListener("click", () => {
      setSelectValue(elements.tpPulseDef, "0");
      setSelectValue(elements.tpLenDef, "1");
      setSelectValue(elements.tpSyncMode, "0");
      updateTpUnitLabels();
      if (elements.tpPeriodUnlocked) elements.tpPeriodUnlocked.value = "1000000";
      if (elements.tpLenUnlocked) elements.tpLenUnlocked.value = "0";
      if (elements.tpPeriodLocked) elements.tpPeriodLocked.value = "1000000";
      if (elements.tpLenLocked) elements.tpLenLocked.value = "500000";
      if (elements.tpActive) elements.tpActive.checked = true;
      if (elements.tpLockGnss) elements.tpLockGnss.checked = true;
      if (elements.tpLockedOther) elements.tpLockedOther.checked = true;
      if (elements.tpAlignTow) elements.tpAlignTow.checked = true;
      applyTpConfig();
    });

    elements.tmodePosType?.addEventListener("change", toggleTmodePosFields);
    elements.applyTmodeBtn?.addEventListener("click", applyTmodeConfig);
    elements.fillCurrentPosBtn?.addEventListener("click", () => {
      const fix = tracker?.getSnapshot()?.fix;
      if (!fix || (!Number.isFinite(fix.ecefX) && !Number.isFinite(fix.lat))) {
        setCardStatus("tmode", "No Fix", "warn", "Current ECEF/LLA fix not yet available in stream");
        return;
      }
      const posType = String(elements.tmodePosType?.value || "ecef");
      if (posType === "lla" && Number.isFinite(fix.lat) && Number.isFinite(fix.lon)) {
        if (elements.fixedLat) elements.fixedLat.value = Number(fix.lat).toFixed(8);
        if (elements.fixedLon) elements.fixedLon.value = Number(fix.lon).toFixed(8);
        if (elements.fixedAlt) elements.fixedAlt.value = Number(fix.height ?? fix.alt ?? 0).toFixed(4);
        setCardStatus("tmode", "Filled LLA", "pass", "Copied current fix coordinates (LLA)");
      } else if (Number.isFinite(fix.ecefX)) {
        if (elements.fixedX) elements.fixedX.value = Number(fix.ecefX).toFixed(4);
        if (elements.fixedY) elements.fixedY.value = Number(fix.ecefY).toFixed(4);
        if (elements.fixedZ) elements.fixedZ.value = Number(fix.ecefZ).toFixed(4);
        setCardStatus("tmode", "Filled ECEF", "pass", "Copied current NAV-POSECEF coordinates");
      } else if (Number.isFinite(fix.lat) && Number.isFinite(fix.lon)) {
        setSelectValue(elements.tmodePosType, "lla");
        toggleTmodePosFields();
        if (elements.fixedLat) elements.fixedLat.value = Number(fix.lat).toFixed(8);
        if (elements.fixedLon) elements.fixedLon.value = Number(fix.lon).toFixed(8);
        if (elements.fixedAlt) elements.fixedAlt.value = Number(fix.height ?? fix.alt ?? 0).toFixed(4);
        setCardStatus("tmode", "Filled LLA", "pass", "Copied current lat/lon/alt (switched format to LLA)");
      }
    });

    elements.fillSvinMeanBtn?.addEventListener("click", () => {
      const svin = tracker?.getSnapshot()?.navSvin;
      if (!svin || svin.protocol !== "UBX" || !Number.isFinite(svin.meanXM)) {
        setCardStatus("tmode", "No SVIN", "warn", "No UBX NAV-SVIN / TIM-SVIN mean ECEF available yet");
        return;
      }
      setSelectValue(elements.tmodePosType, "ecef");
      toggleTmodePosFields();
      if (elements.fixedX) elements.fixedX.value = Number(svin.meanXM).toFixed(4);
      if (elements.fixedY) elements.fixedY.value = Number(svin.meanYM).toFixed(4);
      if (elements.fixedZ) elements.fixedZ.value = Number(svin.meanZM).toFixed(4);
      setCardStatus("tmode", "Filled SVIN", "pass", `Copied ${svin.source || "SVIN"} mean ECEF (acc ${Number(svin.meanAccM).toFixed(3)} m)`);
    });

    elements.pollNavx5Btn?.addEventListener("click", pollNavx5Config);
    elements.applyNavx5Btn?.addEventListener("click", applyNavx5Config);

    elements.pollAntItfmBtn?.addEventListener("click", pollAntItfmConfig);
    elements.applyAntItfmBtn?.addEventListener("click", applyAntItfmConfig);

    elements.infProto?.addEventListener("change", refreshInfCheckboxesForSelection);
    elements.infPort?.addEventListener("change", refreshInfCheckboxesForSelection);
    elements.pollCfgInfBtn?.addEventListener("click", pollCfgInfConfig);
    elements.applyCfgInfBtn?.addEventListener("click", applyCfgInfConfig);

    elements.queryMonVerBtn?.addEventListener("click", async () => {
      const op = beginOperation();
      try {
        const res = await sendUbxPollWait(U.encodeMonVerPoll(), U.CLASS_MON, 0x04, "MON-VER", { timeoutMs: 1800 });
        op.setStatus(res.dataReceived ? "MON-VER OK" : "No Reply", res.dataReceived ? "pass" : "warn", "MON-VER (0A:04) queried");
      } finally {
        op.finish();
      }
    });

    // Reset buttons
    elements.rstHotBtn?.addEventListener("click", () => runReset(0x0000, 0x01, "Hot Start"));
    elements.rstWarmBtn?.addEventListener("click", () => runReset(0x0001, 0x01, "Warm Start"));
    elements.rstStopGnssBtn?.addEventListener("click", () => runReset(0x0000, 0x08, "Stop GNSS"));
    elements.rstStartGnssBtn?.addEventListener("click", () => runReset(0x0000, 0x09, "Start GNSS"));

    elements.rstColdBtn?.addEventListener("click", () => {
      if (requireDoubleClickArm("cold", elements.rstColdBtn, "Confirm Cold?")) {
        runReset(0xffff, 0x01, "Cold Start");
      }
    });
    elements.rstSwBtn?.addEventListener("click", () => {
      if (requireDoubleClickArm("sw", elements.rstSwBtn, "Confirm SW Reset?")) {
        runReset(0x0000, 0x01, "Controlled SW Reset");
      }
    });
    elements.rstHwBtn?.addEventListener("click", () => {
      if (requireDoubleClickArm("hw", elements.rstHwBtn, "Confirm HW Reset?")) {
        runReset(0x0000, 0x00, "HW Watchdog Reset");
      }
    });
    elements.rstFactoryBtn?.addEventListener("click", () => {
      if (requireDoubleClickArm("factory", elements.rstFactoryBtn, "Confirm Factory?")) {
        runReset(0xffff, 0x01, "Factory Reset + Cold", true);
      }
    });
  }

  function saveUiPrefs() {
    try {
      localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify({
        genMode: getGenMode(),
        valLayers: getValLayers(),
        valGetLayer: getValGetLayer(),
        trendLimit: state.trendLimit
      }));
    } catch (_) {
      // ignore storage errors
    }
  }

  function loadUiPrefs() {
    try {
      const raw = localStorage.getItem(UI_PREFS_STORAGE_KEY);
      if (!raw) return;
      const prefs = JSON.parse(raw);
      if (prefs?.genMode) setSelectValue(elements.genSelect, prefs.genMode);
      if (prefs?.valLayers) setSelectValue(elements.valLayers, prefs.valLayers);
      if (prefs?.valGetLayer !== undefined) setSelectValue(elements.valGetLayer, prefs.valGetLayer);
      if (prefs?.trendLimit) {
        state.trendLimit = clampInt(prefs.trendLimit, 30, 1000, 180);
        setSelectValue(elements.trendLimit, state.trendLimit);
      }
    } catch (_) {
      // ignore parse errors
    }
  }

  // ---- Global lifecycle hooks ----

  window.onUbloxBinaryFrame = onUbloxBinaryFrame;
  window.onUbloxNmeaFrame = onUbloxNmeaFrame;

  window.onUbloxConnectionChange = (connected, label) => {
    state.connected = Boolean(connected);
    if (connected) {
      state.activeOpBusy = false;
      clearCardStatuses();
      setCommandStatus("Ready", "neutral", `${label || "Connected"} · Click 'Read settings' to poll u-blox module`);
    } else {
      state.baudSelectTouched = false;
      cancelPendingWaiters();
      state.activeOpSeq += 1;
      state.activeOpBusy = false;
      disarmAllButtons();
      clearCardStatuses();
      updateBaudWarningBanner();
      setCommandStatus("Idle", "neutral", label || "Port disconnected");
    }
    updateButtonsEnabled();
    scheduleRender();
  };

  window.onUbloxTabChange = (tabId) => {
    if (tabId !== "ubloxTab") return;
    renderTelemetry();
    if (isConnected() && !state.monVer && !state.activeOpBusy) {
      sendUbxPollWait(U.encodeMonVerPoll(), U.CLASS_MON, 0x04, "MON-VER", { timeoutMs: 1400 });
    }
  };

  window.onUbloxDataReset = () => {
    state.monVer = null;
    state.valProbeSupported = null;
    state.cfgPrt = null;
    state.cfgPrts = {};
    state.cfgGnss = null;
    state.cfgRate = null;
    state.cfgNav5 = null;
    state.cfgNavx5 = null;
    state.cfgSbas = null;
    state.cfgNmea = null;
    state.cfgTp5 = null;
    state.cfgTmode2 = null;
    state.cfgTmode3 = null;
    state.cfgAnt = null;
    state.cfgItfm = null;
    state.cfgInfByProto = {};
    state.cfgMsgRates = {};
    state.cfgMsgRatesFull = {};
    state.valCache = {};
    state.unsupportedValKeys.clear();
    state.unsupportedMsgKeys.clear();
    state.unsupportedGnssIds.clear();
    state.msgNoReplyKeys.clear();
    state.monHw = null;
    state.monHw2 = null;
    state.monIo = null;
    state.monMsgpp = null;
    state.monTxbuf = null;
    state.monRxbuf = null;
    state.monRf = null;
    state.lastMonRfAt = 0;
    state.navTimeGps = null;
    state.navSbas = null;
    state.timTos = null;
    state.timVrfy = null;
    state.timFchg = null;
    state.txtLines = [];
    state.antennaFromTxt = "";
    for (const k of Object.keys(state.trends)) {
      state.trends[k] = [];
    }
    if (elements.txtLog) {
      elements.txtLog.textContent = "No MON-VER or u-blox $G*TXT messages received yet.";
    }
    cancelPendingWaiters();
    state.activeOpSeq += 1;
    state.activeOpBusy = false;
    disarmAllButtons();
    updateProtocolModeUi();
    updateButtonsEnabled();
    clearCardStatuses();
    renderTrendCharts();
    scheduleRender();
  };

  window.ubloxSetHeaderStatus = (label, tone, detail) => {
    setCommandStatus(label, tone, detail, "header");
  };

  window.ubloxRefreshAfterProfileImport = () => {
    updateProtocolModeUi();
    updatePrtModeReadout();
    updateTpUnitLabels();
    toggleTmodePosFields();
    renderNmeaWarning();
    scheduleRender();
  };

  // Init
  loadUiPrefs();
  populateSelectOptions();
  buildGnssRows();
  buildMessageGrids();
  updatePrtModeReadout();
  updateTpUnitLabels();
  toggleTmodePosFields();
  updateProtocolModeUi();
  bindEvents();
  window.addEventListener("resize", () => {
    renderTrendCharts();
  });
  updateButtonsEnabled();
  renderTelemetry();
})();
