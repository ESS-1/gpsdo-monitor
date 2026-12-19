(function () {
  "use strict";

  const A = window.AllystarProtocol;
  const G = window.GnssTracker;
  const S = window.GpsdoStream;
  const UI_PREFS_STORAGE_KEY = "gpsdoAllystarUiPrefs";

  const elements = {
    genSelect: document.getElementById("allystarGenSelect"),
    readBtn: document.getElementById("allystarReadBtn"),
    saveNvramBtn: document.getElementById("allystarSaveNvramBtn"),
    loadNvramBtn: document.getElementById("allystarLoadNvramBtn"),
    clearNvramBtn: document.getElementById("allystarClearNvramBtn"),
    versionValue: document.getElementById("allystarVersionValue"),
    fixSummary: document.getElementById("allystarFixSummary"),
    moduleMeta: document.getElementById("allystarModuleMeta"),
    protoSummary: document.getElementById("allystarProtoSummary"),
    portBaud: document.getElementById("allystarPortBaud"),
    constellationSummary: document.getElementById("allystarConstellationSummary"),
    constellationDetail: document.getElementById("allystarConstellationDetail"),
    cmdStatus: document.getElementById("allystarCmdStatus"),
    cmdDetail: document.getElementById("allystarCmdDetail"),
    baudWarning: document.getElementById("allystarBaudWarning"),
    nmeaWarning: document.getElementById("allystarNmeaWarning"),
    pollClockBtn: document.getElementById("allystarPollClockBtn"),
    pollSvinBtn: document.getElementById("allystarPollSvinBtn"),
    timingStreamState: document.getElementById("allystarTimingStreamState"),
    clkDriftValue: document.getElementById("allystarClkDriftValue"),
    clkDriftDetail: document.getElementById("allystarClkDriftDetail"),
    clkAccValue: document.getElementById("allystarClkAccValue"),
    clkAccDetail: document.getElementById("allystarClkAccDetail"),
    tpQerrValue: document.getElementById("allystarTpQerrValue"),
    tpQerrDetail: document.getElementById("allystarTpQerrDetail"),
    navTimeValue: document.getElementById("allystarNavTimeValue"),
    navTimeDetail: document.getElementById("allystarNavTimeDetail"),
    timeUtcValue: document.getElementById("allystarTimeUtcValue"),
    timeUtcDetail: document.getElementById("allystarTimeUtcDetail"),
    svinStateValue: document.getElementById("allystarSvinStateValue"),
    svinProgressDetail: document.getElementById("allystarSvinProgressDetail"),
    svinSigmaValue: document.getElementById("allystarSvinSigmaValue"),
    svinSigmaDetail: document.getElementById("allystarSvinSigmaDetail"),
    monVerShortValue: document.getElementById("allystarMonVerShortValue"),
    monVerExtDetail: document.getElementById("allystarMonVerExtDetail"),
    timingMsgValue: document.getElementById("allystarTimingMsgValue"),
    timingMsgDetail: document.getElementById("allystarTimingMsgDetail"),
    navsatMaskHex: document.getElementById("allystarNavsatMaskHex"),
    applyNavsatBtn: document.getElementById("allystarApplyNavsatBtn"),
    presetSingleBandBtn: document.getElementById("allystarPresetSingleBandBtn"),
    presetDualBandBtn: document.getElementById("allystarPresetDualBandBtn"),
    prtPortId: document.getElementById("allystarPrtPortId"),
    prtBaudSelect: document.getElementById("allystarPrtBaudSelect"),
    prtVariantSelect: document.getElementById("allystarPrtVariantSelect"),
    prtProtoBox: document.getElementById("allystarPrtProtoBox"),
    prtInAsbin: document.getElementById("allystarPrtInAsbin"),
    prtInNmea: document.getElementById("allystarPrtInNmea"),
    prtInRtcm: document.getElementById("allystarPrtInRtcm"),
    prtOutAsbin: document.getElementById("allystarPrtOutAsbin"),
    prtOutNmea: document.getElementById("allystarPrtOutNmea"),
    prtOutRtcm: document.getElementById("allystarPrtOutRtcm"),
    portPrtMeta: document.getElementById("allystarPortPrtMeta"),
    openPrtAdvBtn: document.getElementById("allystarOpenPrtAdvBtn"),
    portBaudHint: document.getElementById("allystarPortBaudHint"),
    applyPrtBtn: document.getElementById("allystarApplyPrtBtn"),
    pollPrtBtn: document.getElementById("allystarPollPrtBtn"),
    prtAdvDialog: document.getElementById("allystarPrtAdvDialog"),
    closePrtAdvBtn: document.getElementById("allystarClosePrtAdvBtn"),
    prtAdvMeta: document.getElementById("allystarPrtAdvMeta"),
    prtAdvDataBits: document.getElementById("allystarPrtAdvDataBits"),
    prtAdvParity: document.getElementById("allystarPrtAdvParity"),
    prtAdvStopBits: document.getElementById("allystarPrtAdvStopBits"),
    prtAdvModePreview: document.getElementById("allystarPrtAdvModePreview"),
    prtAdvCachedInfo: document.getElementById("allystarPrtAdvCachedInfo"),
    applyPrtAdvBtn: document.getElementById("allystarApplyPrtAdvBtn"),
    resetPrtAdvDefaultBtn: document.getElementById("allystarResetPrtAdvDefaultBtn"),
    msgGrid: document.getElementById("allystarMsgGrid"),
    nmeaMsgGrid: document.getElementById("allystarNmeaMsgGrid"),
    applyMsgBtn: document.getElementById("allystarApplyMsgBtn"),
    presetGpsdoMsgBtn: document.getElementById("allystarPresetGpsdoMsgBtn"),
    presetDiagMsgBtn: document.getElementById("allystarPresetDiagMsgBtn"),
    presetNavFullMsgBtn: document.getElementById("allystarPresetNavFullMsgBtn"),
    rateSelect: document.getElementById("allystarRateSelect"),
    navRate: document.getElementById("allystarNavRate"),
    timeRef: document.getElementById("allystarTimeRef"),
    applyRateBtn: document.getElementById("allystarApplyRateBtn"),
    elevTrk: document.getElementById("allystarElevTrk"),
    elevNav: document.getElementById("allystarElevNav"),
    spdHoldMs: document.getElementById("allystarSpdHoldMs"),
    pdopMax: document.getElementById("allystarPdopMax"),
    tdopMax: document.getElementById("allystarTdopMax"),
    spdHoldCmReadout: document.getElementById("allystarSpdHoldCmReadout"),
    applyFiltersBtn: document.getElementById("allystarApplyFiltersBtn"),
    heightMode: document.getElementById("allystarHeightMode"),
    heightFixed: document.getElementById("allystarHeightFixed"),
    heightMin: document.getElementById("allystarHeightMin"),
    heightMax: document.getElementById("allystarHeightMax"),
    sbasMode: document.getElementById("allystarSbasMode"),
    sbasMax: document.getElementById("allystarSbasMax"),
    nmeaVerSelect: document.getElementById("allystarNmeaVerSelect"),
    nmeaMaxSv: document.getElementById("allystarNmeaMaxSv"),
    envExtraReadout: document.getElementById("allystarEnvExtraReadout"),
    applyEnvNmeaBtn: document.getElementById("allystarApplyEnvNmeaBtn"),
    ppsVariantNote: document.getElementById("allystarPpsVariantNote"),
    ppsPeriodUs: document.getElementById("allystarPpsPeriodUs"),
    ppsWidthUs: document.getElementById("allystarPpsWidthUs"),
    ppsDutyPct: document.getElementById("allystarPpsDutyPct"),
    ppsOffsetNs: document.getElementById("allystarPpsOffsetNs"),
    ppsPolarity: document.getElementById("allystarPpsPolarity"),
    ppsSync: document.getElementById("allystarPpsSync"),
    ppsGpio: document.getElementById("allystarPpsGpio"),
    applyPpsBtn: document.getElementById("allystarApplyPpsBtn"),
    presetPps100msBtn: document.getElementById("allystarPresetPps100msBtn"),
    presetPps500msBtn: document.getElementById("allystarPresetPps500msBtn"),
    surveyMinDur: document.getElementById("allystarSurveyMinDur"),
    surveyAccMm: document.getElementById("allystarSurveyAccMm"),
    surveyAccNote: document.getElementById("allystarSurveyAccNote"),
    applySurveyBtn: document.getElementById("allystarApplySurveyBtn"),
    fixedX: document.getElementById("allystarFixedX"),
    fixedY: document.getElementById("allystarFixedY"),
    fixedZ: document.getElementById("allystarFixedZ"),
    applyFixedEcefBtn: document.getElementById("allystarApplyFixedEcefBtn"),
    fillCurrentEcefBtn: document.getElementById("allystarFillCurrentEcefBtn"),
    fixedLat: document.getElementById("allystarFixedLat"),
    fixedLon: document.getElementById("allystarFixedLon"),
    fixedAlt: document.getElementById("allystarFixedAlt"),
    fixedLlaFormat: document.getElementById("allystarFixedLlaFormat"),
    applyFixedLlaBtn: document.getElementById("allystarApplyFixedLlaBtn"),
    fillCurrentLlaBtn: document.getElementById("allystarFillCurrentLlaBtn"),
    antennaBadge: document.getElementById("allystarAntennaBadge"),
    monVerDetailBadge: document.getElementById("allystarMonVerDetailBadge"),
    queryMonVerBtn: document.getElementById("allystarQueryMonVerBtn"),
    infProto: document.getElementById("allystarInfProto"),
    infErr: document.getElementById("allystarInfErr"),
    infWarn: document.getElementById("allystarInfWarn"),
    infNotice: document.getElementById("allystarInfNotice"),
    infTest: document.getElementById("allystarInfTest"),
    infDebug: document.getElementById("allystarInfDebug"),
    pollCfgInfBtn: document.getElementById("allystarPollCfgInfBtn"),
    applyCfgInfBtn: document.getElementById("allystarApplyCfgInfBtn"),
    txtLog: document.getElementById("allystarTxtLog"),
    simpleHotBtn: document.getElementById("allystarSimpleHotBtn"),
    simpleWarmBtn: document.getElementById("allystarSimpleWarmBtn"),
    simpleColdBtn: document.getElementById("allystarSimpleColdBtn"),
    simpleHwBtn: document.getElementById("allystarSimpleHwBtn"),
    rstHotBtn: document.getElementById("allystarRstHotBtn"),
    rstWarmBtn: document.getElementById("allystarRstWarmBtn"),
    rstColdBtn: document.getElementById("allystarRstColdBtn"),
    rstFactoryBtn: document.getElementById("allystarRstFactoryBtn")
  };

  const tracker = G?.sharedTracker || null;
  const msgRowsByKey = new Map();
  const cardFeedback = new Map();

  document.querySelectorAll("[data-allystar-card-status]").forEach((container) => {
    const key = container.dataset.allystarCardStatus;
    const badge = container.querySelector(".result");
    const detail = container.querySelector(".summary-subtext");
    if (key && badge && detail) {
      cardFeedback.set(key, { container, badge, detail });
    }
  });

  const state = {
    connected: false,
    monVer: null,
    cfgPrt: null,
    cfgPrts: {},
    cfgNavsat: null,
    cfgRate: null,
    cfgPps: null,
    cfgPpsVariantDetected: null,
    cfgElev: null,
    cfgDop: null,
    cfgSpdhold: null,
    cfgHeight: null,
    cfgSbas: null,
    cfgNmea: null,
    cfgNmeaver: null,
    cfgSurvey: null,
    cfgFixedEcef: null,
    cfgFixedLla: null,
    cfgInf: null,
    cfgMsgRates: {},
    unsupportedCfg: new Set(),
    unsupportedCfgMsg: new Set(),
    noReplyCfg: new Set(),
    baudSelectTouched: false,
    pendingAck: null,
    pendingPoll: null,
    activeOpSeq: 0,
    activeOpBusy: false,
    readingSettings: false,
    clearNvramArmed: false,
    clearNvramTimer: null,
    factoryArmed: false,
    factoryTimer: null,
    renderTimer: null
  };

  function hasActiveAsbinLink() {
    const bin = window.gpsdoGetStats?.()?.binarySummary;
    return Boolean(
      state.monVer ||
      state.cfgPrt ||
      state.cfgNavsat ||
      state.cfgPps ||
      state.cfgElev ||
      state.cfgDop ||
      state.cfgSpdhold ||
      state.cfgNmeaver ||
      (bin?.asbinValid || 0) > 0
    );
  }

  function updateFirmwareCapabilityHints() {
    if (!hasActiveAsbinLink()) return;
    if (
      ["06:12", "06:13", "06:14"].every((c) => state.noReplyCfg.has(c) || state.unsupportedCfg.has(c)) &&
      cardFeedback.get("timing")?.container.hidden
    ) {
      setCardStatus(
        "timing",
        "Timing-only",
        "neutral",
        "CFG-SURVEY / FIXEDECEF / FIXEDLLA (06:12–06:14) did not reply — Timing firmware feature (absent in standard HD8029)"
      );
    }
    if (
      (state.noReplyCfg.has("06:04") || state.unsupportedCfg.has("06:04")) &&
      cardFeedback.get("rate")?.container.hidden
    ) {
      setCardStatus(
        "rate",
        "Fixed 1 Hz?",
        "neutral",
        "CFG-RATE (06:04) did not reply on Read settings — firmware may lock rate at 1 Hz"
      );
    }
    if (
      (state.noReplyCfg.has("06:02") || state.unsupportedCfg.has("06:02")) &&
      state.monVer &&
      cardFeedback.get("info")?.container.hidden
    ) {
      setCardStatus(
        "info",
        "MON-VER OK",
        "neutral",
        "MON-VER (0A:04) works; CFG-INF (06:02) did not reply on this firmware"
      );
    }
  }

  function isConnected() {
    return window.gpsdoSerialIsConnected?.() === true;
  }

  function clampInt(val, min, max, fallback) {
    const n = Math.round(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function clampNum(val, min, max, fallback) {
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
      if (tone === "pass" || label === "Sent (no ACK)") {
        window.allystarProfileClearCardMarks?.(cardKey);
        if (cardKey === "prtAdv") {
          window.allystarProfileClearCardMarks?.("prt");
        }
      }
    }
  }

  function updateButtonsEnabled() {
    const connected = isConnected();
    state.connected = connected;
    const disabled = !connected || state.activeOpBusy;
    const actionButtons = [
      elements.readBtn,
      elements.saveNvramBtn,
      elements.loadNvramBtn,
      elements.clearNvramBtn,
      elements.pollClockBtn,
      elements.pollSvinBtn,
      elements.applyNavsatBtn,
      elements.presetSingleBandBtn,
      elements.presetDualBandBtn,
      elements.applyPrtBtn,
      elements.pollPrtBtn,
      elements.applyPrtAdvBtn,
      elements.applyMsgBtn,
      elements.presetGpsdoMsgBtn,
      elements.presetDiagMsgBtn,
      elements.presetNavFullMsgBtn,
      elements.applyRateBtn,
      elements.applyFiltersBtn,
      elements.applyEnvNmeaBtn,
      elements.applyPpsBtn,
      elements.presetPps100msBtn,
      elements.presetPps500msBtn,
      elements.applySurveyBtn,
      elements.applyFixedEcefBtn,
      elements.fillCurrentEcefBtn,
      elements.applyFixedLlaBtn,
      elements.fillCurrentLlaBtn,
      elements.queryMonVerBtn,
      elements.pollCfgInfBtn,
      elements.applyCfgInfBtn,
      elements.simpleHotBtn,
      elements.simpleWarmBtn,
      elements.simpleColdBtn,
      elements.simpleHwBtn,
      elements.rstHotBtn,
      elements.rstWarmBtn,
      elements.rstColdBtn,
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
    if (pending.ackGraceTimer !== null) window.clearTimeout(pending.ackGraceTimer);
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

  function sendAsbinSetWaitAck(packet, cls, id, description, timeoutMs) {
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
      }, timeoutMs || 3500);

      window.gpsdoSerialWriteBytes(packet)
        .then(() => {
          window.terminalLogTx?.(
            "TX-ASBIN",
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

  function sendAsbinPollWaitAck(packet, cls, id, expectedType, label, timeoutMs, matchFn) {
    if (!isConnected() || !packet) {
      return Promise.resolve({ sent: false, acked: null, dataReceived: false, status: "disconnected" });
    }
    resolvePendingPoll({ sent: false, acked: null, dataReceived: false, status: "superseded" });
    const targetKey = `${S.hexByte(cls)}:${S.hexByte(id)}`;
    return new Promise((resolve) => {
      const entry = {
        targetKey,
        expectedType,
        matchFn: typeof matchFn === "function" ? matchFn : null,
        allowDataOnly: true,
        acked: null,
        dataReceived: false,
        lastDecoded: null,
        graceTimer: null,
        ackGraceTimer: null,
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
            status: entry.dataReceived ? "data_timeout" : (entry.acked === true ? "ack" : "timeout")
          });
        }
      }, timeoutMs || 2800);

      window.gpsdoSerialWriteBytes(packet)
        .then(() => {
          const text = label && label.includes(targetKey) ? label : `${label || expectedType} (${targetKey})`;
          window.terminalLogTx?.("TX-ASBIN", text, S.formatHexBytes(packet));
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

  async function sendAsbinFireForget(packet, cls, id, description) {
    if (!isConnected() || !packet) return false;
    const targetKey = `${S.hexByte(cls)}:${S.hexByte(id)}`;
    await window.gpsdoSerialWriteBytes(packet);
    window.terminalLogTx?.("TX-ASBIN", `${description} (${targetKey})`, S.formatHexBytes(packet));
    return true;
  }

  function resetClearNvramArm() {
    state.clearNvramArmed = false;
    if (state.clearNvramTimer !== null) {
      window.clearTimeout(state.clearNvramTimer);
      state.clearNvramTimer = null;
    }
    if (elements.clearNvramBtn) {
      elements.clearNvramBtn.textContent = "Clear NVRAM";
    }
  }

  function resetFactoryArm() {
    state.factoryArmed = false;
    if (state.factoryTimer !== null) {
      window.clearTimeout(state.factoryTimer);
      state.factoryTimer = null;
    }
    if (elements.rstFactoryBtn) {
      elements.rstFactoryBtn.textContent = "Factory Reset";
    }
  }

  function resetAllSafetyArms(except) {
    if (except !== "clearNvram") resetClearNvramArm();
    if (except !== "factory") resetFactoryArm();
  }

  function getNavsatCheckboxBits() {
    let cbBits = 0;
    let knownMask = 0;
    document.querySelectorAll("[data-asbin-band]").forEach((cb) => {
      const bit = Number(cb.dataset.asbinBand);
      if (Number.isFinite(bit)) {
        knownMask = (knownMask | bit) >>> 0;
        if (cb.checked) cbBits = (cbBits | bit) >>> 0;
      }
    });
    return { cbBits: cbBits >>> 0, knownMask: knownMask >>> 0 };
  }

  function parseNavsatHexInput() {
    if (!elements.navsatMaskHex) return null;
    const raw = elements.navsatMaskHex.value.trim();
    if (!raw || !/^(?:0x)?[0-9a-fA-F]+$/i.test(raw)) return null;
    const parsed = parseInt(raw, 16);
    return Number.isFinite(parsed) ? (parsed >>> 0) : null;
  }

  function getNavsatMaskFromUi() {
    const { cbBits, knownMask } = getNavsatCheckboxBits();
    const parsed = parseNavsatHexInput();
    if (parsed !== null) {
      return ((parsed & ~knownMask) | cbBits) >>> 0;
    }
    return cbBits >>> 0;
  }

  function setNavsatMaskToUi(mask, fromModule) {
    const m = (Number(mask) || 0) >>> 0;
    document.querySelectorAll("[data-asbin-band]").forEach((cb) => {
      const bit = Number(cb.dataset.asbinBand);
      if (Number.isFinite(bit)) {
        cb.checked = (m & bit) !== 0;
      }
    });
    if (elements.navsatMaskHex) {
      elements.navsatMaskHex.value = `0x${m.toString(16).toUpperCase().padStart(8, "0")}`;
    }
    if (fromModule) {
      window.allystarProfileClearCardMarks?.("navsat");
    }
  }

  function syncNavsatHexFromCheckboxes() {
    const mask = getNavsatMaskFromUi();
    if (elements.navsatMaskHex) {
      elements.navsatMaskHex.value = `0x${mask.toString(16).toUpperCase().padStart(8, "0")}`;
    }
  }

  function syncNavsatCheckboxesFromHex() {
    if (!elements.navsatMaskHex) return;
    const raw = elements.navsatMaskHex.value.trim();
    if (!raw || !/^(?:0x)?[0-9a-fA-F]+$/i.test(raw)) return;
    const parsed = parseInt(raw, 16);
    if (!Number.isFinite(parsed)) return;
    const m = parsed >>> 0;
    document.querySelectorAll("[data-asbin-band]").forEach((cb) => {
      const bit = Number(cb.dataset.asbinBand);
      if (Number.isFinite(bit)) {
        cb.checked = (m & bit) !== 0;
      }
    });
  }

  function computeUartModeMask() {
    const dataBits = Number(elements.prtAdvDataBits?.value || 8);
    const parity = elements.prtAdvParity?.value || "N";
    const stopBits = String(elements.prtAdvStopBits?.value || "1");
    const charLenMap = { 5: 0, 6: 1, 7: 2, 8: 3 };
    const parityMap = { E: 0, O: 1, N: 4 };
    const stopMap = { "1": 0, "1.5": 1, "2": 2 };
    const charBits = charLenMap[dataBits] ?? 3;
    const parityBits = parityMap[parity] ?? 4;
    const stopBitsVal = stopMap[stopBits] ?? 0;
    return (((charBits << 6) | (parityBits << 9) | (stopBitsVal << 12)) >>> 0);
  }

  function decodeUartModeMask(mode) {
    const m = Number(mode) >>> 0;
    const charMap = { 0: 5, 1: 6, 2: 7, 3: 8 };
    const parityMap = { 0: "E", 1: "O", 4: "N", 5: "N" };
    const stopMap = { 0: "1", 1: "1.5", 2: "2" };
    return {
      dataBits: charMap[(m >> 6) & 0x03] ?? 8,
      parity: parityMap[(m >> 9) & 0x07] ?? "N",
      stopBits: stopMap[(m >> 12) & 0x03] ?? "1"
    };
  }

  function resolvePrtVariant() {
    const sel = elements.prtVariantSelect?.value || "auto";
    if (sel === "standard" || sel === "extended20") return sel;
    return state.cfgPrt?.variant || "standard";
  }

  function updatePrtAdvPreview() {
    const mode = computeUartModeMask();
    const label = `${elements.prtAdvDataBits?.value || "8"}${elements.prtAdvParity?.value || "N"}${elements.prtAdvStopBits?.value || "1"} · 0x${mode.toString(16).toUpperCase().padStart(4, "0")}`;
    if (elements.prtAdvModePreview) {
      elements.prtAdvModePreview.textContent = label;
    }
    const variant = resolvePrtVariant();
    const pid = clampInt(elements.prtPortId?.value, 0, 4, 0);
    if (elements.portPrtMeta) {
      elements.portPrtMeta.textContent = variant === "extended20"
        ? `Port ${pid} · 20B (${label})`
        : `Port ${pid} · Standard 8B`;
    }
    if (elements.prtAdvCachedInfo) {
      const cached = state.cfgPrts[pid];
      if (cached) {
        if (cached.variant === "extended20") {
          const dec = decodeUartModeMask(cached.mode ?? 0x08c0);
          const hexMode = (Number(cached.mode ?? 0x08c0) >>> 0).toString(16).toUpperCase().padStart(4, "0");
          const inHex = (Number(cached.inProtoMask ?? 0) & 0xffff).toString(16).toUpperCase().padStart(2, "0");
          const outHex = (Number(cached.outProtoMask ?? 0) & 0xffff).toString(16).toUpperCase().padStart(2, "0");
          elements.prtAdvCachedInfo.textContent =
            `Polled Port ${cached.portId} (20B): ${cached.baudRate} bps, ${dec.dataBits}${dec.parity}${dec.stopBits} (0x${hexMode}), in 0x${inHex}, out 0x${outHex}`;
        } else {
          elements.prtAdvCachedInfo.textContent =
            `Polled Port ${cached.portId} (8B): ${cached.baudRate} bps · Applying 20B will also write framing & protocol masks`;
        }
      } else {
        elements.prtAdvCachedInfo.textContent =
          `Port ${pid} not polled yet · Applying 20B uses port, baud & protocol masks from CFG-PRT card.`;
      }
    }
    if (elements.prtProtoBox) {
      elements.prtProtoBox.style.opacity = variant === "extended20" ? "1" : "0.62";
    }
  }

  function getMsgRowRate(key) {
    const entry = msgRowsByKey.get(key);
    if (!entry) return 0;
    return entry.cb.checked ? clampInt(entry.rateInput.value, 1, 255, 1) : 0;
  }

  function setMsgRowRate(key, rateValue) {
    const entry = msgRowsByKey.get(key);
    const rate = clampInt(rateValue, 0, 255, 0);
    if (entry) {
      const enabled = rate > 0;
      entry.cb.checked = enabled;
      entry.row.classList.toggle("active", enabled);
      if (enabled) {
        entry.rateInput.value = String(rate);
      } else if (clampInt(entry.rateInput.value, 1, 255, 0) < 1) {
        entry.rateInput.value = "1";
      }
    }
    return rate;
  }

  function createMsgRow(msg, isNmea) {
    const row = document.createElement("div");
    row.className = "msg-item";

    const cbId = `allystarMsgCb_${msg.key.replace(/[^a-zA-Z0-9]/g, "_")}`;
    const labelEl = document.createElement("label");
    labelEl.className = "msg-item-toggle";
    labelEl.setAttribute("for", cbId);

    const title = document.createElement("span");
    title.className = "msg-item-name";
    title.textContent = isNmea ? `NMEA ${msg.name} (${msg.key})` : `${msg.name} (${msg.key})`;

    const desc = document.createElement("span");
    desc.className = "msg-item-desc";
    desc.textContent = msg.desc;

    labelEl.appendChild(title);
    labelEl.appendChild(desc);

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
    rateInput.value = String(msg.defaultRate || 1);
    rateInput.className = "msg-rate-input";
    rateInput.setAttribute("aria-label", `${msg.name} divider`);
    rateInput.dataset.asbinRateKey = msg.key;

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = cbId;
    cb.className = "msg-enable-cb";
    cb.dataset.asbinMsgKey = msg.key;

    rateWrap.appendChild(ratePrefix);
    rateWrap.appendChild(rateInput);
    controls.appendChild(rateWrap);
    controls.appendChild(cb);
    row.appendChild(labelEl);
    row.appendChild(controls);

    cb.addEventListener("change", () => {
      row.classList.toggle("active", cb.checked);
      if (cb.checked && clampInt(rateInput.value, 1, 255, 0) < 1) {
        rateInput.value = "1";
      }
      updateNmeaWarning();
    });
    rateInput.addEventListener("change", () => {
      rateInput.value = String(clampInt(rateInput.value, 1, 255, 1));
    });

    msgRowsByKey.set(msg.key, { msg, isNmea, row, cb, rateInput, descEl: desc });
    return row;
  }

  function updateUnsupportedMsgUi() {
    msgRowsByKey.forEach((entry, key) => {
      const isNa = state.unsupportedCfgMsg.has(key);
      entry.row.classList.toggle("unsupported", isNa);
      if (entry.descEl) {
        entry.descEl.textContent = isNa ? `${entry.msg.desc} · n/a on module` : entry.msg.desc;
      }
    });
  }

  function buildMsgGrids() {
    msgRowsByKey.clear();
    if (elements.msgGrid) {
      elements.msgGrid.textContent = "";
      for (const msg of A.ALLYSTAR_NAV_MESSAGES) {
        elements.msgGrid.appendChild(createMsgRow(msg, false));
      }
    }
    if (elements.nmeaMsgGrid) {
      elements.nmeaMsgGrid.textContent = "";
      for (const msg of A.ALLYSTAR_NMEA_MESSAGES) {
        elements.nmeaMsgGrid.appendChild(createMsgRow(msg, true));
      }
    }
  }

  function updateNmeaWarning() {
    if (!elements.nmeaWarning) return;
    const variant = resolvePrtVariant();
    const nmeaOutOff = variant === "extended20" && elements.prtOutNmea && !elements.prtOutNmea.checked;
    const ggaKnownOff = Object.prototype.hasOwnProperty.call(state.cfgMsgRates, "F0:00")
      ? getMsgRowRate("F0:00") === 0
      : (msgRowsByKey.has("F0:00") && state.cfgMsgRates["F0:00"] !== undefined && getMsgRowRate("F0:00") === 0);
    const rmcKnownOff = Object.prototype.hasOwnProperty.call(state.cfgMsgRates, "F0:05")
      ? getMsgRowRate("F0:05") === 0
      : false;
    const userUncheckedCore =
      (msgRowsByKey.get("F0:00")?.cb.checked === false && Object.keys(state.cfgMsgRates).length > 0) ||
      (msgRowsByKey.get("F0:05")?.cb.checked === false && Object.keys(state.cfgMsgRates).length > 0);
    elements.nmeaWarning.hidden = !(nmeaOutOff || ggaKnownOff || rmcKnownOff || userUncheckedCore);
  }

  function updateBaudWarning() {
    const activeBaud = state.cfgPrt && Number(state.cfgPrt.baudRate) > 0
      ? Number(state.cfgPrt.baudRate)
      : null;
    const selectedBaud = Number(elements.prtBaudSelect?.value) || 0;
    const activeLow = activeBaud !== null && activeBaud < 57600;
    const selectedLow = selectedBaud > 0 && selectedBaud < 57600;

    if (elements.baudWarning) {
      if (activeLow) {
        elements.baudWarning.textContent =
          `Low module baud rate (${activeBaud} bps): under combined NMEA + ASBIN binary output, speeds below 57600 bps can drop frames. 115200 bps is standard for Allystar modules.`;
        elements.baudWarning.hidden = false;
      } else {
        elements.baudWarning.textContent = "";
        elements.baudWarning.hidden = true;
      }
    }
    if (elements.portBaudHint) {
      if (activeLow) {
        elements.portBaudHint.textContent = `Active baud (${activeBaud} bps) is below 57600 bps — 115200 bps recommended.`;
        elements.portBaudHint.hidden = false;
      } else if ((state.cfgPrt || state.baudSelectTouched) && selectedLow) {
        elements.portBaudHint.textContent = `Selected ${selectedBaud} bps may throttle high-rate ASBIN + NMEA traffic.`;
        elements.portBaudHint.hidden = false;
      } else {
        elements.portBaudHint.textContent = "";
        elements.portBaudHint.hidden = true;
      }
    }
  }

  function resolveEffectivePpsVariant() {
    const sel = elements.genSelect?.value || "auto";
    if (sel === "v1" || sel === "v2") return sel;
    return state.cfgPpsVariantDetected || "v2";
  }

  function updatePpsUiMode() {
    const v = resolveEffectivePpsVariant();
    const isV1 = v === "v1";
    if (elements.ppsVariantNote) {
      if (elements.genSelect?.value === "auto" && state.cfgPpsVariantDetected) {
        elements.ppsVariantNote.textContent = isV1
          ? "5B Cynosure I (auto-detected)"
          : "15B Cynosure II/III (auto-detected)";
      } else {
        elements.ppsVariantNote.textContent = isV1 ? "5B Cynosure I" : "15B Cynosure II/III";
      }
    }
    [elements.ppsPeriodUs, elements.ppsDutyPct, elements.ppsOffsetNs, elements.ppsSync, elements.ppsGpio].forEach((el) => {
      if (el) el.disabled = isV1;
    });
  }

  function syncDutyFromWidth() {
    const periodUs = clampNum(elements.ppsPeriodUs?.value, 1000, 10000000, 1000000);
    const widthUs = clampNum(elements.ppsWidthUs?.value, 0, periodUs - 1, 100000);
    if (elements.ppsDutyPct && periodUs > 0) {
      elements.ppsDutyPct.value = String(Number(((widthUs / periodUs) * 100).toFixed(4)));
    }
  }

  function syncWidthFromDuty() {
    const periodUs = clampNum(elements.ppsPeriodUs?.value, 1000, 10000000, 1000000);
    const dutyPct = clampNum(elements.ppsDutyPct?.value, 0, 99.9999, 10);
    if (elements.ppsWidthUs) {
      elements.ppsWidthUs.value = String(Math.round((periodUs * dutyPct) / 100));
    }
  }

  function updateSurveyAccNote() {
    const mm = clampNum(elements.surveyAccMm?.value, 0, 1e9, 5000);
    if (elements.surveyAccNote) {
      elements.surveyAccNote.textContent = `Target: ±${(mm / 1000).toFixed(2)} m`;
    }
  }

  function updateSpdHoldReadout() {
    const ms = clampNum(elements.spdHoldMs?.value, 0, 655.35, 0);
    const cms = Math.round(ms * 100);
    if (elements.spdHoldCmReadout) {
      elements.spdHoldCmReadout.textContent = `${cms} cm/s`;
    }
  }

  function applyCfgPrtToUi(prt) {
    state.cfgPrts[prt.portId] = prt;
    state.cfgPrt = prt;
    setSelectValue(elements.prtPortId, prt.portId, "Port");
    setSelectValue(elements.prtBaudSelect, prt.baudRate, "bps");
    state.baudSelectTouched = false;
    if (prt.variant === "extended20") {
      const inM = prt.inProtoMask ?? 0x07;
      const outM = prt.outProtoMask ?? 0x03;
      if (elements.prtInAsbin) elements.prtInAsbin.checked = (inM & 0x01) !== 0;
      if (elements.prtInNmea) elements.prtInNmea.checked = (inM & 0x02) !== 0;
      if (elements.prtInRtcm) elements.prtInRtcm.checked = (inM & 0x04) !== 0;
      if (elements.prtOutAsbin) elements.prtOutAsbin.checked = (outM & 0x01) !== 0;
      if (elements.prtOutNmea) elements.prtOutNmea.checked = (outM & 0x02) !== 0;
      if (elements.prtOutRtcm) elements.prtOutRtcm.checked = (outM & 0x04) !== 0;
      if (prt.mode !== null && prt.mode !== undefined) {
        const dec = decodeUartModeMask(prt.mode);
        setSelectValue(elements.prtAdvDataBits, dec.dataBits);
        setSelectValue(elements.prtAdvParity, dec.parity);
        setSelectValue(elements.prtAdvStopBits, dec.stopBits);
      }
    }
    updatePrtAdvPreview();
    updateNmeaWarning();
    updateBaudWarning();
    window.allystarProfileClearCardMarks?.("prt");
    window.allystarProfileClearCardMarks?.("prtAdv");
  }

  function applyCfgNavsatToUi(navsat) {
    state.cfgNavsat = navsat;
    setNavsatMaskToUi(navsat.enableMask, true);
  }

  function applyCfgRateToUi(rate) {
    state.cfgRate = rate;
    setSelectValue(elements.rateSelect, rate.measRateMs, "ms");
    if (elements.navRate) elements.navRate.value = String(rate.navRate ?? 1);
    setSelectValue(elements.timeRef, rate.timeRef ?? 0, "Ref");
    window.allystarProfileClearCardMarks?.("rate");
  }

  function applyCfgPpsToUi(pps) {
    state.cfgPps = pps;
    state.cfgPpsVariantDetected = pps.variant || "v2";
    if (elements.ppsPeriodUs) elements.ppsPeriodUs.value = String(pps.periodUs ?? 1000000);
    if (elements.ppsWidthUs) elements.ppsWidthUs.value = String(pps.widthUs ?? 100000);
    if (elements.ppsDutyPct) elements.ppsDutyPct.value = String(Number((pps.dutyPct ?? 10).toFixed(4)));
    if (elements.ppsOffsetNs) elements.ppsOffsetNs.value = String(pps.offsetNs ?? 0);
    setSelectValue(elements.ppsPolarity, pps.polarity ?? 1);
    setSelectValue(elements.ppsSync, pps.sync ?? 0);
    if (elements.ppsGpio) elements.ppsGpio.value = String(pps.gpio ?? 0);
    updatePpsUiMode();
    window.allystarProfileClearCardMarks?.("pps");
  }

  function applyCfgElevToUi(elev) {
    state.cfgElev = elev;
    if (elements.elevTrk && Number.isFinite(elev.trkDeg)) elements.elevTrk.value = String(Number(elev.trkDeg.toFixed(2)));
    if (elements.elevNav && Number.isFinite(elev.naviDeg)) elements.elevNav.value = String(Number(elev.naviDeg.toFixed(2)));
    window.allystarProfileClearCardMarks?.("filters");
  }

  function applyCfgDopToUi(dop) {
    state.cfgDop = dop;
    if (elements.pdopMax && Number.isFinite(dop.pDop)) elements.pdopMax.value = String(Number(dop.pDop.toFixed(2)));
    if (elements.tdopMax && Number.isFinite(dop.tDop)) elements.tdopMax.value = String(Number(dop.tDop.toFixed(2)));
    window.allystarProfileClearCardMarks?.("filters");
  }

  function applyCfgSpdholdToUi(spd) {
    state.cfgSpdhold = spd;
    if (elements.spdHoldMs && Number.isFinite(spd.thresholdMS)) elements.spdHoldMs.value = String(Number(spd.thresholdMS.toFixed(3)));
    updateSpdHoldReadout();
    window.allystarProfileClearCardMarks?.("filters");
  }

  function updateEnvExtraReadout() {
    if (!elements.envExtraReadout) return;
    const parts = [];
    if (state.cfgSbas) {
      if (state.cfgSbas.empty) {
        parts.push("SBAS (06:0E): empty reply");
      } else {
        const usageBits = [];
        const u = Number(state.cfgSbas.usage) || 0;
        if (u & 0x01) usageBits.push("Ranging");
        if (u & 0x02) usageBits.push("DiffCorr");
        if (u & 0x04) usageBits.push("Integrity");
        const usageLabel = usageBits.length > 0 ? usageBits.join("+") : `0x${S.hexByte(u)}`;
        const scanHex = (Number(state.cfgSbas.scanMode1 ?? 0) >>> 0).toString(16).toUpperCase().padStart(8, "0");
        parts.push(`SBAS usage: ${usageLabel} (0x${S.hexByte(u)}), scan 0x${scanHex}`);
      }
    }
    if (state.cfgNmea) {
      parts.push(`NMEA filter: 0x${S.hexByte(state.cfgNmea.filter ?? 0)}, flags: 0x${S.hexByte(state.cfgNmea.flags ?? 0)}`);
    }
    const hasData = parts.length > 0;
    elements.envExtraReadout.textContent = hasData
      ? parts.join(" · ")
      : "SBAS usage / NMEA flags: poll settings to inspect";
    elements.envExtraReadout.classList.toggle("has-data", hasData);
  }

  function applyCfgHeightToUi(h) {
    state.cfgHeight = h;
    if (h.mode !== null && h.mode !== undefined) {
      setSelectValue(elements.heightMode, h.mode, "Mode");
    }
    if (elements.heightMin && Number.isFinite(h.minHeight)) {
      elements.heightMin.value = String(Number(h.minHeight.toFixed(2)));
    }
    if (elements.heightMax && Number.isFinite(h.maxHeight)) {
      elements.heightMax.value = String(Number(h.maxHeight.toFixed(2)));
    }
    if (elements.heightFixed && Number.isFinite(h.fixedHeight)) {
      elements.heightFixed.value = String(Number(h.fixedHeight.toFixed(2)));
    }
    window.allystarProfileClearCardMarks?.("env");
  }

  function applyCfgSbasToUi(sbas) {
    state.cfgSbas = sbas;
    setSelectValue(elements.sbasMode, sbas.mode ? 1 : 0);
    if (elements.sbasMax) elements.sbasMax.value = String(sbas.empty ? 0 : (sbas.maxSbas ?? 3));
    updateEnvExtraReadout();
    window.allystarProfileClearCardMarks?.("env");
  }

  function applyCfgNmeaverToUi(ver) {
    state.cfgNmeaver = ver;
    setSelectValue(elements.nmeaVerSelect, ver.version, ver.label || "Ver");
    window.allystarProfileClearCardMarks?.("env");
  }

  function applyCfgNmeaToUi(nmea) {
    state.cfgNmea = nmea;
    if (!state.cfgNmeaver) {
      const mappedVer = A.cfgNmeaByteToNmeaver ? A.cfgNmeaByteToNmeaver(nmea.nmeaVersion) : nmea.nmeaVersion;
      setSelectValue(elements.nmeaVerSelect, mappedVer, "Ver");
    }
    if (elements.nmeaMaxSv) elements.nmeaMaxSv.value = String(nmea.numSV ?? 0);
    updateEnvExtraReadout();
    window.allystarProfileClearCardMarks?.("env");
  }

  function applyCfgSurveyToUi(survey) {
    state.cfgSurvey = survey;
    if (elements.surveyMinDur) elements.surveyMinDur.value = String(survey.minDurS ?? 60);
    if (elements.surveyAccMm) elements.surveyAccMm.value = String(survey.accLimitMm ?? 5000);
    updateSurveyAccNote();
    window.allystarProfileClearCardMarks?.("timing");
  }

  function applyCfgFixedEcefToUi(ecef) {
    state.cfgFixedEcef = ecef;
    if (elements.fixedX && Number.isFinite(ecef.xM)) elements.fixedX.value = String(Number(ecef.xM.toFixed(3)));
    if (elements.fixedY && Number.isFinite(ecef.yM)) elements.fixedY.value = String(Number(ecef.yM.toFixed(3)));
    if (elements.fixedZ && Number.isFinite(ecef.zM)) elements.fixedZ.value = String(Number(ecef.zM.toFixed(3)));
    window.allystarProfileClearCardMarks?.("timing");
  }

  function applyCfgFixedLlaToUi(lla) {
    state.cfgFixedLla = lla;
    if (elements.fixedLat && Number.isFinite(lla.latDeg)) elements.fixedLat.value = String(Number(lla.latDeg.toFixed(7)));
    if (elements.fixedLon && Number.isFinite(lla.lonDeg)) elements.fixedLon.value = String(Number(lla.lonDeg.toFixed(7)));
    if (elements.fixedAlt && Number.isFinite(lla.altM)) elements.fixedAlt.value = String(Number(lla.altM.toFixed(3)));
    if (lla.format) setSelectValue(elements.fixedLlaFormat, lla.format);
    window.allystarProfileClearCardMarks?.("timing");
  }

  function applyCfgInfToUi(inf) {
    state.cfgInf = inf;
    setSelectValue(elements.infProto, inf.protocolId ?? 0);
    const portIdx = clampInt(elements.prtPortId?.value, 0, 5, 0);
    const bits = inf.mask && inf.mask.length > portIdx ? inf.mask[portIdx] : (inf.mask?.[0] ?? 0);
    if (elements.infErr) elements.infErr.checked = (bits & 0x01) !== 0;
    if (elements.infWarn) elements.infWarn.checked = (bits & 0x02) !== 0;
    if (elements.infNotice) elements.infNotice.checked = (bits & 0x04) !== 0;
    if (elements.infTest) elements.infTest.checked = (bits & 0x08) !== 0;
    if (elements.infDebug) elements.infDebug.checked = (bits & 0x10) !== 0;
    window.allystarProfileClearCardMarks?.("info");
  }

  function applyCfgMsgToUi(data) {
    state.cfgMsgRates[data.targetKey] = data.rate;
    state.unsupportedCfgMsg.delete(data.targetKey);
    setMsgRowRate(data.targetKey, data.rate);
    const entry = msgRowsByKey.get(data.targetKey);
    if (entry?.row) {
      entry.row.title = Array.isArray(data.rates) && data.rates.length > 1
        ? `Port rates: ${data.rates.map((r, idx) => `P${idx}:${r}`).join(", ")}`
        : "";
    }
    updateUnsupportedMsgUi();
    updateNmeaWarning();
    window.allystarProfileClearCardMarks?.("msg");
  }

  async function readAllSettings() {
    if (!isConnected() || state.readingSettings) return;
    resetAllSafetyArms();
    const op = beginOperation("header");
    state.readingSettings = true;

    const okList = [];
    const nakList = [];
    const skippedList = [];
    const skippedNoReplyList = [];
    const coreTimeoutList = [];
    const optTimeoutList = [];
    const timedOutCodes = [];

    const selectedPort = clampInt(elements.prtPortId?.value, 0, 4, 0);
    const selectedInfProto = clampInt(elements.infProto?.value, 0, 1, 0);
    const mainPolls = [
      { pkt: A.encodeMonVerPoll(), cls: A.CLASS_MON, id: 0x04, code: "0A:04", type: "MON-VER", name: "MON-VER", timeout: 2200 },
      { pkt: A.encodeCfgPrtPoll(selectedPort), cls: A.CLASS_CFG, id: 0x00, code: "06:00", type: "CFG-PRT", name: "CFG-PRT", timeout: 2200, matchFn: (d) => d.data?.portId === selectedPort },
      { pkt: A.encodeCfgNavsatPoll(), cls: A.CLASS_CFG, id: 0x0c, code: "06:0C", type: "CFG-NAVSAT", name: "CFG-NAVSAT", timeout: 2200 },
      { pkt: A.encodeCfgRatePoll(), cls: A.CLASS_CFG, id: 0x04, code: "06:04", type: "CFG-RATE", name: "CFG-RATE", timeout: 2200, optional: true },
      { pkt: A.encodeCfgPpsPoll(), cls: A.CLASS_CFG, id: 0x07, code: "06:07", type: "CFG-PPS", name: "CFG-PPS", timeout: 2200 },
      { pkt: A.encodeCfgElevPoll(), cls: A.CLASS_CFG, id: 0x0b, code: "06:0B", type: "CFG-ELEV", name: "CFG-ELEV", timeout: 2000 },
      { pkt: A.encodeCfgDopPoll(), cls: A.CLASS_CFG, id: 0x0a, code: "06:0A", type: "CFG-DOP", name: "CFG-DOP", timeout: 2000 },
      { pkt: A.encodeCfgSpdholdPoll(), cls: A.CLASS_CFG, id: 0x0f, code: "06:0F", type: "CFG-SPDHOLD", name: "CFG-SPDHOLD", timeout: 2000 },
      { pkt: A.encodeCfgHeightPoll(), cls: A.CLASS_CFG, id: 0x0d, code: "06:0D", type: "CFG-HEIGHT", name: "CFG-HEIGHT", timeout: 2000, optional: true },
      { pkt: A.encodeCfgSbasPoll(), cls: A.CLASS_CFG, id: 0x0e, code: "06:0E", type: "CFG-SBAS", name: "CFG-SBAS", timeout: 2000, optional: true },
      { pkt: A.encodeCfgNmeaverPoll(), cls: A.CLASS_CFG, id: 0x43, code: "06:43", type: "CFG-NMEAVER", name: "CFG-NMEAVER", timeout: 1800, optional: true },
      { pkt: A.encodeCfgNmeaPoll(), cls: A.CLASS_CFG, id: 0x08, code: "06:08", type: "CFG-NMEA", name: "CFG-NMEA", timeout: 1800, optional: true },
      { pkt: A.encodeCfgSurveyPoll(), cls: A.CLASS_CFG, id: 0x12, code: "06:12", type: "CFG-SURVEY", name: "CFG-SURVEY", timeout: 2000, optional: true },
      { pkt: A.encodeCfgFixedEcefPoll(), cls: A.CLASS_CFG, id: 0x14, code: "06:14", type: "CFG-FIXEDECEF", name: "CFG-FIXEDECEF", timeout: 2000, optional: true },
      { pkt: A.encodeCfgFixedLlaPoll(), cls: A.CLASS_CFG, id: 0x13, code: "06:13", type: "CFG-FIXEDLLA", name: "CFG-FIXEDLLA", timeout: 2000, optional: true },
      { pkt: A.encodeCfgInfPoll(selectedInfProto), cls: A.CLASS_CFG, id: 0x02, code: "06:02", type: "CFG-INF", name: "CFG-INF", timeout: 1800, optional: true, matchFn: (d) => d.data?.protocolId === selectedInfProto }
    ];

    const allMsgs = [...A.ALLYSTAR_NAV_MESSAGES, ...A.ALLYSTAR_NMEA_MESSAGES];
    const queryableMain = mainPolls.filter((item) => !state.unsupportedCfg.has(item.code) && !state.noReplyCfg.has(item.code));
    const totalSteps = queryableMain.length + 1;

    try {
      let consecutiveMisses = 0;
      let abortedEarly = false;
      let stepIdx = 0;

      for (let i = 0; i < mainPolls.length; i += 1) {
        if (!op.isCurrent()) return;
        const item = mainPolls[i];
        if (state.unsupportedCfg.has(item.code)) {
          skippedList.push(item.name);
          continue;
        }
        if (state.noReplyCfg.has(item.code)) {
          skippedNoReplyList.push(item.name);
          continue;
        }
        stepIdx += 1;
        op.setStatus(`Polling ${stepIdx}/${totalSteps}...`, "neutral", `Querying ${item.name} (${item.code})`);
        const res = await sendAsbinPollWaitAck(item.pkt, item.cls, item.id, item.type, `${item.name} poll`, item.timeout, item.matchFn);
        if (!op.isCurrent()) return;
        if (res.status === "tx_error") {
          throw new Error(res.error || `Failed sending ${item.name}`);
        }
        if (res.dataReceived || res.acked === true) {
          state.unsupportedCfg.delete(item.code);
          state.noReplyCfg.delete(item.code);
          okList.push(res.decoded?.data?.empty ? `${item.name} (empty)` : item.name);
          consecutiveMisses = 0;
        } else if (res.acked === false) {
          state.unsupportedCfg.add(item.code);
          state.noReplyCfg.delete(item.code);
          nakList.push(item.name);
          consecutiveMisses = 0;
        } else {
          if (item.optional) {
            optTimeoutList.push(item.name);
            timedOutCodes.push(item.code);
          } else {
            coreTimeoutList.push(item.name);
          }
          consecutiveMisses += 1;
          const hasAnyAsbin = (window.gpsdoGetStats?.()?.binarySummary?.asbinValid || 0) > 0;
          if (i >= 2 && okList.length === 0 && nakList.length === 0 && consecutiveMisses >= 3 && !hasAnyAsbin) {
            abortedEarly = true;
            break;
          }
        }
      }

      if (!abortedEarly && op.isCurrent()) {
        const queryableMsgs = allMsgs.filter((m) => !state.unsupportedCfgMsg.has(m.key));
        const skippedMsgs = allMsgs.length - queryableMsgs.length;
        if (queryableMsgs.length > 0) {
          op.setStatus(
            `Polling ${totalSteps}/${totalSteps}...`,
            "neutral",
            `Querying ${queryableMsgs.length} CFG-MSG rates (06:01)`
          );
          let msgOk = 0;
          let msgNak = 0;
          let msgTimeouts = 0;
          for (const msg of queryableMsgs) {
            if (!op.isCurrent()) return;
            const res = await sendAsbinPollWaitAck(
              A.encodeCfgMsgPoll(msg.cls, msg.id),
              A.CLASS_CFG,
              0x01,
              "CFG-MSG",
              `CFG-MSG poll ${msg.name}`,
              1200,
              (d) => d.data?.targetKey === msg.key
            );
            if (!op.isCurrent()) return;
            if (res.dataReceived) {
              state.unsupportedCfgMsg.delete(msg.key);
              msgOk += 1;
              msgTimeouts = 0;
            } else if (res.acked === false) {
              state.unsupportedCfgMsg.add(msg.key);
              setMsgRowRate(msg.key, 0);
              msgNak += 1;
              msgTimeouts = 0;
            } else {
              msgTimeouts += 1;
              if (msgOk === 0 && msgNak === 0 && msgTimeouts >= 4) {
                break;
              }
            }
          }
          if (msgOk > 0) {
            const extra = msgNak > 0 || skippedMsgs > 0 ? `, ${msgNak + skippedMsgs} n/a` : "";
            okList.push(`CFG-MSG (${msgOk}/${allMsgs.length}${extra})`);
          } else if (msgNak > 0) {
            nakList.push("CFG-MSG");
          } else {
            coreTimeoutList.push("CFG-MSG");
          }
        } else if (skippedMsgs > 0) {
          skippedList.push("CFG-MSG");
        }
      }

      if (!abortedEarly && okList.length > 0) {
        for (const c of timedOutCodes) {
          state.noReplyCfg.add(c);
        }
      }

      const parts = [];
      if (okList.length > 0) parts.push(`OK: ${okList.join(", ")}`);
      if (nakList.length > 0) parts.push(`NAK: ${nakList.join(", ")}`);
      if (skippedList.length > 0) parts.push(`Unsupported (cached): ${skippedList.join(", ")}`);
      const noReplyOpt = [...skippedNoReplyList, ...optTimeoutList];
      if (noReplyOpt.length > 0 && !abortedEarly) {
        parts.push(`Not in FW (optional): ${noReplyOpt.join(", ")}`);
      }
      if (coreTimeoutList.length > 0 && !abortedEarly) {
        parts.push(`Timeout: ${coreTimeoutList.join(", ")}`);
      }

      if (abortedEarly) {
        op.setStatus(
          "No ASBIN reply",
          "fail",
          "No Allystar ASBIN (0xF1 0xD9) responses — verify baud rate (115200 default) or module type"
        );
      } else if (okList.length > 0 && nakList.length === 0 && coreTimeoutList.length === 0) {
        op.setStatus("Settings read", "pass", parts.join(" · "));
      } else if (okList.length > 0) {
        op.setStatus(
          `Partial (${okList.length} OK)`,
          "warn",
          parts.join(" · ")
        );
      } else {
        op.setStatus("Read failed", "fail", parts.join(" · ") || "Module did not accept ASBIN CFG polls");
      }
      updateUnsupportedMsgUi();
      updateFirmwareCapabilityHints();
      scheduleRender();
    } catch (error) {
      op.setStatus("TX failed", "fail", error?.message || "Serial write error");
    } finally {
      cancelPendingWaiters();
      state.readingSettings = false;
      op.finish();
    }
  }

  async function applyAndVerify(cardKey, label, cls, id, expectedType, setPacket, pollPacket, timeoutMs, opts) {
    if (!isConnected()) return false;
    resetAllSafetyArms();
    state.readingSettings = false;
    const op = beginOperation(cardKey);
    const code = `${S.hexByte(cls)}:${S.hexByte(id)}`;
    try {
      op.setStatus(`Sending ${label}...`, "neutral", "Waiting for ACK-ACK...");
      const res = await sendAsbinSetWaitAck(setPacket, cls, id, label, timeoutMs || 3500);
      if (!op.isCurrent()) return false;
      if (res.status === "tx_error") {
        op.setStatus("TX failed", "fail", res.error || "Write error");
        return false;
      }
      if (res.acked === false) {
        op.setStatus("NAK", "fail", `${label} (${code}) rejected by module`);
        return false;
      }
      if (res.acked === null) {
        if (opts?.baudChangeHint) {
          op.setStatus("ACK timeout", "warn", opts.baudChangeHint);
        } else if (hasActiveAsbinLink()) {
          state.noReplyCfg.add(code);
          const timingNote = (code === "06:12" || code === "06:13" || code === "06:14")
            ? "; Survey-in & Fixed Position require Allystar Timing firmware"
            : "";
          op.setStatus(
            "Not supported (no reply)",
            "warn",
            `${label} (${code}) got no ACK/NAK while ASBIN is active — absent in this firmware${timingNote}`
          );
        } else {
          op.setStatus("Sent (no ACK)", "warn", `${label} transmitted; no ACK-ACK within timeout`);
        }
        return false;
      }
      state.unsupportedCfg.delete(code);
      state.noReplyCfg.delete(code);
      if (pollPacket && expectedType) {
        const pollRes = await sendAsbinPollWaitAck(pollPacket, cls, id, expectedType, `${label} verify`, 1800, opts?.matchFn);
        if (!op.isCurrent()) return false;
        if (pollRes.dataReceived) {
          const v = typeof opts?.verify === "function" ? opts.verify(pollRes.decoded?.data, pollRes.decoded) : null;
          if (v && v.ok === false) {
            op.setStatus(v.label || "Mismatch", v.tone || "warn", v.detail || `${label} readback differed from requested value`);
          } else {
            op.setStatus("Applied", "pass", v?.detail || `${label} ACK-ACK + readback verified`);
          }
        } else {
          op.setStatus("ACK OK", "pass", `${label} ACK-ACK verified (no readback)`);
        }
      } else {
        op.setStatus("Applied", "pass", `${label} ACK-ACK verified`);
      }
      scheduleRender();
      return true;
    } catch (error) {
      op.setStatus("TX failed", "fail", error?.message || "Write error");
      return false;
    } finally {
      op.finish();
    }
  }

  async function handleCfgCfg(action, name) {
    if (!isConnected()) return;
    if (action === A.CFG_CFG_ACTION.CLEAR && !state.clearNvramArmed) {
      resetAllSafetyArms("clearNvram");
      state.clearNvramArmed = true;
      if (elements.clearNvramBtn) {
        elements.clearNvramBtn.textContent = "Confirm Clear NVRAM";
      }
      setCommandStatus("Confirm Clear", "warn", "Click 'Confirm Clear NVRAM' within 5 s to wipe saved Allystar NVRAM config", "header");
      state.clearNvramTimer = window.setTimeout(() => {
        resetClearNvramArm();
      }, 5000);
      return;
    }

    resetAllSafetyArms();
    state.readingSettings = false;
    const op = beginOperation("header");
    try {
      op.setStatus(`${name}...`, "neutral", "Sending CFG-CFG (06:09)...");
      const pkt = A.encodeCfgCfg(action, A.CFG_CFG_DEFAULT_MASK);
      const res = await sendAsbinSetWaitAck(pkt, A.CLASS_CFG, 0x09, `CFG-CFG ${name}`, 3500);
      if (!op.isCurrent()) return;
      if (res.acked === true) {
        if (action === A.CFG_CFG_ACTION.LOAD) {
          op.setStatus("NVRAM loaded", "pass", "CFG-CFG Load (06:09) ACK — reading restored settings");
          op.finish();
          await readAllSettings();
          return;
        }
        op.setStatus(`${name} OK`, "pass", `CFG-CFG ${name} (mask 0x2F) ACK-ACK`);
      } else if (res.acked === false) {
        op.setStatus("NAK", "fail", `CFG-CFG ${name} rejected by module`);
      } else if (res.status === "tx_error") {
        op.setStatus("TX failed", "fail", res.error || "Write error");
      } else {
        op.setStatus("Sent (no ACK)", "warn", `CFG-CFG ${name} sent`);
      }
    } finally {
      op.finish();
    }
  }

  async function applyCfgMsgBatch() {
    if (!isConnected()) return;
    resetAllSafetyArms();
    state.readingSettings = false;
    const op = beginOperation("msg");
    const allMsgs = [...A.ALLYSTAR_NAV_MESSAGES, ...A.ALLYSTAR_NMEA_MESSAGES];
    let ackCount = 0;
    let nakCount = 0;
    let missCount = 0;
    let skippedCount = 0;

    try {
      for (let i = 0; i < allMsgs.length; i += 1) {
        if (!op.isCurrent()) return;
        const msg = allMsgs[i];
        const rate = getMsgRowRate(msg.key);
        if (state.unsupportedCfgMsg.has(msg.key) && rate === 0) {
          skippedCount += 1;
          continue;
        }
        op.setStatus(`Applying ${i + 1}/${allMsgs.length}...`, "neutral", `${msg.name} = ${rate}`);
        const res = await sendAsbinSetWaitAck(
          A.encodeCfgMsgSet(msg.cls, msg.id, rate),
          A.CLASS_CFG,
          0x01,
          `CFG-MSG ${msg.name}=${rate}`,
          1400
        );
        if (!op.isCurrent()) return;
        if (res.status === "tx_error") throw new Error(res.error || "Write error");
        if (res.acked === true) {
          ackCount += 1;
          state.cfgMsgRates[msg.key] = rate;
          state.unsupportedCfgMsg.delete(msg.key);
        } else if (res.acked === false) {
          nakCount += 1;
          state.unsupportedCfgMsg.add(msg.key);
          setMsgRowRate(msg.key, 0);
        } else {
          missCount += 1;
        }
      }
      updateUnsupportedMsgUi();
      updateNmeaWarning();
      if (ackCount > 0 && missCount === 0) {
        window.allystarProfileClearCardMarks?.("msg");
      }
      const skipNote = skippedCount > 0 ? ` (${skippedCount} n/a skipped)` : "";
      if (nakCount === 0 && missCount === 0) {
        op.setStatus("Applied", "pass", `${ackCount} message rates updated via CFG-MSG${skipNote}`);
      } else if (ackCount > 0) {
        op.setStatus(
          "Partial",
          "warn",
          `${ackCount} ACK · ${nakCount} NAK · ${missCount} no-ACK${skippedCount > 0 ? ` · ${skippedCount} n/a skipped` : ""}`
        );
      } else {
        op.setStatus("Failed", "fail", `${nakCount} NAK · ${missCount} timeout${skipNote}`);
      }
      scheduleRender();
    } catch (error) {
      op.setStatus("TX failed", "fail", error?.message || "Write error");
    } finally {
      op.finish();
    }
  }

  async function applyFiltersBatch() {
    if (!isConnected()) return;
    resetAllSafetyArms();
    state.readingSettings = false;
    const op = beginOperation("filters");
    const trkDeg = clampNum(elements.elevTrk?.value, -15, 89, 5);
    const naviDeg = clampNum(elements.elevNav?.value, -15, 89, trkDeg);
    const pDop = clampNum(elements.pdopMax?.value, 0, 655, 25);
    const tDop = clampNum(elements.tdopMax?.value, 0, 655, 25);
    const spdMs = clampNum(elements.spdHoldMs?.value, 0, 655.35, 0);
    const spdCmS = Math.round(spdMs * 100);

    const steps = [
      {
        id: 0x0b,
        name: "CFG-ELEV",
        type: "CFG-ELEV",
        pkt: A.encodeCfgElevSet({ trkDeg, naviDeg }),
        poll: A.encodeCfgElevPoll(),
        verify: (d) => Math.abs((d?.trkDeg ?? 0) - trkDeg) < 0.2 && Math.abs((d?.naviDeg ?? 0) - naviDeg) < 0.2
      },
      {
        id: 0x0a,
        name: "CFG-DOP",
        type: "CFG-DOP",
        pkt: A.encodeCfgDopSet({ pDop, tDop }),
        poll: A.encodeCfgDopPoll(),
        verify: (d) => Math.abs((d?.pDop ?? 0) - pDop) < 0.05 && Math.abs((d?.tDop ?? 0) - tDop) < 0.05
      },
      {
        id: 0x0f,
        name: "CFG-SPDHOLD",
        type: "CFG-SPDHOLD",
        pkt: A.encodeCfgSpdholdSet(spdCmS),
        poll: A.encodeCfgSpdholdPoll(),
        verify: (d) => (d?.thresholdCmS ?? -1) === spdCmS
      }
    ];
    let ok = 0;
    let verifiedCount = 0;
    const issues = [];

    try {
      for (const step of steps) {
        if (!op.isCurrent()) return;
        op.setStatus(`Applying ${step.name}...`, "neutral", "Sending & verifying...");
        const res = await sendAsbinSetWaitAck(step.pkt, A.CLASS_CFG, step.id, step.name, 2500);
        if (!op.isCurrent()) return;
        if (res.status === "tx_error") throw new Error(res.error || "Write error");
        if (res.acked === true) {
          ok += 1;
          const pollRes = await sendAsbinPollWaitAck(step.poll, A.CLASS_CFG, step.id, step.type, `${step.name} verify`, 1400);
          if (!op.isCurrent()) return;
          if (pollRes.dataReceived) {
            if (step.verify(pollRes.decoded?.data)) {
              verifiedCount += 1;
            } else {
              issues.push(`${step.name} readback mismatch`);
            }
          }
        } else if (res.acked === false) {
          issues.push(`${step.name} NAK`);
        } else {
          issues.push(`${step.name} no-ACK`);
        }
      }
      if (ok === steps.length && issues.length === 0) {
        op.setStatus(
          "Applied",
          "pass",
          verifiedCount === steps.length
            ? "CFG-ELEV, CFG-DOP & CFG-SPDHOLD ACK-ACK + readback verified"
            : "CFG-ELEV, CFG-DOP & CFG-SPDHOLD updated"
        );
      } else if (ok > 0) {
        op.setStatus("Partial", "warn", `${ok}/3 ACK (${issues.join(", ")})`);
      } else {
        op.setStatus("Failed", "fail", issues.join(", "));
      }
      scheduleRender();
    } catch (error) {
      op.setStatus("TX failed", "fail", error?.message || "Write error");
    } finally {
      op.finish();
    }
  }

  async function applyEnvNmeaBatch() {
    if (!isConnected()) return;
    resetAllSafetyArms();
    state.readingSettings = false;
    const op = beginOperation("env");
    const mode = clampInt(elements.heightMode?.value, 0, 2, 0);
    const minHeight = clampNum(elements.heightMin?.value, -10000, 100000, -1000);
    const maxHeight = clampNum(elements.heightMax?.value, -10000, 200000, 50000);
    const fixedHeight = clampNum(elements.heightFixed?.value, -10000, 100000, 0);
    const sbasMode = clampInt(elements.sbasMode?.value, 0, 1, 1);
    const maxSbas = clampInt(elements.sbasMax?.value, 0, 3, 3);
    const nmeaVer = clampInt(elements.nmeaVerSelect?.value, 0, 255, 3);
    const nmeaNumSv = clampInt(elements.nmeaMaxSv?.value, 0, 99, 0);
    const cfgNmeaVerByte = A.nmeaverToCfgNmeaByte ? A.nmeaverToCfgNmeaByte(nmeaVer) : nmeaVer;

    const heightBase = state.cfgHeight?.raw16 || state.cfgHeight?.raw8;
    const steps = [
      {
        id: 0x0d,
        name: "CFG-HEIGHT",
        type: "CFG-HEIGHT",
        pkt: A.encodeCfgHeightSet({ variant: state.cfgHeight?.variant, mode, minHeight, maxHeight, fixedHeight }, heightBase),
        poll: A.encodeCfgHeightPoll(),
        verify: (d) => {
          if (!d) return false;
          const rangeOk = Math.abs((d.minHeight ?? 0) - minHeight) <= 1.5 && Math.abs((d.maxHeight ?? 0) - maxHeight) <= 1.5;
          if (d.variant === "full16") {
            return rangeOk && d.mode === mode && Math.abs((d.fixedHeight ?? 0) - fixedHeight) <= 1.5;
          }
          return rangeOk;
        }
      },
      {
        id: 0x43,
        name: "CFG-NMEAVER",
        type: "CFG-NMEAVER",
        pkt: A.encodeCfgNmeaverSet(nmeaVer),
        poll: A.encodeCfgNmeaverPoll(),
        verify: (d) => (d?.version ?? -1) === nmeaVer
      }
    ];
    const sbasKnownUnavailable = state.cfgSbas === null && (state.noReplyCfg.has("06:0E") || state.unsupportedCfg.has("06:0E"));
    if (!sbasKnownUnavailable && (!state.cfgSbas?.empty || sbasMode !== 0 || maxSbas !== 0)) {
      steps.splice(1, 0, {
        id: 0x0e,
        name: "CFG-SBAS",
        type: "CFG-SBAS",
        pkt: A.encodeCfgSbasSet({ mode: sbasMode, maxSbas }, state.cfgSbas?.raw),
        poll: A.encodeCfgSbasPoll(),
        verify: (d) => Boolean(d && (d.empty || (Boolean(d.mode) === Boolean(sbasMode) && d.maxSbas === maxSbas)))
      });
    }
    const cfgNmeaKnownUnavailable = state.cfgNmea === null && (state.noReplyCfg.has("06:08") || state.unsupportedCfg.has("06:08"));
    if (!cfgNmeaKnownUnavailable && (state.cfgNmea || nmeaNumSv > 0 || window.allystarProfileHasCardMarks?.("env"))) {
      steps.push({
        id: 0x08,
        name: "CFG-NMEA",
        type: "CFG-NMEA",
        pkt: A.encodeCfgNmeaSet({ nmeaVersion: cfgNmeaVerByte, numSV: nmeaNumSv }, state.cfgNmea?.raw),
        poll: A.encodeCfgNmeaPoll(),
        verify: (d) => Boolean(d && d.nmeaVersion === cfgNmeaVerByte && d.numSV === nmeaNumSv)
      });
    }

    let ok = 0;
    let verifiedCount = 0;
    const issues = [];
    try {
      for (const step of steps) {
        if (!op.isCurrent()) return;
        op.setStatus(`Applying ${step.name}...`, "neutral", "Sending & verifying...");
        const res = await sendAsbinSetWaitAck(step.pkt, A.CLASS_CFG, step.id, step.name, 2200);
        if (!op.isCurrent()) return;
        if (res.status === "tx_error") throw new Error(res.error || "Write error");
        if (res.acked === true) {
          ok += 1;
          const pollRes = await sendAsbinPollWaitAck(step.poll, A.CLASS_CFG, step.id, step.type, `${step.name} verify`, 1400);
          if (!op.isCurrent()) return;
          if (pollRes.dataReceived) {
            if (step.verify(pollRes.decoded?.data)) {
              verifiedCount += 1;
            } else {
              issues.push(`${step.name} readback mismatch`);
            }
          }
        } else if (res.acked === false) {
          issues.push(`${step.name} NAK`);
        } else {
          issues.push(`${step.name} no-ACK`);
        }
      }
      if (ok > 0) {
        window.allystarProfileClearCardMarks?.("env");
      }
      if (ok === steps.length && issues.length === 0) {
        op.setStatus(
          "Applied",
          "pass",
          `Updated ${ok} settings (${steps.map((s) => s.name).join(", ")}${verifiedCount > 0 ? ", verified" : ""})`
        );
      } else if (ok > 0) {
        op.setStatus("Partial", "warn", `${ok}/${steps.length} ACK (${issues.join(", ")})`);
      } else {
        op.setStatus("Failed", "fail", issues.join(", "));
      }
      scheduleRender();
    } catch (error) {
      op.setStatus("TX failed", "fail", error?.message || "Write error");
    } finally {
      op.finish();
    }
  }

  function llaToEcef(latDeg, lonDeg, altM) {
    const a = 6378137.0;
    const e2 = 6.69437999014e-3;
    const lat = (latDeg * Math.PI) / 180;
    const lon = (lonDeg * Math.PI) / 180;
    const sinLat = Math.sin(lat);
    const cosLat = Math.cos(lat);
    const n = a / Math.sqrt(1 - e2 * sinLat * sinLat);
    return {
      x: (n + altM) * cosLat * Math.cos(lon),
      y: (n + altM) * cosLat * Math.sin(lon),
      z: (n * (1 - e2) + altM) * sinLat
    };
  }

  async function sendSimpleReset(mode, label) {
    if (!isConnected()) return;
    resetAllSafetyArms();
    const op = beginOperation("reset");
    try {
      await sendAsbinFireForget(A.encodeCfgSimpleRst(mode), A.CLASS_CFG, 0x40, `CFG-SIMPLERST ${label}`);
      op.setStatus(`Sent (${label})`, "pass", `CFG-SIMPLERST (06:40) mode 0x${mode.toString(16).padStart(2, "0")}`);
    } catch (error) {
      op.setStatus("TX failed", "fail", error?.message || "Write error");
    } finally {
      op.finish();
    }
  }

  async function sendCfgRst(bbrMask, resetMode, label, isFactory) {
    if (!isConnected()) return;
    if (isFactory && !state.factoryArmed) {
      resetAllSafetyArms("factory");
      state.factoryArmed = true;
      if (elements.rstFactoryBtn) {
        elements.rstFactoryBtn.textContent = "Confirm Factory";
      }
      setCommandStatus("Confirm Factory", "warn", "Click 'Confirm Factory' within 5 s to wipe BBR & reboot", "reset");
      state.factoryTimer = window.setTimeout(() => {
        resetFactoryArm();
      }, 5000);
      return;
    }
    resetAllSafetyArms();
    const op = beginOperation("reset");
    try {
      await sendAsbinFireForget(A.encodeCfgRst(bbrMask, resetMode), A.CLASS_CFG, 0x03, `CFG-RST ${label}`);
      op.setStatus(`Sent (${label})`, "pass", `CFG-RST (06:03) BBR=0x${bbrMask.toString(16).toUpperCase().padStart(4, "0")}`);
    } catch (error) {
      op.setStatus("TX failed", "fail", error?.message || "Write error");
    } finally {
      op.finish();
    }
  }

  function antennaTone(statusText) {
    if (!statusText) return "neutral";
    if (/OK\b/i.test(statusText)) return "pass";
    if (/OPEN|SHORT|FAULT|ERR/i.test(statusText)) return "fail";
    return "warn";
  }

  function render() {
    state.renderTimer = null;
    if (!tracker) return;
    const snap = tracker.getSnapshot();
    const stats = window.gpsdoGetStats?.();
    const bin = stats?.binarySummary;

    if (elements.versionValue) {
      if (state.monVer) {
        elements.versionValue.textContent = state.monVer.hwVersion || state.monVer.swVersion || "Allystar";
      } else if (bin?.asbinModelHint) {
        elements.versionValue.textContent = bin.asbinModelHint;
      } else if (stats?.nmeaModuleHint && /allystar|cynosure|tau|hd/i.test(stats.nmeaModuleHint)) {
        elements.versionValue.textContent = stats.nmeaModuleHint;
      } else if (bin?.asbinValid > 0) {
        elements.versionValue.textContent = "Allystar (ASBIN)";
      } else {
        elements.versionValue.textContent = state.connected ? "Listening..." : "--";
      }
    }

    if (elements.fixSummary) {
      const fixLabel = G.formatFixQualityLabel(snap.fix, snap.navStatus);
      if (snap.fix.lat !== null && snap.fix.lon !== null) {
        const altStr = snap.fix.alt !== null ? ` · ${snap.fix.alt.toFixed(1)} m` : "";
        elements.fixSummary.textContent = `${fixLabel} · ${snap.fix.lat.toFixed(5)}, ${snap.fix.lon.toFixed(5)}${altStr}`;
      } else {
        elements.fixSummary.textContent = fixLabel && fixLabel !== "--" ? fixLabel : "Fix: waiting";
      }
    }

    const antTone = antennaTone(snap.antennaStatus);
    if (elements.moduleMeta) {
      const swPart = state.monVer?.swVersion ? `SW: ${state.monVer.swVersion}` : "SW: --";
      const antPart = snap.antennaStatus || "Ant: --";
      const antToneClass = antTone === "pass" ? "tone-good" : (antTone === "fail" ? "tone-bad" : "");
      elements.moduleMeta.textContent = "";
      elements.moduleMeta.className = "summary-subtext";
      elements.moduleMeta.appendChild(document.createTextNode(`${swPart} · `));
      const antSpan = document.createElement("span");
      if (antToneClass) antSpan.className = antToneClass;
      antSpan.textContent = antPart;
      elements.moduleMeta.appendChild(antSpan);
    }

    if (elements.antennaBadge) {
      elements.antennaBadge.textContent = snap.antennaStatus || "Antenna: --";
      elements.antennaBadge.className = `result ${antTone}`;
    }

    if (elements.protoSummary && elements.portBaud) {
      if (state.cfgPrt) {
        const prt = state.cfgPrt;
        if (prt.variant === "extended20") {
          const outList = [];
          if ((prt.outProtoMask & 0x01) !== 0) outList.push("ASBIN");
          if ((prt.outProtoMask & 0x02) !== 0) outList.push("NMEA");
          if ((prt.outProtoMask & 0x04) !== 0) outList.push("RTCM");
          elements.protoSummary.textContent = `Port ${prt.portId}: ${outList.join("+") || "None"}`;
        } else {
          elements.protoSummary.textContent = `Port ${prt.portId} (8B)`;
        }
        elements.portBaud.textContent = `Baud: ${prt.baudRate} bps`;
      } else if (bin?.asbinValid > 0) {
        elements.protoSummary.textContent = "ASBIN active";
        elements.portBaud.textContent = "Poll Settings to read CFG-PRT";
      } else {
        elements.protoSummary.textContent = "Unknown";
        elements.portBaud.textContent = "Baud: --";
      }
    }

    if (elements.constellationSummary && elements.constellationDetail) {
      const m = state.cfgNavsat ? state.cfgNavsat.enableMask : null;
      if (m !== null) {
        const active = [];
        if (m & A.NAVSAT_CONSTELLATIONS.GPS) active.push("GPS");
        if (m & A.NAVSAT_CONSTELLATIONS.BDS) active.push("BDS");
        if (m & A.NAVSAT_CONSTELLATIONS.GLONASS) active.push("GLO");
        if (m & A.NAVSAT_CONSTELLATIONS.GALILEO) active.push("GAL");
        if (m & A.NAVSAT_CONSTELLATIONS.QZSS) active.push("QZSS");
        if (m & A.NAVSAT_CONSTELLATIONS.SBAS) active.push("SBAS");
        if (m & A.NAVSAT_CONSTELLATIONS.IRNSS) active.push("IRNSS");
        elements.constellationSummary.textContent = active.join(" + ") || "None";
        elements.constellationDetail.textContent = `Mask: 0x${(m >>> 0).toString(16).toUpperCase().padStart(8, "0")}`;
      } else {
        const obs = snap.observedSystems || {};
        const seen = [
          ["gps", "GPS"],
          ["bds", "BDS"],
          ["glonass", "GLONASS"],
          ["galileo", "Galileo"],
          ["qzss", "QZSS"],
          ["sbas", "SBAS"]
        ].filter(([k]) => Boolean(obs[k])).map(([, label]) => label);
        elements.constellationSummary.textContent = seen.length > 0 ? seen.join(" + ") : "--";
        elements.constellationDetail.textContent = seen.length > 0 ? "Observed in sky stream" : "Waiting for stream or poll";
      }
    }

    // Timing & Survey-in Diagnostics
    const clk = snap.clock;
    const tp = snap.timTp;
    const tm = snap.navTime;
    const utc = snap.timeUtc;
    const svin = snap.navSvin;
    const isAsbinClock = Boolean(clk?.hasData && clk.protocol === "ASBIN");
    const isAsbinTp = Boolean(tp?.hasData && tp.protocol === "ASBIN");
    const isAsbinUtc = Boolean(utc?.hasData && (utc.protocol === "ASBIN" || (typeof utc.source === "string" && utc.source.startsWith("ASBIN"))));
    const clkLive = Boolean(isAsbinClock && Date.now() - clk.updatedAt < 10000);
    const tpLive = Boolean(isAsbinTp && Date.now() - tp.updatedAt < 10000);
    const tmLive = Boolean(tm?.hasData && Date.now() - tm.updatedAt < 10000);
    const utcLive = Boolean(isAsbinUtc && Date.now() - utc.updatedAt < 10000);
    const svinLive = Boolean(svin?.hasData && Date.now() - svin.updatedAt < 15000);

    if (elements.timingStreamState) {
      const anyLive = clkLive || tpLive || tmLive || utcLive || svinLive;
      elements.timingStreamState.textContent = anyLive ? "Live ASBIN" : (state.connected ? "Listening" : "Idle");
      elements.timingStreamState.className = `result ${anyLive ? "pass" : "neutral"}`;
    }

    if (elements.clkDriftValue && elements.clkDriftDetail) {
      if (isAsbinClock) {
        const ppb = Number.isFinite(clk.driftPpb)
          ? clk.driftPpb
          : (Number.isFinite(clk.driftPpm) ? clk.driftPpm * 1000 : null);
        elements.clkDriftValue.textContent = ppb !== null ? `${ppb >= 0 ? "+" : ""}${ppb.toFixed(1)} ppb` : "--";
        const biasNs = Number.isFinite(clk.clkBNs)
          ? clk.clkBNs
          : (Number.isFinite(clk.clkB) ? clk.clkB * 1e9 : null);
        const biasStr = biasNs !== null ? `Bias ${biasNs.toFixed(1)} ns` : "Bias --";
        elements.clkDriftDetail.textContent = `${biasStr}${clkLive ? "" : " · stale"}`;
      } else {
        elements.clkDriftValue.textContent = "--";
        elements.clkDriftDetail.textContent = "NAV-CLOCK (01:22)";
      }
    }

    if (elements.clkAccValue && elements.clkAccDetail) {
      if (isAsbinClock) {
        const tAccNs = Number.isFinite(clk.tAccNs) ? clk.tAccNs : (Number.isFinite(clk.tAcc) ? clk.tAcc : null);
        const fAccPpb = Number.isFinite(clk.fAccPpb) ? clk.fAccPpb : (Number.isFinite(clk.fAcc) ? clk.fAcc : null);
        const tStr = tAccNs !== null ? `${tAccNs} ns` : "--";
        const fStr = fAccPpb !== null ? `${fAccPpb.toFixed(3)} ppb` : "--";
        elements.clkAccValue.textContent = `${tStr} · ${fStr}`;
        elements.clkAccDetail.textContent = `iTOW ${clk.iTOW ?? "--"} ms${clkLive ? "" : " · stale"}`;
      } else {
        elements.clkAccValue.textContent = "--";
        elements.clkAccDetail.textContent = "tAcc / fAcc";
      }
    }

    if (elements.tpQerrValue && elements.tpQerrDetail) {
      if (isAsbinTp) {
        if (tp.qErrInvalid) {
          elements.tpQerrValue.textContent = "Invalid";
        } else if (Number.isFinite(tp.qErrNs)) {
          const qSign = tp.qErrNs > 0 ? "+" : "";
          elements.tpQerrValue.textContent = `${qSign}${tp.qErrNs.toFixed(2)} ns`;
        } else {
          elements.tpQerrValue.textContent = "--";
        }
        const towStr = Number.isFinite(tp.towSec) ? `${tp.towSec.toFixed(1)}s` : "--";
        elements.tpQerrDetail.textContent =
          `${tp.refGnss || "GNSS"} · ${tp.refBase || "GNSS"} · WN ${tp.wn ?? "--"} · TOW ${towStr}${tpLive ? "" : " · stale"}`;
      } else {
        elements.tpQerrValue.textContent = "--";
        elements.tpQerrDetail.textContent = "TIM-TP (0D:01) · passive if emitted";
      }
    }

    if (elements.navTimeValue && elements.navTimeDetail) {
      if (tm?.hasData) {
        const s = Math.floor((tm.refTowMs || 0) / 1000);
        const fracPart = Number.isFinite(tm.fracTowNs) && tm.fracTowNs !== 0 ? ` · frac ${tm.fracTowNs} ns` : "";
        elements.navTimeValue.textContent = `${tm.navSysName || "GNSS"} W${tm.week} · ${s}s`;
        elements.navTimeDetail.textContent = `Leap ${tm.leapSec}s · Err ${tm.timeErrNs} ns${fracPart} (${tm.weekValid ? "W+" : "W-"}${tm.secValid ? "S+" : "S-"}${tm.leapValid ? "L+" : "L-"})${tmLive ? "" : " · stale"}`;
      } else {
        elements.navTimeValue.textContent = "--";
        elements.navTimeDetail.textContent = "NAV-TIME (01:05)";
      }
    }

    if (elements.timeUtcValue && elements.timeUtcDetail) {
      if (isAsbinUtc) {
        const pad2 = (n) => String(n).padStart(2, "0");
        const hasValidDate =
          Number.isFinite(utc.year) && utc.year >= 1980 && utc.year <= 2199 &&
          Number.isFinite(utc.month) && utc.month >= 1 && utc.month <= 12 &&
          Number.isFinite(utc.day) && utc.day >= 1 && utc.day <= 31;
        elements.timeUtcValue.textContent = hasValidDate
          ? `${utc.year}-${pad2(utc.month)}-${pad2(utc.day)} ${pad2(utc.hour)}:${pad2(utc.min)}:${pad2(utc.sec)}`
          : "-- (unsynced)";
        const validByte = Number(utc.valid) || 0;
        const validTag = (validByte & 0x07) === 0x07
          ? "UTC Valid"
          : `valid 0x${S.hexByte(validByte)}`;
        const tAccPart = Number.isFinite(utc.tAccNs) ? `tAcc ${utc.tAccNs} ns` : "";
        const msPart = Number.isFinite(utc.msErr) ? `sub-ms ${utc.msErr.toFixed(3)} ms` : "";
        const iTowVal = Number.isFinite(utc.iTOW) ? utc.iTOW : (Number.isFinite(snap.fix?.iTOW) ? snap.fix.iTOW : null);
        const towPart = iTowVal !== null ? `iTOW ${iTowVal} ms` : "";
        const srcPart = utc.source ? utc.source : "";
        elements.timeUtcDetail.textContent = [validTag, tAccPart, msPart, towPart, srcPart, utcLive ? "" : "stale"]
          .filter(Boolean)
          .join(" · ");
      } else {
        elements.timeUtcValue.textContent = "--";
        elements.timeUtcDetail.textContent = "NAV-TIMEUTC (01:21)";
      }
    }

    if (elements.svinStateValue && elements.svinProgressDetail) {
      if (svin?.hasData) {
        elements.svinStateValue.textContent = svin.finished ? "Completed" : (svin.valid ? "In progress" : "Acquiring");
        elements.svinProgressDetail.textContent = `Samples: ${svin.posUsed ?? 0} · Valid: ${svin.valid ? "yes" : "no"}${svinLive ? "" : " · stale"}`;
      } else {
        elements.svinStateValue.textContent = "--";
        elements.svinProgressDetail.textContent = "NAV-SVIN (01:31)";
      }
    }

    if (elements.svinSigmaValue && elements.svinSigmaDetail) {
      if (svin?.hasData && Number.isFinite(svin.meanStdDevM)) {
        elements.svinSigmaValue.textContent = `±${svin.meanStdDevM.toFixed(3)} m`;
        const limM = state.cfgSurvey ? (state.cfgSurvey.accLimitMm / 1000).toFixed(2) : "--";
        elements.svinSigmaDetail.textContent = `Target limit: ±${limM} m · iTOW ${svin.iTOW ?? "--"}${svinLive ? "" : " · stale"}`;
      } else {
        elements.svinSigmaValue.textContent = "--";
        elements.svinSigmaDetail.textContent = "Target & sample count";
      }
    }

    if (elements.monVerShortValue && elements.monVerExtDetail) {
      if (state.monVer) {
        elements.monVerShortValue.textContent = state.monVer.hwVersion || state.monVer.swVersion || "--";
        elements.monVerExtDetail.textContent = [state.monVer.swVersion, ...(state.monVer.extensions || [])].filter(Boolean).join(" · ") || "MON-VER";
      } else {
        elements.monVerShortValue.textContent = "--";
        elements.monVerExtDetail.textContent = "MON-VER (0A:04)";
      }
    }

    if (elements.monVerDetailBadge) {
      elements.monVerDetailBadge.textContent = state.monVer
        ? `MON-VER: ${state.monVer.hwVersion || ""} ${state.monVer.swVersion || ""}`.trim()
        : "MON-VER: --";
      elements.monVerDetailBadge.className = `result ${state.monVer ? "pass" : "neutral"}`;
    }

    if (elements.timingMsgValue && elements.timingMsgDetail) {
      const liveTags = [];
      if (clkLive) liveTags.push("CLK");
      if (tpLive) liveTags.push("TP");
      if (tmLive) liveTags.push("TIME");
      if (utcLive) liveTags.push("UTC");
      if (svinLive) liveTags.push("SVIN");
      elements.timingMsgValue.textContent = liveTags.length > 0 ? liveTags.join(" · ") : "Waiting";
      elements.timingMsgDetail.textContent =
        `CLK:${clkLive ? "live" : "idle"} · TP:${tpLive ? "live" : "idle"} · TM:${tmLive ? "live" : "idle"} · UTC:${utcLive ? "live" : "idle"} · SVIN:${svinLive ? "live" : "idle"}`;
    }

    if (elements.txtLog) {
      const lines = [];
      if (state.monVer) {
        lines.push(`[MON-VER] HW: ${state.monVer.hwVersion || "--"} | SW: ${state.monVer.swVersion || "--"}`);
        if (state.monVer.extensions?.length) {
          lines.push(`[MON-VER] Ext: ${state.monVer.extensions.join(" | ")}`);
        }
      }
      if (snap.txtLines?.length) {
        for (const item of snap.txtLines) {
          lines.push(`[${item.time}] ${item.text}`);
        }
      }
      elements.txtLog.textContent = lines.length > 0
        ? lines.join("\n")
        : "No MON-VER or Allystar $G*TXT messages received yet.";
    }
  }

  function scheduleRender() {
    if (state.renderTimer !== null) return;
    state.renderTimer = window.setTimeout(render, 60);
  }

  function saveUiPrefs() {
    try {
      const payload = {
        ppsVariant: ["auto", "v1", "v2"].includes(elements.genSelect?.value) ? elements.genSelect.value : "auto",
        prtVariant: ["auto", "standard", "extended20"].includes(elements.prtVariantSelect?.value)
          ? elements.prtVariantSelect.value
          : "auto"
      };
      window.localStorage?.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(payload));
    } catch (_err) {
      // Ignore storage quota/private mode errors.
    }
  }

  function restoreUiPrefs() {
    try {
      const raw = window.localStorage?.getItem(UI_PREFS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      if (elements.genSelect && ["auto", "v1", "v2"].includes(parsed.ppsVariant)) {
        elements.genSelect.value = parsed.ppsVariant;
      }
      if (elements.prtVariantSelect && ["auto", "standard", "extended20"].includes(parsed.prtVariant)) {
        elements.prtVariantSelect.value = parsed.prtVariant;
      }
    } catch (_err) {
      // Ignore malformed storage or private mode errors.
    }
  }

  // Build message tables & bind UI events
  restoreUiPrefs();
  buildMsgGrids();
  updatePrtAdvPreview();
  updatePpsUiMode();
  updateSurveyAccNote();
  updateSpdHoldReadout();
  updateEnvExtraReadout();

  document.querySelectorAll("[data-asbin-band]").forEach((cb) => {
    cb.addEventListener("change", syncNavsatHexFromCheckboxes);
  });
  elements.navsatMaskHex?.addEventListener("input", syncNavsatCheckboxesFromHex);

  elements.genSelect?.addEventListener("change", () => {
    saveUiPrefs();
    updatePpsUiMode();
  });
  elements.ppsPeriodUs?.addEventListener("input", syncDutyFromWidth);
  elements.ppsWidthUs?.addEventListener("input", syncDutyFromWidth);
  elements.ppsDutyPct?.addEventListener("input", syncWidthFromDuty);
  elements.surveyAccMm?.addEventListener("input", updateSurveyAccNote);
  elements.spdHoldMs?.addEventListener("input", updateSpdHoldReadout);

  elements.prtBaudSelect?.addEventListener("change", () => {
    state.baudSelectTouched = true;
    updateBaudWarning();
  });
  elements.prtVariantSelect?.addEventListener("change", () => {
    saveUiPrefs();
    updatePrtAdvPreview();
    updateNmeaWarning();
  });
  elements.prtPortId?.addEventListener("change", () => {
    const pid = clampInt(elements.prtPortId?.value, 0, 4, 0);
    const cached = state.cfgPrts[pid];
    if (cached) {
      applyCfgPrtToUi(cached);
    } else {
      updatePrtAdvPreview();
      updateNmeaWarning();
      updateBaudWarning();
    }
  });
  elements.prtOutNmea?.addEventListener("change", updateNmeaWarning);

  elements.openPrtAdvBtn?.addEventListener("click", () => {
    if (!window.allystarProfileHasCardMarks?.("prtAdv")) {
      const pid = clampInt(elements.prtPortId?.value, 0, 4, 0);
      const cached = state.cfgPrts[pid] || state.cfgPrt;
      if (cached && cached.mode !== null && cached.mode !== undefined) {
        const dec = decodeUartModeMask(cached.mode);
        setSelectValue(elements.prtAdvDataBits, dec.dataBits);
        setSelectValue(elements.prtAdvParity, dec.parity);
        setSelectValue(elements.prtAdvStopBits, dec.stopBits);
      }
    }
    updatePrtAdvPreview();
    elements.prtAdvDialog?.showModal?.();
  });
  elements.closePrtAdvBtn?.addEventListener("click", () => {
    elements.prtAdvDialog?.close?.();
  });
  elements.prtAdvDialog?.addEventListener("click", (event) => {
    if (event.target === elements.prtAdvDialog) {
      elements.prtAdvDialog.close();
    }
  });
  [elements.prtAdvDataBits, elements.prtAdvParity, elements.prtAdvStopBits].forEach((sel) => {
    sel?.addEventListener("change", updatePrtAdvPreview);
  });
  elements.resetPrtAdvDefaultBtn?.addEventListener("click", () => {
    setSelectValue(elements.prtAdvDataBits, "8");
    setSelectValue(elements.prtAdvParity, "N");
    setSelectValue(elements.prtAdvStopBits, "1");
    updatePrtAdvPreview();
  });

  function sendCfgNavsat(mask) {
    const requested = (Number(mask) || 0) >>> 0;
    return applyAndVerify(
      "navsat",
      "CFG-NAVSAT",
      A.CLASS_CFG,
      0x0c,
      "CFG-NAVSAT",
      A.encodeCfgNavsatSet(requested),
      A.encodeCfgNavsatPoll(),
      3500,
      {
        verify: (data) => {
          const actual = ((data?.enableMask ?? 0) >>> 0);
          if (actual !== requested) {
            const reqHex = `0x${requested.toString(16).toUpperCase().padStart(8, "0")}`;
            const actHex = `0x${actual.toString(16).toUpperCase().padStart(8, "0")}`;
            return {
              ok: false,
              label: "Partial (FW clamped)",
              tone: "warn",
              detail: `Requested ${reqHex}, module accepted ${actHex} (unsupported bands ignored)`
            };
          }
          return { ok: true };
        }
      }
    );
  }

  function sendCfgPps() {
    const variant = resolveEffectivePpsVariant();
    const periodUs = clampInt(elements.ppsPeriodUs?.value, 1000, 10000000, 1000000);
    const widthUs = clampInt(elements.ppsWidthUs?.value, 0, periodUs - 1, 100000);
    const offsetNs = clampInt(elements.ppsOffsetNs?.value, -1000000000, 1000000000, 0);
    const polarity = clampInt(elements.ppsPolarity?.value, 0, 1, 1);
    const sync = clampInt(elements.ppsSync?.value, 0, 1, 0);
    const gpio = clampInt(elements.ppsGpio?.value, 0, 255, 0);
    if (elements.ppsPeriodUs) elements.ppsPeriodUs.value = String(periodUs);
    if (elements.ppsWidthUs) elements.ppsWidthUs.value = String(widthUs);
    if (elements.ppsOffsetNs) elements.ppsOffsetNs.value = String(offsetNs);
    if (elements.ppsGpio) elements.ppsGpio.value = String(gpio);
    syncDutyFromWidth();
    const pkt = A.encodeCfgPpsSet({
      variant,
      periodUs,
      widthUs,
      lengthUs: widthUs,
      offsetNs,
      polarity,
      sync,
      gpio
    });
    return applyAndVerify(
      "pps",
      "CFG-PPS",
      A.CLASS_CFG,
      0x07,
      "CFG-PPS",
      pkt,
      A.encodeCfgPpsPoll(),
      3500,
      {
        verify: (data) => {
          if (!data) return { ok: true };
          const polOk = data.polarity === polarity;
          const v2Ok = data.variant !== "v2" || variant !== "v2" || (
            Math.abs((data.periodUs ?? 0) - periodUs) <= 10 &&
            data.sync === sync &&
            Math.abs((data.offsetNs ?? 0) - offsetNs) <= 100
          );
          if (!polOk || !v2Ok) {
            return { ok: false, label: "Mismatch", tone: "warn", detail: "CFG-PPS readback differed from requested parameters" };
          }
          return { ok: true };
        }
      }
    );
  }

  function setSupportedMsgRate(key, rate) {
    if (rate > 0 && state.unsupportedCfgMsg.has(key)) {
      setMsgRowRate(key, 0);
      return false;
    }
    setMsgRowRate(key, rate);
    return true;
  }

  // Preset buttons (apply UI + send directly to module)
  elements.presetSingleBandBtn?.addEventListener("click", () => {
    const mask = A.NAVSAT_MASK.GPS_L1 | A.NAVSAT_MASK.BDS_B1 | A.NAVSAT_MASK.GAL_E1 | A.NAVSAT_MASK.SBAS_L1;
    setNavsatMaskToUi(mask, false);
    sendCfgNavsat(mask);
  });
  elements.presetDualBandBtn?.addEventListener("click", () => {
    const mask =
      A.NAVSAT_CONSTELLATIONS.GPS |
      A.NAVSAT_CONSTELLATIONS.BDS |
      A.NAVSAT_CONSTELLATIONS.GALILEO |
      A.NAVSAT_CONSTELLATIONS.QZSS |
      A.NAVSAT_CONSTELLATIONS.SBAS;
    setNavsatMaskToUi(mask, false);
    sendCfgNavsat(mask);
  });

  elements.presetGpsdoMsgBtn?.addEventListener("click", () => {
    for (const key of msgRowsByKey.keys()) setMsgRowRate(key, 0);
    setSupportedMsgRate("F0:00", 1); // GGA
    setSupportedMsgRate("F0:05", 1); // RMC
    setSupportedMsgRate("01:22", 1); // NAV-CLOCK
    updateNmeaWarning();
    applyCfgMsgBatch();
  });
  elements.presetDiagMsgBtn?.addEventListener("click", () => {
    for (const key of msgRowsByKey.keys()) setMsgRowRate(key, 0);
    ["F0:00", "F0:04", "F0:05", "F0:20", "01:22", "01:05", "01:21", "01:31", "01:30"].forEach((k) => setSupportedMsgRate(k, 1));
    updateNmeaWarning();
    applyCfgMsgBatch();
  });
  elements.presetNavFullMsgBtn?.addEventListener("click", () => {
    for (const key of msgRowsByKey.keys()) setMsgRowRate(key, 0);
    for (const m of A.ALLYSTAR_NAV_MESSAGES) {
      setSupportedMsgRate(m.key, m.key === "01:C0" ? 0 : 1);
    }
    ["F0:00", "F0:02", "F0:04", "F0:05", "F0:06", "F0:07", "F0:20"].forEach((k) => setSupportedMsgRate(k, 1));
    updateNmeaWarning();
    applyCfgMsgBatch();
  });

  elements.presetPps100msBtn?.addEventListener("click", () => {
    if (elements.ppsPeriodUs) elements.ppsPeriodUs.value = "1000000";
    if (elements.ppsWidthUs) elements.ppsWidthUs.value = "100000";
    if (elements.ppsDutyPct) elements.ppsDutyPct.value = "10";
    sendCfgPps();
  });
  elements.presetPps500msBtn?.addEventListener("click", () => {
    if (elements.ppsPeriodUs) elements.ppsPeriodUs.value = "1000000";
    if (elements.ppsWidthUs) elements.ppsWidthUs.value = "500000";
    if (elements.ppsDutyPct) elements.ppsDutyPct.value = "50";
    sendCfgPps();
  });

  // Wire action buttons
  elements.readBtn?.addEventListener("click", readAllSettings);
  elements.saveNvramBtn?.addEventListener("click", () => handleCfgCfg(A.CFG_CFG_ACTION.SAVE, "Save NVRAM"));
  elements.loadNvramBtn?.addEventListener("click", () => handleCfgCfg(A.CFG_CFG_ACTION.LOAD, "Load NVRAM"));
  elements.clearNvramBtn?.addEventListener("click", () => handleCfgCfg(A.CFG_CFG_ACTION.CLEAR, "Clear NVRAM"));

  elements.pollClockBtn?.addEventListener("click", async () => {
    if (!isConnected()) return;
    const op = beginOperation("header");
    try {
      await sendAsbinPollWaitAck(S.buildAsbinPacket(A.CLASS_NAV, 0x22, []), A.CLASS_NAV, 0x22, "NAV-CLOCK", "Poll NAV-CLOCK", 1500);
      if (!op.isCurrent()) return;
      await sendAsbinPollWaitAck(S.buildAsbinPacket(A.CLASS_NAV, 0x05, []), A.CLASS_NAV, 0x05, "NAV-TIME", "Poll NAV-TIME", 1500);
      if (!op.isCurrent()) return;
      await sendAsbinPollWaitAck(S.buildAsbinPacket(A.CLASS_NAV, 0x21, []), A.CLASS_NAV, 0x21, "NAV-TIMEUTC", "Poll NAV-TIMEUTC", 1500);
      if (!op.isCurrent()) return;
      op.setStatus("Clock polled", "pass", "Polled NAV-CLOCK, NAV-TIME & NAV-TIMEUTC");
    } finally {
      op.finish();
      scheduleRender();
    }
  });

  elements.pollSvinBtn?.addEventListener("click", async () => {
    if (!isConnected()) return;
    const op = beginOperation("header");
    try {
      const res = await sendAsbinPollWaitAck(S.buildAsbinPacket(A.CLASS_NAV, 0x31, []), A.CLASS_NAV, 0x31, "NAV-SVIN", "Poll NAV-SVIN", 1800);
      if (!op.isCurrent()) return;
      op.setStatus(
        res.dataReceived ? "SVIN updated" : "No SVIN reply",
        res.dataReceived ? "pass" : "warn",
        res.dataReceived ? "NAV-SVIN (01:31) refreshed" : "Module did not reply to NAV-SVIN poll"
      );
    } finally {
      op.finish();
      scheduleRender();
    }
  });

  elements.applyNavsatBtn?.addEventListener("click", () => {
    sendCfgNavsat(getNavsatMaskFromUi());
  });

  function sendCfgPrt(forceExtended, cardKey) {
    const portId = clampInt(elements.prtPortId?.value, 0, 4, 0);
    const baudRate = clampInt(elements.prtBaudSelect?.value, 1200, 4000000, 115200);
    const cached = state.cfgPrts[portId];
    const prevBaud = cached?.baudRate ?? state.cfgPrt?.baudRate;
    const variant = forceExtended ? "extended20" : resolvePrtVariant();
    const inProtoMask =
      ((elements.prtInAsbin?.checked ? 0x01 : 0) |
      (elements.prtInNmea?.checked ? 0x02 : 0) |
      (elements.prtInRtcm?.checked ? 0x04 : 0)) >>> 0;
    const outProtoMask =
      ((elements.prtOutAsbin?.checked ? 0x01 : 0) |
      (elements.prtOutNmea?.checked ? 0x02 : 0) |
      (elements.prtOutRtcm?.checked ? 0x04 : 0)) >>> 0;
    const mode = computeUartModeMask();
    const pkt = A.encodeCfgPrtSet({
      portId,
      baudRate,
      variant,
      mode,
      inProtoMask,
      outProtoMask,
      raw20: cached?.raw20,
      res1: cached?.res1,
      res2: cached?.res2,
      res3: cached?.res3
    });
    const baudChangeHint = prevBaud && prevBaud !== baudRate
      ? `No ACK — if baud changed (${prevBaud} → ${baudRate}), reconnect port at ${baudRate} bps`
      : null;
    return applyAndVerify(
      cardKey || "prt",
      "CFG-PRT",
      A.CLASS_CFG,
      0x00,
      "CFG-PRT",
      pkt,
      A.encodeCfgPrtPoll(portId),
      3500,
      {
        baudChangeHint,
        matchFn: (d) => d.data?.portId === portId,
        verify: (data) => {
          if (!data) return { ok: true };
          if (data.portId !== portId || data.baudRate !== baudRate) {
            return {
              ok: false,
              label: "Mismatch",
              tone: "warn",
              detail: `Read back port ${data.portId} @ ${data.baudRate} bps (requested port ${portId} @ ${baudRate} bps)`
            };
          }
          if (variant === "extended20" && data.variant === "extended20") {
            const protoOk = (data.inProtoMask & 0x07) === (inProtoMask & 0x07) && (data.outProtoMask & 0x07) === (outProtoMask & 0x07);
            if (!protoOk) {
              return { ok: false, label: "Mismatch", tone: "warn", detail: "CFG-PRT protocol masks differed on readback" };
            }
          }
          return { ok: true };
        }
      }
    );
  }

  elements.applyPrtBtn?.addEventListener("click", () => sendCfgPrt(false, "prt"));
  elements.applyPrtAdvBtn?.addEventListener("click", () => sendCfgPrt(true, "prtAdv"));
  elements.pollPrtBtn?.addEventListener("click", async () => {
    if (!isConnected()) return;
    const portId = clampInt(elements.prtPortId?.value, 0, 4, 0);
    const op = beginOperation("prt");
    try {
      const res = await sendAsbinPollWaitAck(A.encodeCfgPrtPoll(portId), A.CLASS_CFG, 0x00, "CFG-PRT", `CFG-PRT poll port ${portId}`, 2200, (d) => d.data?.portId === portId);
      if (!op.isCurrent()) return;
      if (res.dataReceived) {
        state.unsupportedCfg.delete("06:00");
        op.setStatus("Port read", "pass", `CFG-PRT port ${portId} loaded`);
      } else if (res.acked === false) {
        op.setStatus("NAK", "fail", `CFG-PRT poll for port ${portId} returned ACK-NAK`);
      } else {
        op.setStatus("No reply", "warn", `No CFG-PRT reply for port ${portId}`);
      }
    } finally {
      op.finish();
      scheduleRender();
    }
  });

  elements.applyMsgBtn?.addEventListener("click", applyCfgMsgBatch);

  elements.applyRateBtn?.addEventListener("click", async () => {
    if (!isConnected()) return;
    resetAllSafetyArms();
    state.readingSettings = false;
    const op = beginOperation("rate");
    const measRateMs = clampInt(elements.rateSelect?.value, 20, 65535, 1000);
    const navRate = clampInt(elements.navRate?.value, 1, 127, 1);
    const timeRef = clampInt(elements.timeRef?.value, 0, 5, 0);
    if (elements.navRate) elements.navRate.value = String(navRate);
    const lenHint = state.cfgRate?.rawLength === 2 ? 2 : 6;
    const pollPkt = A.encodeCfgRatePoll();
    try {
      op.setStatus(`Sending CFG-RATE (${lenHint}B)...`, "neutral", "Waiting for ACK-ACK...");
      let res = await sendAsbinSetWaitAck(
        A.encodeCfgRateSet(measRateMs, navRate, timeRef, lenHint),
        A.CLASS_CFG,
        0x04,
        `CFG-RATE (${lenHint}B)`,
        2600
      );
      if (!op.isCurrent()) return;
      if (res.status === "tx_error") {
        op.setStatus("TX failed", "fail", res.error || "Write error");
        return;
      }
      let usedLen = lenHint;
      if (res.acked === null && lenHint === 6 && !state.cfgRate) {
        op.setStatus("Trying CFG-RATE (2B)...", "neutral", "No ACK on 6B; testing compact 2B format");
        res = await sendAsbinSetWaitAck(
          A.encodeCfgRateSet(measRateMs, navRate, timeRef, 2),
          A.CLASS_CFG,
          0x04,
          "CFG-RATE (2B)",
          2200
        );
        if (!op.isCurrent()) return;
        if (res.status === "tx_error") {
          op.setStatus("TX failed", "fail", res.error || "Write error");
          return;
        }
        usedLen = 2;
      }
      if (res.acked === false) {
        state.unsupportedCfg.add("06:04");
        updateFirmwareCapabilityHints();
        op.setStatus("NAK", "fail", "CFG-RATE (06:04) rejected by module");
        return;
      }
      if (res.acked === null) {
        if (hasActiveAsbinLink()) {
          state.noReplyCfg.add("06:04");
          updateFirmwareCapabilityHints();
        }
        if (lenHint === 6 && !state.cfgRate) {
          op.setStatus(
            "No ACK (unsupported?)",
            "warn",
            "CFG-RATE (06:04) got no reply for 6B or 2B — this firmware may lock rate at 1 Hz"
          );
        } else {
          op.setStatus("Sent (no ACK)", "warn", "CFG-RATE transmitted; no ACK-ACK within timeout");
        }
        return;
      }
      state.unsupportedCfg.delete("06:04");
      state.noReplyCfg.delete("06:04");
      updateFirmwareCapabilityHints();
      const pollRes = await sendAsbinPollWaitAck(pollPkt, A.CLASS_CFG, 0x04, "CFG-RATE", "CFG-RATE verify", 1600);
      if (!op.isCurrent()) return;
      if (!pollRes.dataReceived && usedLen === 2) {
        state.cfgRate = { measRateMs, navRate: 1, timeRef: 0, rawLength: 2 };
      }
      if (pollRes.dataReceived) {
        const rb = pollRes.decoded?.data;
        const match = rb && rb.measRateMs === measRateMs && (rb.rawLength < 4 || rb.navRate === navRate) && (rb.rawLength < 6 || rb.timeRef === timeRef);
        op.setStatus(
          match ? "Applied" : "Mismatch",
          match ? "pass" : "warn",
          match ? "CFG-RATE ACK-ACK + readback verified" : `Requested ${measRateMs} ms, module read back ${rb?.measRateMs ?? "--"} ms`
        );
      } else {
        op.setStatus(`ACK OK (${usedLen}B)`, "pass", `CFG-RATE (${usedLen}B) ACK-ACK verified`);
      }
      scheduleRender();
    } catch (error) {
      op.setStatus("TX failed", "fail", error?.message || "Write error");
    } finally {
      op.finish();
    }
  });

  elements.applyFiltersBtn?.addEventListener("click", applyFiltersBatch);
  elements.applyEnvNmeaBtn?.addEventListener("click", applyEnvNmeaBatch);

  elements.applyPpsBtn?.addEventListener("click", sendCfgPps);

  elements.applySurveyBtn?.addEventListener("click", () => {
    const minDurS = clampInt(elements.surveyMinDur?.value, 0, 86400, 60);
    const accLimitMm = clampInt(elements.surveyAccMm?.value, 0, 1e9, 5000);
    applyAndVerify(
      "timing",
      "CFG-SURVEY",
      A.CLASS_CFG,
      0x12,
      "CFG-SURVEY",
      A.encodeCfgSurveySet({ minDurS, accLimitMm }),
      A.encodeCfgSurveyPoll(),
      3500,
      {
        verify: (d) => (!d || (d.minDurS === minDurS && d.accLimitMm === accLimitMm))
          ? { ok: true }
          : { ok: false, label: "Mismatch", tone: "warn", detail: "CFG-SURVEY readback differed from requested parameters" }
      }
    );
  });

  elements.applyFixedEcefBtn?.addEventListener("click", () => {
    const xM = clampNum(elements.fixedX?.value, -2e7, 2e7, 0);
    const yM = clampNum(elements.fixedY?.value, -2e7, 2e7, 0);
    const zM = clampNum(elements.fixedZ?.value, -2e7, 2e7, 0);
    applyAndVerify(
      "timing",
      "CFG-FIXEDECEF",
      A.CLASS_CFG,
      0x14,
      "CFG-FIXEDECEF",
      A.encodeCfgFixedEcefSet({ xM, yM, zM }),
      A.encodeCfgFixedEcefPoll(),
      3500,
      {
        verify: (d) => (!d || (Math.abs(d.xM - xM) < 0.05 && Math.abs(d.yM - yM) < 0.05 && Math.abs(d.zM - zM) < 0.05))
          ? { ok: true }
          : { ok: false, label: "Mismatch", tone: "warn", detail: "CFG-FIXEDECEF readback differed from requested coordinates" }
      }
    );
  });

  elements.fillCurrentEcefBtn?.addEventListener("click", () => {
    if (!tracker) return;
    const snap = tracker.getSnapshot();
    const fix = snap?.fix;
    if (fix && Number.isFinite(fix.ecefX) && Number.isFinite(fix.ecefY) && Number.isFinite(fix.ecefZ)) {
      if (elements.fixedX) elements.fixedX.value = fix.ecefX.toFixed(3);
      if (elements.fixedY) elements.fixedY.value = fix.ecefY.toFixed(3);
      if (elements.fixedZ) elements.fixedZ.value = fix.ecefZ.toFixed(3);
      setCommandStatus("ECEF filled", "pass", "Copied live ECEF coordinates", "timing");
    } else if (fix && Number.isFinite(fix.lat) && Number.isFinite(fix.lon)) {
      const h = Number.isFinite(fix.height)
        ? fix.height
        : (Number.isFinite(fix.alt) ? fix.alt + (Number.isFinite(fix.sepGeoid) ? fix.sepGeoid : 0) : 0);
      const conv = llaToEcef(fix.lat, fix.lon, h);
      if (elements.fixedX) elements.fixedX.value = conv.x.toFixed(3);
      if (elements.fixedY) elements.fixedY.value = conv.y.toFixed(3);
      if (elements.fixedZ) elements.fixedZ.value = conv.z.toFixed(3);
      setCommandStatus("ECEF computed", "pass", "Computed WGS-84 ECEF from live LLA fix", "timing");
    } else {
      setCommandStatus("No fix", "warn", "Waiting for valid GNSS fix", "timing");
    }
  });

  elements.applyFixedLlaBtn?.addEventListener("click", () => {
    const latDeg = clampNum(elements.fixedLat?.value, -90, 90, 0);
    const lonDeg = clampNum(elements.fixedLon?.value, -180, 180, 0);
    const altM = clampNum(elements.fixedAlt?.value, -10000, 100000, 0);
    const format = elements.fixedLlaFormat?.value || "int32";
    applyAndVerify(
      "timing",
      "CFG-FIXEDLLA",
      A.CLASS_CFG,
      0x13,
      "CFG-FIXEDLLA",
      A.encodeCfgFixedLlaSet({ latDeg, lonDeg, altM, format }),
      A.encodeCfgFixedLlaPoll(),
      3500,
      {
        verify: (d) => (!d || (Math.abs(d.latDeg - latDeg) < 1e-6 && Math.abs(d.lonDeg - lonDeg) < 1e-6 && Math.abs(d.altM - altM) < 0.05))
          ? { ok: true }
          : { ok: false, label: "Mismatch", tone: "warn", detail: "CFG-FIXEDLLA readback differed from requested coordinates" }
      }
    );
  });

  elements.fillCurrentLlaBtn?.addEventListener("click", () => {
    if (!tracker) return;
    const snap = tracker.getSnapshot();
    const fix = snap?.fix;
    if (fix && Number.isFinite(fix.lat) && Number.isFinite(fix.lon)) {
      const h = Number.isFinite(fix.height)
        ? fix.height
        : (Number.isFinite(fix.alt) ? fix.alt + (Number.isFinite(fix.sepGeoid) ? fix.sepGeoid : 0) : 0);
      if (elements.fixedLat) elements.fixedLat.value = fix.lat.toFixed(7);
      if (elements.fixedLon) elements.fixedLon.value = fix.lon.toFixed(7);
      if (elements.fixedAlt) elements.fixedAlt.value = h.toFixed(3);
      setCommandStatus("LLA filled", "pass", "Copied live coordinates from Navigation fix", "timing");
    } else {
      setCommandStatus("No fix", "warn", "Waiting for valid GNSS fix", "timing");
    }
  });

  elements.queryMonVerBtn?.addEventListener("click", async () => {
    if (!isConnected()) return;
    const op = beginOperation("info");
    try {
      const res = await sendAsbinPollWaitAck(A.encodeMonVerPoll(), A.CLASS_MON, 0x04, "MON-VER", "MON-VER poll", 2200);
      if (!op.isCurrent()) return;
      if (res.dataReceived) {
        state.unsupportedCfg.delete("0A:04");
        op.setStatus("MON-VER OK", "pass", "Receiver hardware & software strings received");
      } else if (res.acked === false) {
        state.unsupportedCfg.add("0A:04");
        op.setStatus("NAK", "warn", "Module returned ACK-NAK for MON-VER (0A:04)");
      } else {
        op.setStatus("No reply", "warn", "No MON-VER response");
      }
    } finally {
      op.finish();
      scheduleRender();
    }
  });

  elements.pollCfgInfBtn?.addEventListener("click", async () => {
    if (!isConnected()) return;
    const proto = clampInt(elements.infProto?.value, 0, 1, 0);
    const op = beginOperation("info");
    try {
      const res = await sendAsbinPollWaitAck(A.encodeCfgInfPoll(proto), A.CLASS_CFG, 0x02, "CFG-INF", "CFG-INF poll", 2000, (d) => d.data?.protocolId === proto);
      if (!op.isCurrent()) return;
      if (res.dataReceived) {
        state.unsupportedCfg.delete("06:02");
        state.noReplyCfg.delete("06:02");
        op.setStatus("CFG-INF read", "pass", `Protocol ${proto} info mask loaded`);
      } else if (res.acked === false) {
        state.unsupportedCfg.add("06:02");
        op.setStatus("NAK", "warn", "Module returned ACK-NAK for CFG-INF (06:02)");
      } else if (hasActiveAsbinLink()) {
        state.noReplyCfg.add("06:02");
        op.setStatus(
          "Not supported (no reply)",
          "warn",
          "CFG-INF (06:02) got no reply while ASBIN is active (MON-VER works; CFG-INF absent in this firmware)"
        );
      } else {
        op.setStatus("No reply", "warn", "No CFG-INF reply");
      }
    } finally {
      op.finish();
    }
  });

  elements.applyCfgInfBtn?.addEventListener("click", () => {
    const protocolId = clampInt(elements.infProto?.value, 0, 1, 0);
    const bitmask =
      ((elements.infErr?.checked ? 0x01 : 0) |
      (elements.infWarn?.checked ? 0x02 : 0) |
      (elements.infNotice?.checked ? 0x04 : 0) |
      (elements.infTest?.checked ? 0x08 : 0) |
      (elements.infDebug?.checked ? 0x10 : 0)) & 0xff;
    const portIdx = clampInt(elements.prtPortId?.value, 0, 5, 0);
    const mask = new Uint8Array(6);
    if (state.cfgInf?.protocolId === protocolId && state.cfgInf?.mask instanceof Uint8Array) {
      mask.set(state.cfgInf.mask.subarray(0, 6));
    }
    mask[portIdx] = bitmask;
    applyAndVerify(
      "info",
      "CFG-INF",
      A.CLASS_CFG,
      0x02,
      "CFG-INF",
      A.encodeCfgInfSet({ protocolId, mask }),
      A.encodeCfgInfPoll(protocolId),
      3500,
      {
        matchFn: (d) => d.data?.protocolId === protocolId,
        verify: (d) => (!d || (d.protocolId === protocolId && (d.mask?.[portIdx] ?? bitmask) === bitmask))
          ? { ok: true }
          : { ok: false, label: "Mismatch", tone: "warn", detail: "CFG-INF readback differed from requested mask" }
      }
    );
  });

  elements.simpleHotBtn?.addEventListener("click", () => sendSimpleReset(A.SIMPLERST_MODE.HOT, "Hot"));
  elements.simpleWarmBtn?.addEventListener("click", () => sendSimpleReset(A.SIMPLERST_MODE.WARM, "Warm"));
  elements.simpleColdBtn?.addEventListener("click", () => sendSimpleReset(A.SIMPLERST_MODE.COLD, "Cold"));
  elements.simpleHwBtn?.addEventListener("click", () => sendSimpleReset(A.SIMPLERST_MODE.HW_RESET, "HW Reset"));

  elements.rstHotBtn?.addEventListener("click", () => sendCfgRst(0x0000, 0x02, "Hot Start", false));
  elements.rstWarmBtn?.addEventListener("click", () => sendCfgRst(0x0001, 0x02, "Warm Start", false));
  elements.rstColdBtn?.addEventListener("click", () => sendCfgRst(0xffff, 0x02, "Cold Start", false));
  elements.rstFactoryBtn?.addEventListener("click", () => sendCfgRst(0xffff, 0x00, "Factory Reset", true));

  // Lifecycle hooks from app.js
  window.onAllystarNmeaFrame = function onAllystarNmeaFrame(_payload, _rawFrame, alreadyFed) {
    if (!alreadyFed && tracker) {
      tracker.feedNmeaPayload(_payload);
    }
    scheduleRender();
  };

  window.onAllystarBinaryFrame = function onAllystarBinaryFrame(frame, preDecoded) {
    if (!frame || frame.protocol !== "ASBIN") return;
    const decoded = preDecoded !== undefined ? preDecoded : A.decodeBinaryFrame(frame);
    if (!decoded) return;

    const frameCode = `${S.hexByte(frame.cls)}:${S.hexByte(frame.id)}`;
    if (frame.cls === A.CLASS_CFG || frameCode === "0A:04") {
      state.unsupportedCfg.delete(frameCode);
      state.noReplyCfg.delete(frameCode);
    }

    if (decoded.type === "MON-VER") {
      state.monVer = decoded.data;
    } else if (decoded.type === "CFG-PRT") {
      applyCfgPrtToUi(decoded.data);
    } else if (decoded.type === "CFG-NAVSAT") {
      applyCfgNavsatToUi(decoded.data);
    } else if (decoded.type === "CFG-RATE") {
      applyCfgRateToUi(decoded.data);
    } else if (decoded.type === "CFG-PPS") {
      applyCfgPpsToUi(decoded.data);
    } else if (decoded.type === "CFG-ELEV") {
      applyCfgElevToUi(decoded.data);
    } else if (decoded.type === "CFG-DOP") {
      applyCfgDopToUi(decoded.data);
    } else if (decoded.type === "CFG-SPDHOLD") {
      applyCfgSpdholdToUi(decoded.data);
    } else if (decoded.type === "CFG-HEIGHT") {
      applyCfgHeightToUi(decoded.data);
    } else if (decoded.type === "CFG-SBAS") {
      applyCfgSbasToUi(decoded.data);
    } else if (decoded.type === "CFG-NMEAVER") {
      applyCfgNmeaverToUi(decoded.data);
    } else if (decoded.type === "CFG-NMEA") {
      applyCfgNmeaToUi(decoded.data);
    } else if (decoded.type === "CFG-SURVEY") {
      applyCfgSurveyToUi(decoded.data);
    } else if (decoded.type === "CFG-FIXEDECEF") {
      applyCfgFixedEcefToUi(decoded.data);
    } else if (decoded.type === "CFG-FIXEDLLA") {
      applyCfgFixedLlaToUi(decoded.data);
    } else if (decoded.type === "CFG-INF") {
      applyCfgInfToUi(decoded.data);
    } else if (decoded.type === "CFG-MSG") {
      applyCfgMsgToUi(decoded.data);
    }

    if (decoded.type === "ACK-ACK" || decoded.type === "ACK-NAK") {
      const targetKey = `${S.hexByte(decoded.data.targetCls)}:${S.hexByte(decoded.data.targetId)}`;
      const acked = Boolean(decoded.data.acked);
      if (state.pendingAck && state.pendingAck.targetKey === targetKey) {
        resolvePendingAck({ sent: true, acked, status: acked ? "ack" : "nak" });
      }
      if (state.pendingPoll && state.pendingPoll.targetKey === targetKey) {
        const pending = state.pendingPoll;
        pending.acked = acked;
        if (!acked || pending.dataReceived) {
          resolvePendingPoll({
            sent: true,
            acked,
            dataReceived: pending.dataReceived,
            decoded: pending.lastDecoded,
            status: acked ? "ack" : "nak"
          });
        } else if (pending.ackGraceTimer === null) {
          pending.ackGraceTimer = window.setTimeout(() => {
            if (state.pendingPoll === pending) {
              resolvePendingPoll({
                sent: true,
                acked: true,
                dataReceived: pending.dataReceived,
                decoded: pending.lastDecoded,
                status: "ack"
              });
            }
          }, 450);
        }
      }
    } else if (state.pendingPoll && decoded.type === state.pendingPoll.expectedType && (!state.pendingPoll.matchFn || state.pendingPoll.matchFn(decoded))) {
      const pending = state.pendingPoll;
      pending.dataReceived = true;
      pending.lastDecoded = decoded;
      if (pending.ackGraceTimer !== null) {
        window.clearTimeout(pending.ackGraceTimer);
        pending.ackGraceTimer = null;
      }
      if (pending.graceTimer === null) {
        pending.graceTimer = window.setTimeout(() => {
          if (state.pendingPoll === pending) {
            resolvePendingPoll({
              sent: true,
              acked: pending.acked !== null ? pending.acked : true,
              dataReceived: true,
              decoded: pending.lastDecoded,
              status: "data"
            });
          }
        }, 120);
      }
    }

    scheduleRender();
  };

  window.onAllystarConnectionChange = function onAllystarConnectionChange(connected, label) {
    if (connected) {
      state.activeOpBusy = false;
      clearCardStatuses();
      setCommandStatus("Ready", "neutral", `${label} · Click 'Read settings' to poll Allystar module`);
    } else {
      state.baudSelectTouched = false;
      state.unsupportedCfg.clear();
      state.unsupportedCfgMsg.clear();
      state.noReplyCfg.clear();
      updateUnsupportedMsgUi();
      cancelPendingWaiters();
      state.activeOpSeq += 1;
      state.activeOpBusy = false;
      state.readingSettings = false;
      resetAllSafetyArms();
      clearCardStatuses();
      updateBaudWarning();
      setCommandStatus("Idle", "neutral", label || "Port disconnected");
    }
    updateButtonsEnabled();
    scheduleRender();
  };

  window.onAllystarTabChange = function onAllystarTabChange(tabId) {
    if (tabId === "allystarTab") {
      render();
    }
  };

  window.onAllystarDataReset = function onAllystarDataReset() {
    state.monVer = null;
    state.cfgPrt = null;
    state.cfgPrts = {};
    state.cfgNavsat = null;
    state.cfgRate = null;
    state.cfgPps = null;
    state.cfgPpsVariantDetected = null;
    state.cfgElev = null;
    state.cfgDop = null;
    state.cfgSpdhold = null;
    state.cfgHeight = null;
    state.cfgSbas = null;
    state.cfgNmea = null;
    state.cfgNmeaver = null;
    state.cfgSurvey = null;
    state.cfgFixedEcef = null;
    state.cfgFixedLla = null;
    state.cfgInf = null;
    state.cfgMsgRates = {};
    state.unsupportedCfg.clear();
    state.unsupportedCfgMsg.clear();
    state.noReplyCfg.clear();
    msgRowsByKey.forEach((entry) => {
      if (entry?.row) entry.row.title = "";
    });
    updateUnsupportedMsgUi();
    updateEnvExtraReadout();
    state.baudSelectTouched = false;
    state.activeOpSeq += 1;
    state.activeOpBusy = false;
    state.readingSettings = false;
    cancelPendingWaiters();
    clearCardStatuses();
    resetAllSafetyArms();
    updatePpsUiMode();
    updateBaudWarning();
    updateNmeaWarning();
    updateButtonsEnabled();
    scheduleRender();
  };

  window.allystarRefreshAfterProfileImport = function allystarRefreshAfterProfileImport(opts) {
    if (opts?.prtBaudChanged) state.baudSelectTouched = true;
    syncNavsatCheckboxesFromHex();
    updatePpsUiMode();
    updatePrtAdvPreview();
    updateSurveyAccNote();
    updateSpdHoldReadout();
    updateNmeaWarning();
    updateBaudWarning();
    scheduleRender();
  };

  window.allystarSetHeaderStatus = function allystarSetHeaderStatus(label, tone, detail) {
    setCommandStatus(label, tone, detail, "header");
  };

  window.setInterval(() => {
    if (isConnected()) scheduleRender();
  }, 1500);

  render();
})();
