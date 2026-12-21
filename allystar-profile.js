(function () {
  "use strict";

  const PROFILE_FORMAT = "gpsdo-monitor-allystar-profile";
  const PROFILE_VERSION = 1;

  const elements = {
    exportBtn: document.getElementById("allystarExportJsonBtn"),
    importBtn: document.getElementById("allystarImportJsonBtn"),
    fileInput: document.getElementById("allystarImportJsonFile"),
    banner: document.getElementById("allystarProfileBanner"),
    bannerText: document.getElementById("allystarProfileBannerText"),
    clearMarksBtn: document.getElementById("allystarClearProfileMarksBtn"),
    versionValue: document.getElementById("allystarVersionValue"),
    msgGrid: document.getElementById("allystarMsgGrid"),
    nmeaMsgGrid: document.getElementById("allystarNmeaMsgGrid")
  };

  const CARD_LABELS = {
    navsat: "GNSS Bands",
    prt: "Port (CFG-PRT)",
    prtAdv: "UART Framing",
    msg: "Messages (CFG-MSG)",
    rate: "Fix Rate",
    filters: "Filters (ELEV/DOP/SPD)",
    env: "Height/SBAS/NMEA",
    pps: "1PPS (CFG-PPS)",
    timing: "Timing Mode",
    info: "CFG-INF"
  };

  const markedByCard = new Map();
  let lastLoadedFileName = "";

  function byId(id) {
    return document.getElementById(id);
  }

  function getWrapper(controlId) {
    const el = byId(controlId);
    if (!el) return null;
    return el.closest(".field, .chart-toggle, .msg-item") || el;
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
    window.allystarSetHeaderStatus?.(label, tone, detail);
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

  function readNavsatMask() {
    let cbMask = 0;
    let knownMask = 0;
    document.querySelectorAll("[data-asbin-band]").forEach((cb) => {
      const bit = Number(cb.dataset.asbinBand);
      if (!Number.isFinite(bit)) return;
      knownMask = (knownMask | bit) >>> 0;
      if (cb.checked) {
        cbMask = (cbMask | bit) >>> 0;
      }
    });
    const hexRaw = String(byId("allystarNavsatMaskHex")?.value || "").trim();
    const parsedHex = /^(?:0x)?[0-9a-fA-F]+$/i.test(hexRaw) ? parseInt(hexRaw, 16) : 0;
    const extraBits = Number.isFinite(parsedHex) ? ((parsedHex >>> 0) & (~knownMask >>> 0)) >>> 0 : 0;
    return (cbMask | extraBits) >>> 0;
  }

  function readMsgMapFromGrid(grid, map) {
    if (!grid) return;
    const rateInputsByKey = new Map();
    grid.querySelectorAll("input[data-asbin-rate-key]").forEach((input) => {
      if (input.dataset.asbinRateKey) {
        rateInputsByKey.set(input.dataset.asbinRateKey, input);
      }
    });
    grid.querySelectorAll("input[data-asbin-msg-key]").forEach((cb) => {
      const key = cb.dataset.asbinMsgKey;
      if (!key) return;
      const rateInput = rateInputsByKey.get(key);
      const div = rateInput ? Math.max(1, Math.min(255, Math.round(Number(rateInput.value)) || 1)) : 1;
      map[key] = cb.checked ? div : 0;
    });
  }

  function buildProfileFromUi() {
    const moduleText = elements.versionValue?.textContent?.trim();
    const msg = {};
    readMsgMapFromGrid(elements.msgGrid, msg);
    readMsgMapFromGrid(elements.nmeaMsgGrid, msg);
    const navsatMask = readNavsatMask();

    return {
      format: PROFILE_FORMAT,
      version: PROFILE_VERSION,
      exportedAt: new Date().toISOString(),
      moduleVersion: moduleText && moduleText !== "--" ? moduleText : undefined,
      ppsVariant: String(byId("allystarGenSelect")?.value || "auto"),
      navsat: {
        enableMask: navsatMask,
        enableMaskHex: `0x${navsatMask.toString(16).toUpperCase().padStart(8, "0")}`
      },
      prt: {
        portId: readInt("allystarPrtPortId", 0),
        baudRate: readInt("allystarPrtBaudSelect", 115200),
        variant: String(byId("allystarPrtVariantSelect")?.value || "auto"),
        inAsbin: readCheckbox("allystarPrtInAsbin", true),
        inNmea: readCheckbox("allystarPrtInNmea", true),
        inRtcm: readCheckbox("allystarPrtInRtcm", true),
        outAsbin: readCheckbox("allystarPrtOutAsbin", true),
        outNmea: readCheckbox("allystarPrtOutNmea", true),
        outRtcm: readCheckbox("allystarPrtOutRtcm", false),
        dataBits: readInt("allystarPrtAdvDataBits", 8),
        parity: String(byId("allystarPrtAdvParity")?.value || "N"),
        stopBits: String(byId("allystarPrtAdvStopBits")?.value || "1")
      },
      msg,
      rate: {
        measRateMs: readInt("allystarRateSelect", 1000),
        navRate: readInt("allystarNavRate", 1),
        timeRef: readInt("allystarTimeRef", 0)
      },
      filters: {
        elevTrkDeg: readFloat("allystarElevTrk", 5),
        elevNavDeg: readFloat("allystarElevNav", 5),
        pDopMax: readFloat("allystarPdopMax", 25),
        tDopMax: readFloat("allystarTdopMax", 25),
        spdHoldMs: readFloat("allystarSpdHoldMs", 0)
      },
      height: {
        mode: readInt("allystarHeightMode", 0),
        fixedHeight: readFloat("allystarHeightFixed", 0),
        minHeight: readFloat("allystarHeightMin", -1000),
        maxHeight: readFloat("allystarHeightMax", 50000)
      },
      sbas: {
        mode: readInt("allystarSbasMode", 1),
        maxSbas: readInt("allystarSbasMax", 3)
      },
      nmea: {
        version: readInt("allystarNmeaVerSelect", 3),
        maxSv: readInt("allystarNmeaMaxSv", 0)
      },
      pps: {
        periodUs: readInt("allystarPpsPeriodUs", 1000000),
        widthUs: readInt("allystarPpsWidthUs", 100000),
        dutyPct: readFloat("allystarPpsDutyPct", 10),
        offsetNs: readInt("allystarPpsOffsetNs", 0),
        polarity: readInt("allystarPpsPolarity", 1),
        sync: readInt("allystarPpsSync", 0),
        gpio: readInt("allystarPpsGpio", 0)
      },
      survey: {
        minDurS: readInt("allystarSurveyMinDur", 60),
        accLimitMm: readInt("allystarSurveyAccMm", 5000)
      },
      fixedEcef: {
        xM: readFloat("allystarFixedX", 0),
        yM: readFloat("allystarFixedY", 0),
        zM: readFloat("allystarFixedZ", 0)
      },
      fixedLla: {
        latDeg: readFloat("allystarFixedLat", 0),
        lonDeg: readFloat("allystarFixedLon", 0),
        altM: readFloat("allystarFixedAlt", 0),
        format: String(byId("allystarFixedLlaFormat")?.value || "int32")
      },
      inf: {
        protocolId: readInt("allystarInfProto", 0),
        error: readCheckbox("allystarInfErr", true),
        warning: readCheckbox("allystarInfWarn", true),
        notice: readCheckbox("allystarInfNotice", true),
        test: readCheckbox("allystarInfTest", false),
        debug: readCheckbox("allystarInfDebug", false)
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
    el.value = String(isInt ? clamped : Number(clamped.toFixed(7)));
    const changed = !hadPrev || !Number.isFinite(prev) || (isInt ? prev !== clamped : Math.abs(prev - clamped) > 1e-7);
    if (changed) {
      markTarget(cardKey, getWrapper(id));
      return true;
    }
    return false;
  }

  function setMsgRowUi(key, rateVal) {
    for (const grid of [elements.msgGrid, elements.nmeaMsgGrid]) {
      if (!grid) continue;
      const cb = Array.from(grid.querySelectorAll("input[data-asbin-msg-key]"))
        .find((el) => el.dataset.asbinMsgKey === key);
      if (!cb) continue;
      const rateInput = Array.from(grid.querySelectorAll("input[data-asbin-rate-key]"))
        .find((el) => el.dataset.asbinRateKey === key);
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
    return [
      "navsat",
      "prt",
      "msg",
      "rate",
      "filters",
      "height",
      "sbas",
      "nmea",
      "pps",
      "survey",
      "fixedEcef",
      "fixedLla",
      "inf"
    ].some((k) => obj[k] && typeof obj[k] === "object");
  }

  function applyProfileToUi(profile, fileName) {
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
      throw new Error("JSON root must be an object");
    }
    if (profile.format && profile.format !== PROFILE_FORMAT) {
      throw new Error(`Unsupported profile format: ${profile.format}`);
    }
    if (!hasKnownSection(profile)) {
      throw new Error("No recognized Allystar ASBIN sections found in JSON");
    }

    clearAllMarks();
    lastLoadedFileName = fileName || "";
    let prtBaudChanged = false;

    if (typeof profile.ppsVariant === "string") {
      applySelectString("pps", "allystarGenSelect", profile.ppsVariant, ["auto", "v1", "v2"]);
    }

    if (profile.navsat && typeof profile.navsat === "object") {
      let mask = profile.navsat.enableMask;
      if (mask === undefined && typeof profile.navsat.enableMaskHex === "string") {
        const hexStr = profile.navsat.enableMaskHex.trim();
        mask = /^(?:0x)?[0-9a-fA-F]+$/i.test(hexStr) ? parseInt(hexStr, 16) : NaN;
      }
      if (mask !== null && mask !== undefined && mask !== "" && typeof mask !== "boolean" && Number.isFinite(Number(mask))) {
        const nextMask = Number(mask) >>> 0;
        const prevMask = readNavsatMask();
        const hexInput = byId("allystarNavsatMaskHex");
        if (hexInput) {
          hexInput.value = `0x${nextMask.toString(16).toUpperCase().padStart(8, "0")}`;
        }
        document.querySelectorAll("[data-asbin-band]").forEach((cb) => {
          const bit = Number(cb.dataset.asbinBand);
          if (!Number.isFinite(bit)) return;
          const prev = Boolean(cb.checked);
          const next = (nextMask & bit) !== 0;
          cb.checked = next;
          if (prev !== next) {
            markTarget("navsat", cb.closest(".chart-toggle") || cb);
          }
        });
        if (prevMask !== nextMask) {
          markTarget("navsat", getWrapper("allystarNavsatMaskHex"));
        }
      }
    }

    if (profile.prt && typeof profile.prt === "object") {
      applySelectInt("prt", "allystarPrtPortId", profile.prt.portId, 0, 4, "Port");
      prtBaudChanged = applySelectInt("prt", "allystarPrtBaudSelect", profile.prt.baudRate, 300, 4000000, "bps");
      applySelectString("prt", "allystarPrtVariantSelect", profile.prt.variant, ["auto", "standard", "extended20"]);
      applyCheckbox("prt", "allystarPrtInAsbin", profile.prt.inAsbin);
      applyCheckbox("prt", "allystarPrtInNmea", profile.prt.inNmea);
      applyCheckbox("prt", "allystarPrtInRtcm", profile.prt.inRtcm);
      applyCheckbox("prt", "allystarPrtOutAsbin", profile.prt.outAsbin);
      applyCheckbox("prt", "allystarPrtOutNmea", profile.prt.outNmea);
      applyCheckbox("prt", "allystarPrtOutRtcm", profile.prt.outRtcm);
      applySelectInt("prtAdv", "allystarPrtAdvDataBits", profile.prt.dataBits, 5, 8);
      applySelectString("prtAdv", "allystarPrtAdvParity", profile.prt.parity, ["N", "E", "O"]);
      if (profile.prt.stopBits !== undefined && profile.prt.stopBits !== null) {
        applySelectString("prtAdv", "allystarPrtAdvStopBits", String(profile.prt.stopBits), ["1", "1.5", "2"]);
      }
    }

    if (profile.msg && typeof profile.msg === "object") {
      for (const [k, v] of Object.entries(profile.msg)) {
        if (
          v === null ||
          v === undefined ||
          v === "" ||
          typeof v === "boolean" ||
          (typeof v === "string" && v.trim() === "") ||
          !Number.isFinite(Number(v))
        ) {
          continue;
        }
        setMsgRowUi(k, Number(v));
      }
    }

    if (profile.rate && typeof profile.rate === "object") {
      applySelectInt("rate", "allystarRateSelect", profile.rate.measRateMs, 20, 65535, "ms");
      applyNum("rate", "allystarNavRate", profile.rate.navRate, 1, 127, true);
      applySelectInt("rate", "allystarTimeRef", profile.rate.timeRef, 0, 5, "Ref");
    }

    if (profile.filters && typeof profile.filters === "object") {
      applyNum("filters", "allystarElevTrk", profile.filters.elevTrkDeg, -15, 89, false);
      applyNum("filters", "allystarElevNav", profile.filters.elevNavDeg, -15, 89, false);
      applyNum("filters", "allystarPdopMax", profile.filters.pDopMax, 0, 655, false);
      applyNum("filters", "allystarTdopMax", profile.filters.tDopMax, 0, 655, false);
      applyNum("filters", "allystarSpdHoldMs", profile.filters.spdHoldMs, 0, 655.35, false);
    }

    if (profile.height && typeof profile.height === "object") {
      applySelectInt("env", "allystarHeightMode", profile.height.mode, 0, 2, "Mode");
      applyNum("env", "allystarHeightFixed", profile.height.fixedHeight, -10000, 100000, false);
      applyNum("env", "allystarHeightMin", profile.height.minHeight, -10000, 100000, false);
      applyNum("env", "allystarHeightMax", profile.height.maxHeight, -10000, 200000, false);
    }

    if (profile.sbas && typeof profile.sbas === "object") {
      applySelectInt("env", "allystarSbasMode", profile.sbas.mode, 0, 1);
      applyNum("env", "allystarSbasMax", profile.sbas.maxSbas, 0, 3, true);
    }

    if (profile.nmea && typeof profile.nmea === "object") {
      const verRaw = profile.nmea.version;
      const verValid =
        verRaw !== null &&
        verRaw !== undefined &&
        verRaw !== "" &&
        typeof verRaw !== "boolean" &&
        !(typeof verRaw === "string" && verRaw.trim() === "");
      const verNorm = window.AllystarProtocol?.cfgNmeaByteToNmeaver && verValid
        ? window.AllystarProtocol.cfgNmeaByteToNmeaver(verRaw)
        : verRaw;
      applySelectInt("env", "allystarNmeaVerSelect", verNorm, 0, 255, "Ver");
      applyNum("env", "allystarNmeaMaxSv", profile.nmea.maxSv, 0, 99, true);
    }

    if (profile.pps && typeof profile.pps === "object") {
      applyNum("pps", "allystarPpsPeriodUs", profile.pps.periodUs, 1000, 10000000, true);
      const periodUs = Math.max(1000, Math.min(10000000, Math.round(readFloat("allystarPpsPeriodUs", 1000000))));
      applyNum("pps", "allystarPpsWidthUs", profile.pps.widthUs, 0, periodUs - 1, true);
      applyNum("pps", "allystarPpsDutyPct", profile.pps.dutyPct, 0, 99.9999, false);
      if (profile.pps.widthUs === undefined && profile.pps.dutyPct !== undefined) {
        const duty = Math.max(0, Math.min(99.9999, readFloat("allystarPpsDutyPct", 10)));
        const derivedWidth = Math.max(0, Math.min(periodUs - 1, Math.round((periodUs * duty) / 100)));
        applyNum("pps", "allystarPpsWidthUs", derivedWidth, 0, periodUs - 1, true);
      } else if (profile.pps.dutyPct === undefined && (profile.pps.widthUs !== undefined || profile.pps.periodUs !== undefined)) {
        const width = Math.max(0, Math.min(periodUs - 1, Math.round(readFloat("allystarPpsWidthUs", 100000))));
        const derivedDuty = Number(((width / periodUs) * 100).toFixed(4));
        applyNum("pps", "allystarPpsDutyPct", derivedDuty, 0, 99.9999, false);
      }
      applyNum("pps", "allystarPpsOffsetNs", profile.pps.offsetNs, -1000000000, 1000000000, true);
      applySelectInt("pps", "allystarPpsPolarity", profile.pps.polarity, 0, 1);
      applySelectInt("pps", "allystarPpsSync", profile.pps.sync, 0, 1);
      applyNum("pps", "allystarPpsGpio", profile.pps.gpio, 0, 255, true);
    }

    if (profile.survey && typeof profile.survey === "object") {
      applyNum("timing", "allystarSurveyMinDur", profile.survey.minDurS, 0, 86400, true);
      applyNum("timing", "allystarSurveyAccMm", profile.survey.accLimitMm, 0, 1e9, true);
    }

    if (profile.fixedEcef && typeof profile.fixedEcef === "object") {
      applyNum("timing", "allystarFixedX", profile.fixedEcef.xM, -2e7, 2e7, false);
      applyNum("timing", "allystarFixedY", profile.fixedEcef.yM, -2e7, 2e7, false);
      applyNum("timing", "allystarFixedZ", profile.fixedEcef.zM, -2e7, 2e7, false);
    }

    if (profile.fixedLla && typeof profile.fixedLla === "object") {
      applyNum("timing", "allystarFixedLat", profile.fixedLla.latDeg, -90, 90, false);
      applyNum("timing", "allystarFixedLon", profile.fixedLla.lonDeg, -180, 180, false);
      applyNum("timing", "allystarFixedAlt", profile.fixedLla.altM, -10000, 100000, false);
      applySelectString("timing", "allystarFixedLlaFormat", profile.fixedLla.format, ["int32", "float64"]);
    }

    if (profile.inf && typeof profile.inf === "object") {
      applySelectInt("info", "allystarInfProto", profile.inf.protocolId, 0, 1);
      applyCheckbox("info", "allystarInfErr", profile.inf.error);
      applyCheckbox("info", "allystarInfWarn", profile.inf.warning);
      applyCheckbox("info", "allystarInfNotice", profile.inf.notice);
      applyCheckbox("info", "allystarInfTest", profile.inf.test);
      applyCheckbox("info", "allystarInfDebug", profile.inf.debug);
    }

    window.allystarRefreshAfterProfileImport?.({ prtBaudChanged });
    updateBanner();

    let totalChanged = 0;
    for (const set of markedByCard.values()) totalChanged += set.size;
    if (totalChanged > 0) {
      setHeaderStatus(
        "Profile loaded",
        "pass",
        `${fileName ? `${fileName}: ` : ""}${totalChanged} UI field(s) changed — apply highlighted cards to write to module`
      );
    } else {
      setHeaderStatus(
        "Profile matches UI",
        "neutral",
        `${fileName ? `${fileName}: ` : ""}no field values differed from current UI`
      );
    }
  }

  function exportJsonProfile() {
    const profile = buildProfileFromUi();
    const dateTag = new Date().toISOString().slice(0, 10);
    const filename = `allystar-profile-${dateTag}.json`;
    const blob = new Blob([`${JSON.stringify(profile, null, 2)}\n`], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setHeaderStatus("JSON exported", "pass", `Saved UI settings to ${filename}`);
  }

  elements.exportBtn?.addEventListener("click", exportJsonProfile);
  if (elements.importBtn && elements.fileInput) {
    elements.importBtn.addEventListener("click", () => {
      elements.fileInput.value = "";
      elements.fileInput.click();
    });
    elements.fileInput.addEventListener("change", async () => {
      const file = elements.fileInput.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        applyProfileToUi(parsed, file.name);
      } catch (error) {
        setHeaderStatus("Import failed", "fail", error?.message || "Invalid JSON profile");
      } finally {
        elements.fileInput.value = "";
      }
    });
  }
  elements.clearMarksBtn?.addEventListener("click", clearAllMarks);

  window.allystarProfileHasCardMarks = (cardKey) => (markedByCard.get(cardKey)?.size || 0) > 0;
  window.allystarProfileClearCardMarks = clearCardMarks;
  window.allystarProfileClearAllMarks = clearAllMarks;
  window.allystarProfileExportObject = buildProfileFromUi;
  window.allystarProfileImportObject = applyProfileToUi;
})();
