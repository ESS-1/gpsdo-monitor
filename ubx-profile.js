(function () {
  "use strict";

  const PROFILE_FORMAT = "gpsdo-monitor-ubx-profile";
  const PROFILE_VERSION = 1;

  const elements = {
    exportBtn: document.getElementById("ubloxExportJsonBtn"),
    importBtn: document.getElementById("ubloxImportJsonBtn"),
    fileInput: document.getElementById("ubloxImportJsonFile"),
    banner: document.getElementById("ubloxProfileBanner"),
    bannerText: document.getElementById("ubloxProfileBannerText"),
    clearMarksBtn: document.getElementById("ubloxClearProfileMarksBtn"),
    versionValue: document.getElementById("ubloxVersionValue"),
    gnssList: document.getElementById("ubloxGnssList"),
    msgGrid: document.getElementById("ubloxMsgGrid"),
    nmeaMsgGrid: document.getElementById("ubloxNmeaMsgGrid")
  };

  const CARD_LABELS = {
    gnss: "GNSS Constellations",
    prt: "Serial Port",
    msg: "Message Rates",
    navrate: "Rate & Nav Engine",
    tp: "1PPS Time Pulse",
    tmode: "Time Mode / SVIN",
    antitfm: "Antenna & ITFM",
    navx5: "CFG-NAVX5 Expert",
    inf: "CFG-INF Routing"
  };

  const markedByCard = new Map();
  let lastLoadedFileName = "";

  function byId(id) {
    return document.getElementById(id);
  }

  function getWrapper(controlId) {
    const el = byId(controlId);
    if (!el) return null;
    return el.closest(".field, .chart-toggle, .msg-item, .constellation-row") || el;
  }

  function setSelectValue(selectEl, value, suffixLabel) {
    if (!selectEl) return;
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

  function setHeaderStatus(label, tone, detail) {
    window.ubloxSetHeaderStatus?.(label, tone, detail);
  }

  function markTarget(cardKey, targetEl) {
    if (!cardKey || !targetEl) return;
    targetEl.classList.add("profile-changed");
    let set = markedByCard.get(cardKey);
    if (!set) {
      set = new Set();
      markedByCard.set(cardKey, set);
    }
    set.add(targetEl);
  }

  function updateBanner() {
    if (!elements.banner || !elements.bannerText) return;
    let total = 0;
    const cards = [];
    for (const [cardKey, set] of markedByCard.entries()) {
      if (set.size > 0) {
        total += set.size;
        cards.push(CARD_LABELS[cardKey] || cardKey);
      }
    }
    if (total === 0) {
      elements.banner.hidden = true;
      elements.bannerText.textContent = "";
      return;
    }
    const prefix = lastLoadedFileName ? `Profile "${lastLoadedFileName}": ` : "Profile loaded: ";
    const word = total === 1 ? "field" : "fields";
    elements.bannerText.textContent = `${prefix}${total} changed ${word} pending Apply (${cards.join(", ")})`;
    elements.banner.hidden = false;
  }

  function clearCardMarks(cardKey) {
    const set = markedByCard.get(cardKey);
    if (!set || set.size === 0) return;
    for (const el of set) {
      el.classList.remove("profile-changed");
    }
    markedByCard.delete(cardKey);
    updateBanner();
  }

  function clearAllMarks() {
    for (const set of markedByCard.values()) {
      for (const el of set) {
        el.classList.remove("profile-changed");
      }
    }
    markedByCard.clear();
    lastLoadedFileName = "";
    updateBanner();
  }

  function readInt(id, fallback) {
    const el = byId(id);
    if (!el) return fallback;
    const n = Math.round(Number(el.value));
    return Number.isFinite(n) ? n : fallback;
  }

  function readFloat(id, fallback) {
    const el = byId(id);
    if (!el) return fallback;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : fallback;
  }

  function readCheckbox(id, fallback) {
    const el = byId(id);
    return el ? Boolean(el.checked) : Boolean(fallback);
  }

  function findGnssInput(attrSelector, datasetKey, id) {
    if (!elements.gnssList) return null;
    const target = String(id);
    return Array.from(elements.gnssList.querySelectorAll(attrSelector))
      .find((el) => el.dataset[datasetKey] === target) || null;
  }

  function readGnssFromUi() {
    const out = {};
    if (!elements.gnssList) return out;
    elements.gnssList.querySelectorAll("input[data-ubx-gnss-id]").forEach((cb) => {
      const id = cb.dataset.ubxGnssId;
      if (!id) return;
      const resInput = findGnssInput("input[data-ubx-res-id]", "ubxResId", id);
      const maxInput = findGnssInput("input[data-ubx-max-id]", "ubxMaxId", id);
      out[id] = {
        enable: Boolean(cb.checked),
        resTrkCh: resInput ? Math.max(0, Math.min(255, Math.round(Number(resInput.value)) || 0)) : 0,
        maxTrkCh: maxInput ? Math.max(0, Math.min(255, Math.round(Number(maxInput.value)) || 0)) : 0
      };
    });
    return out;
  }

  function readMsgMapFromGrid(grid, map) {
    if (!grid) return;
    const rateByKey = new Map();
    grid.querySelectorAll("input[data-ubx-rate-key]").forEach((input) => {
      if (input.dataset.ubxRateKey) rateByKey.set(input.dataset.ubxRateKey, input);
    });
    grid.querySelectorAll("input[data-ubx-msg-key]").forEach((cb) => {
      const key = cb.dataset.ubxMsgKey;
      if (!key) return;
      const rateInput = rateByKey.get(key);
      const div = rateInput ? Math.max(1, Math.min(255, Math.round(Number(rateInput.value)) || 1)) : 1;
      map[key] = cb.checked ? div : 0;
    });
  }

  function buildProfileFromUi() {
    const moduleText = elements.versionValue?.textContent?.trim();
    const msg = {};
    readMsgMapFromGrid(elements.msgGrid, msg);
    readMsgMapFromGrid(elements.nmeaMsgGrid, msg);

    return {
      format: PROFILE_FORMAT,
      version: PROFILE_VERSION,
      exportedAt: new Date().toISOString(),
      moduleVersion: moduleText && moduleText !== "--" ? moduleText : undefined,
      genMode: String(byId("ubloxGenSelect")?.value || "auto"),
      valLayers: readInt("ubloxValLayers", 7),
      valGetLayer: readInt("ubloxValGetLayer", 0),
      gnss: readGnssFromUi(),
      prt: {
        portId: readInt("ubloxPrtPortId", 1),
        baudRate: readInt("ubloxPrtBaudSelect", 115200),
        dataBits: readInt("ubloxPrtDataBits", 8),
        parity: String(byId("ubloxPrtParity")?.value || "N"),
        stopBits: String(byId("ubloxPrtStopBits")?.value || "1"),
        inUbx: readCheckbox("ubloxPrtInUbx", true),
        inNmea: readCheckbox("ubloxPrtInNmea", true),
        inRtcm: readCheckbox("ubloxPrtInRtcm", false),
        outUbx: readCheckbox("ubloxPrtOutUbx", true),
        outNmea: readCheckbox("ubloxPrtOutNmea", true),
        outRtcm: readCheckbox("ubloxPrtOutRtcm", false)
      },
      msg,
      navrate: {
        measRateMs: readInt("ubloxRateSelect", 1000),
        navRate: readInt("ubloxNavRate", 1),
        timeRef: readInt("ubloxTimeRef", 1),
        dynModel: readInt("ubloxDynModel", 2),
        fixMode: readInt("ubloxFixMode", 3),
        minElevDeg: readInt("ubloxMinElev", 5),
        minCnoDbHz: readInt("ubloxMinCno", 0),
        maxPdop: readFloat("ubloxMaxPdop", 25),
        staticHoldCmS: readInt("ubloxStaticHold", 0),
        sbasEnabled: readInt("ubloxSbasEnabled", 1),
        nmeaVersion: readInt("ubloxNmeaVersion", 0x41),
        nmeaMaxSv: readInt("ubloxNmeaMaxSv", 0)
      },
      tp: {
        tpIdx: readInt("ubloxTpIdx", 0),
        grid: readInt("ubloxTpGrid", 0),
        polarity: readInt("ubloxTpPolarity", 1),
        pulseDef: readInt("ubloxTpPulseDef", 0),
        lenDef: readInt("ubloxTpLenDef", 1),
        syncMode: readInt("ubloxTpSyncMode", 0),
        periodUnlockedUs: readFloat("ubloxTpPeriodUnlocked", 1000000),
        lenUnlockedUs: readFloat("ubloxTpLenUnlocked", 0),
        periodLockedUs: readFloat("ubloxTpPeriodLocked", 1000000),
        lenLockedUs: readFloat("ubloxTpLenLocked", 100000),
        cableDelayNs: readInt("ubloxTpCableDelay", 0),
        rfDelayNs: readInt("ubloxTpRfDelay", 0),
        userDelayNs: readInt("ubloxTpUserDelay", 0),
        active: readCheckbox("ubloxTpActive", true),
        lockGnss: readCheckbox("ubloxTpLockGnss", true),
        lockedOtherSet: readCheckbox("ubloxTpLockedOther", true),
        alignToTow: readCheckbox("ubloxTpAlignTow", true)
      },
      tmode: {
        mode: readInt("ubloxTmodeMode", 0),
        legacyVariant: String(byId("ubloxTmodeLegacyVariant")?.value || "tmode3"),
        svinMinDurS: readInt("ubloxSvinMinDur", 60),
        svinAccLimitM: readFloat("ubloxSvinAccLimitM", 2.0),
        posType: String(byId("ubloxTmodePosType")?.value || "ecef"),
        fixedAccM: readFloat("ubloxFixedAccM", 0.5),
        ecefXM: readFloat("ubloxFixedX", 0),
        ecefYM: readFloat("ubloxFixedY", 0),
        ecefZM: readFloat("ubloxFixedZ", 0),
        latDeg: readFloat("ubloxFixedLat", 0),
        lonDeg: readFloat("ubloxFixedLon", 0),
        altM: readFloat("ubloxFixedAlt", 0)
      },
      antitfm: {
        svcs: readCheckbox("ubloxAntSvcs", false),
        scd: readCheckbox("ubloxAntScd", false),
        ocd: readCheckbox("ubloxAntOcd", false),
        pdwnOnScd: readCheckbox("ubloxAntPdwn", false),
        recovery: readCheckbox("ubloxAntRecover", false),
        itfmEnable: readCheckbox("ubloxItfmEnable", false),
        itfmEnable2: readCheckbox("ubloxItfmEnable2", false),
        itfmAntSetting: readInt("ubloxItfmAntSetting", 0),
        itfmBbThreshold: readInt("ubloxItfmBbThresh", 3),
        itfmCwThreshold: readInt("ubloxItfmCwThresh", 15)
      },
      navx5: {
        minSVs: readInt("ubloxNavx5MinSvs", 0),
        maxSVs: readInt("ubloxNavx5MaxSvs", 0),
        minCNO: readInt("ubloxNavx5MinCno", 0),
        wknRollover: readInt("ubloxNavx5WknRollover", 0),
        aopOrbMaxErr: readInt("ubloxNavx5AopMaxErr", 0),
        sigAttenCompMode: readInt("ubloxNavx5SigAtten", 0),
        iniFix3D: readCheckbox("ubloxNavx5IniFix3d", false),
        ackAiding: readCheckbox("ubloxNavx5AckAiding", false),
        useAOP: readCheckbox("ubloxNavx5AopEnable", false),
        applySigAtten: readCheckbox("ubloxNavx5ApplySigAtten", false)
      },
      inf: {
        protoId: readInt("ubloxInfProto", 0),
        portId: readInt("ubloxInfPort", 1),
        err: readCheckbox("ubloxInfErr", true),
        warn: readCheckbox("ubloxInfWarn", true),
        notice: readCheckbox("ubloxInfNotice", true),
        test: readCheckbox("ubloxInfTest", false),
        debug: readCheckbox("ubloxInfDebug", false)
      }
    };
  }

  function applyCheckbox(cardKey, id, val) {
    if (typeof val !== "boolean") return false;
    const el = byId(id);
    if (!el) return false;
    const prev = Boolean(el.checked);
    el.checked = val;
    if (prev !== val) {
      markTarget(cardKey, getWrapper(id));
      return true;
    }
    return false;
  }

  function applySelectInt(cardKey, id, rawVal, min, max, suffix) {
    if (rawVal === null || rawVal === undefined || rawVal === "" || typeof rawVal === "boolean") return false;
    if (typeof rawVal === "string" && rawVal.trim() === "") return false;
    const n = Math.round(Number(rawVal));
    if (!Number.isFinite(n)) return false;
    const clamped = Math.max(min, Math.min(max, n));
    const el = byId(id);
    if (!el) return false;
    const hadPrev = el.value !== "";
    const prev = hadPrev ? Number(el.value) : NaN;
    setSelectValue(el, clamped, suffix);
    if (!hadPrev || prev !== clamped) {
      markTarget(cardKey, getWrapper(id));
      return true;
    }
    return false;
  }

  function applySelectString(cardKey, id, rawVal, allowed) {
    if (typeof rawVal !== "string") return false;
    const v = rawVal.trim();
    if (allowed && !allowed.includes(v)) return false;
    const el = byId(id);
    if (!el) return false;
    const prev = String(el.value);
    setSelectValue(el, v);
    if (prev !== v) {
      markTarget(cardKey, getWrapper(id));
      return true;
    }
    return false;
  }

  function applyNum(cardKey, id, rawVal, min, max, isInt) {
    if (rawVal === null || rawVal === undefined || rawVal === "" || typeof rawVal === "boolean") return false;
    if (typeof rawVal === "string" && rawVal.trim() === "") return false;
    const parsed = isInt ? Math.round(Number(rawVal)) : Number(rawVal);
    if (!Number.isFinite(parsed)) return false;
    const clamped = Math.max(min, Math.min(max, parsed));
    const el = byId(id);
    if (!el) return false;
    const hadPrev = el.value !== "";
    const prev = hadPrev ? Number(el.value) : NaN;
    el.value = String(isInt ? clamped : Number(clamped.toFixed(8)));
    const changed = !hadPrev || !Number.isFinite(prev) || (isInt ? prev !== clamped : Math.abs(prev - clamped) > 1e-8);
    if (changed) {
      markTarget(cardKey, getWrapper(id));
      return true;
    }
    return false;
  }

  function setMsgRowUi(key, rateVal) {
    for (const grid of [elements.msgGrid, elements.nmeaMsgGrid]) {
      if (!grid) continue;
      const cb = Array.from(grid.querySelectorAll("input[data-ubx-msg-key]"))
        .find((el) => el.dataset.ubxMsgKey === key);
      if (!cb) continue;
      const rateInput = Array.from(grid.querySelectorAll("input[data-ubx-rate-key]"))
        .find((el) => el.dataset.ubxRateKey === key);
      const row = cb.closest(".msg-item");
      const rate = Math.max(0, Math.min(255, Math.round(Number(rateVal)) || 0));
      const prevEnabled = Boolean(cb.checked);
      const prevDiv = rateInput ? Math.max(1, Math.min(255, Math.round(Number(rateInput.value)) || 1)) : 1;
      const prevRate = prevEnabled ? prevDiv : 0;

      cb.checked = rate > 0;
      row?.classList.toggle("active", rate > 0);
      if (rateInput && rate > 0) rateInput.value = String(rate);
      if (prevRate !== rate) {
        markTarget("msg", row || cb);
        return true;
      }
      return false;
    }
    return false;
  }

  function hasKnownSection(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
    return ["gnss", "prt", "msg", "navrate", "tp", "tmode", "antitfm", "navx5", "inf"].some(
      (k) => obj[k] && typeof obj[k] === "object"
    );
  }

  function applyProfileToUi(profile, fileName) {
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
      throw new Error("JSON root must be an object");
    }
    if (profile.format && profile.format !== PROFILE_FORMAT) {
      throw new Error(`Unsupported profile format: ${profile.format}`);
    }
    if (!hasKnownSection(profile)) {
      throw new Error("No recognized u-blox UBX sections found in JSON");
    }

    clearAllMarks();
    lastLoadedFileName = fileName || "";
    let prtBaudChanged = false;

    if (typeof profile.genMode === "string") {
      applySelectString("gnss", "ubloxGenSelect", profile.genMode, ["auto", "legacy", "val"]);
    }
    if (profile.valLayers !== undefined) {
      const vl = Number(profile.valLayers);
      if (vl === 1 || vl === 3 || vl === 7) {
        setSelectValue(byId("ubloxValLayers"), vl);
      }
    }
    if (profile.valGetLayer !== undefined) {
      const gl = Number(profile.valGetLayer);
      if (gl === 0 || gl === 1 || gl === 2 || gl === 7) {
        setSelectValue(byId("ubloxValGetLayer"), gl);
      }
    }

    if (profile.gnss && typeof profile.gnss === "object" && elements.gnssList) {
      for (const [id, cfg] of Object.entries(profile.gnss)) {
        if (!cfg || typeof cfg !== "object") continue;
        const cb = findGnssInput("input[data-ubx-gnss-id]", "ubxGnssId", id);
        if (!cb) continue;
        const row = cb.closest(".constellation-row");
        const resInput = findGnssInput("input[data-ubx-res-id]", "ubxResId", id);
        const maxInput = findGnssInput("input[data-ubx-max-id]", "ubxMaxId", id);
        let changed = false;
        if (typeof cfg.enable === "boolean" && cb.checked !== cfg.enable) {
          cb.checked = cfg.enable;
          changed = true;
        }
        if (
          resInput &&
          cfg.resTrkCh !== null &&
          cfg.resTrkCh !== undefined &&
          cfg.resTrkCh !== "" &&
          typeof cfg.resTrkCh !== "boolean" &&
          !(typeof cfg.resTrkCh === "string" && cfg.resTrkCh.trim() === "") &&
          Number.isFinite(Number(cfg.resTrkCh))
        ) {
          const v = Math.max(0, Math.min(255, Math.round(Number(cfg.resTrkCh))));
          if (Number(resInput.value) !== v) {
            resInput.value = String(v);
            changed = true;
          }
        }
        if (
          maxInput &&
          cfg.maxTrkCh !== null &&
          cfg.maxTrkCh !== undefined &&
          cfg.maxTrkCh !== "" &&
          typeof cfg.maxTrkCh !== "boolean" &&
          !(typeof cfg.maxTrkCh === "string" && cfg.maxTrkCh.trim() === "") &&
          Number.isFinite(Number(cfg.maxTrkCh))
        ) {
          const v = Math.max(0, Math.min(255, Math.round(Number(cfg.maxTrkCh))));
          if (Number(maxInput.value) !== v) {
            maxInput.value = String(v);
            changed = true;
          }
        }
        if (changed) markTarget("gnss", row || cb);
      }
    }

    if (profile.prt && typeof profile.prt === "object") {
      applySelectInt("prt", "ubloxPrtPortId", profile.prt.portId, 0, 5);
      prtBaudChanged = applySelectInt("prt", "ubloxPrtBaudSelect", profile.prt.baudRate, 4800, 921600, "custom");
      applySelectInt("prt", "ubloxPrtDataBits", profile.prt.dataBits, 7, 8);
      applySelectString("prt", "ubloxPrtParity", profile.prt.parity, ["N", "E", "O"]);
      applySelectString("prt", "ubloxPrtStopBits", profile.prt.stopBits, ["1", "2"]);
      applyCheckbox("prt", "ubloxPrtInUbx", profile.prt.inUbx);
      applyCheckbox("prt", "ubloxPrtInNmea", profile.prt.inNmea);
      applyCheckbox("prt", "ubloxPrtInRtcm", profile.prt.inRtcm);
      applyCheckbox("prt", "ubloxPrtOutUbx", profile.prt.outUbx);
      applyCheckbox("prt", "ubloxPrtOutNmea", profile.prt.outNmea);
      applyCheckbox("prt", "ubloxPrtOutRtcm", profile.prt.outRtcm);
    }

    if (profile.msg && typeof profile.msg === "object") {
      for (const [key, val] of Object.entries(profile.msg)) {
        if (val === null || val === undefined || val === "" || typeof val === "boolean" || !Number.isFinite(Number(val))) {
          continue;
        }
        setMsgRowUi(key, val);
      }
    }

    if (profile.navrate && typeof profile.navrate === "object") {
      applySelectInt("navrate", "ubloxRateSelect", profile.navrate.measRateMs, 25, 65535, "custom");
      applyNum("navrate", "ubloxNavRate", profile.navrate.navRate, 1, 127, true);
      applySelectInt("navrate", "ubloxTimeRef", profile.navrate.timeRef, 0, 4);
      applySelectInt("navrate", "ubloxDynModel", profile.navrate.dynModel, 0, 12);
      applySelectInt("navrate", "ubloxFixMode", profile.navrate.fixMode, 1, 3);
      applyNum("navrate", "ubloxMinElev", profile.navrate.minElevDeg, -15, 89, true);
      applyNum("navrate", "ubloxMinCno", profile.navrate.minCnoDbHz, 0, 63, true);
      applyNum("navrate", "ubloxMaxPdop", profile.navrate.maxPdop, 0, 500, false);
      applyNum("navrate", "ubloxStaticHold", profile.navrate.staticHoldCmS, 0, 255, true);
      applySelectInt("navrate", "ubloxSbasEnabled", profile.navrate.sbasEnabled, 0, 1);
      applySelectInt("navrate", "ubloxNmeaVersion", profile.navrate.nmeaVersion, 0x20, 0x50);
      applyNum("navrate", "ubloxNmeaMaxSv", profile.navrate.nmeaMaxSv, 0, 99, true);
    }

    if (profile.tp && typeof profile.tp === "object") {
      applySelectInt("tp", "ubloxTpIdx", profile.tp.tpIdx, 0, 1);
      applySelectInt("tp", "ubloxTpGrid", profile.tp.grid, 0, 4);
      applySelectInt("tp", "ubloxTpPolarity", profile.tp.polarity, 0, 1);
      applySelectInt("tp", "ubloxTpPulseDef", profile.tp.pulseDef, 0, 1);
      applySelectInt("tp", "ubloxTpLenDef", profile.tp.lenDef, 0, 1);
      applySelectInt("tp", "ubloxTpSyncMode", profile.tp.syncMode, 0, 1);
      applyNum("tp", "ubloxTpPeriodUnlocked", profile.tp.periodUnlockedUs, 0, 100000000, false);
      applyNum("tp", "ubloxTpLenUnlocked", profile.tp.lenUnlockedUs, 0, 100000000, false);
      applyNum("tp", "ubloxTpPeriodLocked", profile.tp.periodLockedUs, 1, 100000000, false);
      applyNum("tp", "ubloxTpLenLocked", profile.tp.lenLockedUs, 0, 100000000, false);
      applyNum("tp", "ubloxTpCableDelay", profile.tp.cableDelayNs, -32768, 32767, true);
      applyNum("tp", "ubloxTpRfDelay", profile.tp.rfDelayNs, -32768, 32767, true);
      applyNum("tp", "ubloxTpUserDelay", profile.tp.userDelayNs, -2000000000, 2000000000, true);
      applyCheckbox("tp", "ubloxTpActive", profile.tp.active);
      applyCheckbox("tp", "ubloxTpLockGnss", profile.tp.lockGnss);
      applyCheckbox("tp", "ubloxTpLockedOther", profile.tp.lockedOtherSet);
      applyCheckbox("tp", "ubloxTpAlignTow", profile.tp.alignToTow);
    }

    if (profile.tmode && typeof profile.tmode === "object") {
      applySelectInt("tmode", "ubloxTmodeMode", profile.tmode.mode, 0, 2);
      applySelectString("tmode", "ubloxTmodeLegacyVariant", profile.tmode.legacyVariant, ["tmode3", "tmode2"]);
      applyNum("tmode", "ubloxSvinMinDur", profile.tmode.svinMinDurS, 0, 86400, true);
      applyNum("tmode", "ubloxSvinAccLimitM", profile.tmode.svinAccLimitM, 0.001, 100000, false);
      applySelectString("tmode", "ubloxTmodePosType", profile.tmode.posType, ["ecef", "lla"]);
      applyNum("tmode", "ubloxFixedAccM", profile.tmode.fixedAccM, 0, 100000, false);
      applyNum("tmode", "ubloxFixedX", profile.tmode.ecefXM, -10000000, 10000000, false);
      applyNum("tmode", "ubloxFixedY", profile.tmode.ecefYM, -10000000, 10000000, false);
      applyNum("tmode", "ubloxFixedZ", profile.tmode.ecefZM, -10000000, 10000000, false);
      applyNum("tmode", "ubloxFixedLat", profile.tmode.latDeg, -90, 90, false);
      applyNum("tmode", "ubloxFixedLon", profile.tmode.lonDeg, -180, 180, false);
      applyNum("tmode", "ubloxFixedAlt", profile.tmode.altM, -1000, 50000, false);
    }

    if (profile.antitfm && typeof profile.antitfm === "object") {
      applyCheckbox("antitfm", "ubloxAntSvcs", profile.antitfm.svcs);
      applyCheckbox("antitfm", "ubloxAntScd", profile.antitfm.scd);
      applyCheckbox("antitfm", "ubloxAntOcd", profile.antitfm.ocd);
      applyCheckbox("antitfm", "ubloxAntPdwn", profile.antitfm.pdwnOnScd);
      applyCheckbox("antitfm", "ubloxAntRecover", profile.antitfm.recovery);
      applyCheckbox("antitfm", "ubloxItfmEnable", profile.antitfm.itfmEnable);
      applyCheckbox("antitfm", "ubloxItfmEnable2", profile.antitfm.itfmEnable2);
      applySelectInt("antitfm", "ubloxItfmAntSetting", profile.antitfm.itfmAntSetting, 0, 2);
      applyNum("antitfm", "ubloxItfmBbThresh", profile.antitfm.itfmBbThreshold, 0, 15, true);
      applyNum("antitfm", "ubloxItfmCwThresh", profile.antitfm.itfmCwThreshold, 0, 31, true);
    }

    if (profile.navx5 && typeof profile.navx5 === "object") {
      applyNum("navx5", "ubloxNavx5MinSvs", profile.navx5.minSVs, 0, 255, true);
      applyNum("navx5", "ubloxNavx5MaxSvs", profile.navx5.maxSVs, 0, 255, true);
      applyNum("navx5", "ubloxNavx5MinCno", profile.navx5.minCNO, 0, 63, true);
      applyNum("navx5", "ubloxNavx5WknRollover", profile.navx5.wknRollover, 0, 65535, true);
      applyNum("navx5", "ubloxNavx5AopMaxErr", profile.navx5.aopOrbMaxErr, 0, 1000, true);
      applyNum("navx5", "ubloxNavx5SigAtten", profile.navx5.sigAttenCompMode, 0, 255, true);
      applyCheckbox("navx5", "ubloxNavx5IniFix3d", profile.navx5.iniFix3D);
      applyCheckbox("navx5", "ubloxNavx5AckAiding", profile.navx5.ackAiding);
      applyCheckbox("navx5", "ubloxNavx5AopEnable", profile.navx5.useAOP);
      applyCheckbox("navx5", "ubloxNavx5ApplySigAtten", profile.navx5.applySigAtten);
    }

    if (profile.inf && typeof profile.inf === "object") {
      applySelectInt("inf", "ubloxInfProto", profile.inf.protoId, 0, 1);
      applySelectInt("inf", "ubloxInfPort", profile.inf.portId, 0, 5);
      applyCheckbox("inf", "ubloxInfErr", profile.inf.err);
      applyCheckbox("inf", "ubloxInfWarn", profile.inf.warn);
      applyCheckbox("inf", "ubloxInfNotice", profile.inf.notice);
      applyCheckbox("inf", "ubloxInfTest", profile.inf.test);
      applyCheckbox("inf", "ubloxInfDebug", profile.inf.debug);
    }

    window.ubloxRefreshAfterProfileImport?.();

    const baudHintEl = byId("ubloxPortBaudHint");
    if (baudHintEl && prtBaudChanged) {
      baudHintEl.textContent = "Imported profile changed baud rate — verify MCU/USB compatibility before applying.";
    }

    updateBanner();
    let changedCount = 0;
    for (const set of markedByCard.values()) changedCount += set.size;
    if (changedCount > 0) {
      setHeaderStatus("Profile loaded", "neutral", `Loaded "${fileName || "profile.json"}": ${changedCount} changed fields highlighted — click Apply per card to send`);
    } else {
      setHeaderStatus("Profile matches UI", "pass", `Loaded "${fileName || "profile.json"}" — all fields match current form values`);
    }
  }

  function exportProfile() {
    const profile = buildProfileFromUi();
    const json = JSON.stringify(profile, null, 2);
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ublox-profile-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setHeaderStatus("Profile exported", "pass", `Saved ${a.download} (${Object.keys(profile.msg || {}).length} message rates)`);
  }

  elements.exportBtn?.addEventListener("click", exportProfile);
  elements.importBtn?.addEventListener("click", () => {
    if (!elements.fileInput) return;
    elements.fileInput.value = "";
    elements.fileInput.click();
  });
  elements.fileInput?.addEventListener("change", async () => {
    const file = elements.fileInput?.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      applyProfileToUi(parsed, file.name);
    } catch (err) {
      setHeaderStatus("Invalid JSON", "fail", err?.message || "Failed to parse profile JSON");
    } finally {
      if (elements.fileInput) elements.fileInput.value = "";
    }
  });
  elements.clearMarksBtn?.addEventListener("click", clearAllMarks);

  window.ubloxProfileClearCardMarks = clearCardMarks;
  window.ubloxProfileClearAllMarks = clearAllMarks;
})();
