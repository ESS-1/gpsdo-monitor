(function () {
  "use strict";

  const PROFILE_FORMAT = "gpsdo-monitor-casic-profile";
  const PROFILE_VERSION = 1;

  const elements = {
    exportBtn: document.getElementById("atgmExportJsonBtn"),
    importBtn: document.getElementById("atgmImportJsonBtn"),
    fileInput: document.getElementById("atgmImportJsonFile"),
    banner: document.getElementById("atgmProfileBanner"),
    bannerText: document.getElementById("atgmProfileBannerText"),
    clearMarksBtn: document.getElementById("atgmClearProfileMarksBtn"),
    versionValue: document.getElementById("atgmVersionValue"),
    msgGrid: document.getElementById("atgmMsgGrid")
  };

  const CARD_LABELS = {
    systems: "Constellations",
    prt: "Port (CFG-PRT)",
    prtAdv: "UART Framing",
    msg: "Binary Messages",
    rate: "Fix Rate",
    nmea: "NMEA Filter",
    navx: "Navigation (CFG-NAVX)",
    tp: "1PPS (CFG-TP)",
    tmode: "Timing Mode (CFG-TMODE)"
  };

  // Tracked per-card UI containers that get .profile-changed highlights.
  const markedByCard = new Map();
  let lastLoadedFileName = "";

  function byId(id) {
    return document.getElementById(id);
  }

  function getFieldWrapper(controlId) {
    const el = byId(controlId);
    if (!el) return null;
    return el.closest(".field, .constellation-row, .chart-toggle, .nmea-toggle-item, .msg-item") || el;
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
    if (typeof window.atgmSetHeaderStatus === "function") {
      window.atgmSetHeaderStatus(label, tone, detail);
    }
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
    let totalFields = 0;
    const activeCardLabels = [];
    for (const [cardKey, set] of markedByCard.entries()) {
      if (set.size > 0) {
        totalFields += set.size;
        activeCardLabels.push(CARD_LABELS[cardKey] || cardKey);
      }
    }
    if (totalFields === 0) {
      elements.banner.hidden = true;
      elements.bannerText.textContent = "";
      return;
    }
    const sourcePrefix = lastLoadedFileName ? `Profile "${lastLoadedFileName}": ` : "Profile loaded: ";
    const fieldWord = totalFields === 1 ? "field" : "fields";
    elements.bannerText.textContent =
      `${sourcePrefix}${totalFields} changed ${fieldWord} pending Apply (${activeCardLabels.join(", ")})`;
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

  function readIntValue(id, fallback) {
    const el = byId(id);
    if (!el) return fallback;
    const num = Math.round(Number(el.value));
    return Number.isFinite(num) ? num : fallback;
  }

  function readFloatValue(id, fallback) {
    const el = byId(id);
    if (!el) return fallback;
    const num = Number(el.value);
    return Number.isFinite(num) ? num : fallback;
  }

  function readCheckbox(id, fallback) {
    const el = byId(id);
    return el ? Boolean(el.checked) : Boolean(fallback);
  }

  function readNmeaMap() {
    const nmea = {};
    document.querySelectorAll("[data-nmea-msg]").forEach((cb) => {
      if (cb.dataset.nmeaMsg) {
        nmea[cb.dataset.nmeaMsg] = Boolean(cb.checked);
      }
    });
    return nmea;
  }

  function findRateInput(grid, key) {
    if (!grid) return null;
    for (const input of grid.querySelectorAll("input[data-casic-rate-key]")) {
      if (input.dataset.casicRateKey === key) return input;
    }
    return null;
  }

  function readMsgMap() {
    const msg = {};
    const grid = elements.msgGrid;
    if (!grid) return msg;
    grid.querySelectorAll("input[data-casic-msg-key]").forEach((cb) => {
      const key = cb.dataset.casicMsgKey;
      if (!key) return;
      const rateInput = findRateInput(grid, key);
      const divider = rateInput ? Math.max(1, Math.min(255, Math.round(Number(rateInput.value)) || 1)) : 1;
      msg[key] = cb.checked ? divider : 0;
    });
    return msg;
  }

  function buildProfileFromUi() {
    const moduleText = elements.versionValue?.textContent?.trim();
    return {
      format: PROFILE_FORMAT,
      version: PROFILE_VERSION,
      exportedAt: new Date().toISOString(),
      moduleVersion: moduleText && moduleText !== "--" ? moduleText : undefined,
      constellations: {
        gps: readCheckbox("atgmSysGps", true),
        bds: readCheckbox("atgmSysBds", true),
        glonass: readCheckbox("atgmSysGlonass", false)
      },
      prt: {
        binOut: readCheckbox("atgmBinOut", false),
        binIn: readCheckbox("atgmBinIn", true),
        textOut: readCheckbox("atgmTextOut", true),
        textIn: readCheckbox("atgmTextIn", true),
        baudRate: readIntValue("atgmPortBaudSelect", 9600),
        portId: readIntValue("atgmPrtAdvPortId", 0),
        dataBits: readIntValue("atgmPrtAdvDataBits", 8),
        parity: String(byId("atgmPrtAdvParity")?.value || "N"),
        stopBits: String(byId("atgmPrtAdvStopBits")?.value || "1")
      },
      rate: {
        intervalMs: readIntValue("atgmRateSelect", 1000)
      },
      nmea: readNmeaMap(),
      msg: readMsgMap(),
      navx: {
        dynModel: readIntValue("atgmDynModel", 1),
        fixMode: readIntValue("atgmFixMode", 3),
        minSvs: readIntValue("atgmMinSvs", 4),
        maxSvs: readIntValue("atgmMaxSvs", 32),
        minCno: readIntValue("atgmMinCno", 10),
        minElev: readIntValue("atgmMinElev", 5),
        iniFix3d: readIntValue("atgmIniFix3d", 0),
        drLimit: readIntValue("atgmDrLimit", 0),
        staticHold: readFloatValue("atgmStaticHold", 0)
      },
      tp: {
        intervalUs: readIntValue("atgmTpInterval", 1000000),
        widthUs: readIntValue("atgmTpWidth", 100000),
        enable: readIntValue("atgmTpEnable", 1),
        polar: readIntValue("atgmTpPolar", 0),
        timeRef: readIntValue("atgmTpTimeRef", 0),
        timeSource: readIntValue("atgmTpTimeSource", 0),
        userDelayNs: readIntValue("atgmTpUserDelayNs", 0)
      },
      tmode: {
        mode: readIntValue("atgmTmodeMode", 0),
        svinMinDur: readIntValue("atgmTmodeSvinDur", 60),
        svinVarLimit: readFloatValue("atgmTmodeSvinVar", 25),
        fixedPosVar: readFloatValue("atgmTmodeFixedVar", 1),
        fixedPosX: readFloatValue("atgmTmodeFixedX", 0),
        fixedPosY: readFloatValue("atgmTmodeFixedY", 0),
        fixedPosZ: readFloatValue("atgmTmodeFixedZ", 0)
      }
    };
  }

  function applyCheckboxField(cardKey, controlId, nextValue) {
    if (typeof nextValue !== "boolean") return false;
    const el = byId(controlId);
    if (!el) return false;
    const prev = Boolean(el.checked);
    el.checked = nextValue;
    if (prev !== nextValue) {
      markTarget(cardKey, getFieldWrapper(controlId));
      return true;
    }
    return false;
  }

  function applySelectIntField(cardKey, controlId, rawValue, min, max, suffixLabel) {
    if (rawValue === null || rawValue === undefined || rawValue === "" || typeof rawValue === "boolean") {
      return false;
    }
    if (typeof rawValue === "string" && rawValue.trim() === "") {
      return false;
    }
    const n = Math.round(Number(rawValue));
    if (!Number.isFinite(n)) {
      return false;
    }
    const clamped = Math.max(min, Math.min(max, n));
    const el = byId(controlId);
    if (!el) return false;
    const hadPrev = el.value !== "";
    const prev = hadPrev ? Number(el.value) : NaN;
    setSelectValue(el, clamped, suffixLabel);
    if (!hadPrev || prev !== clamped) {
      markTarget(cardKey, getFieldWrapper(controlId));
      return true;
    }
    return false;
  }

  function applySelectStringField(cardKey, controlId, rawValue, allowedValues) {
    if (typeof rawValue !== "string") return false;
    const normalized = rawValue.trim();
    if (allowedValues && !allowedValues.includes(normalized)) return false;
    const el = byId(controlId);
    if (!el) return false;
    const prev = String(el.value);
    setSelectValue(el, normalized);
    if (prev !== normalized) {
      markTarget(cardKey, getFieldWrapper(controlId));
      return true;
    }
    return false;
  }

  function applyNumericField(cardKey, controlId, rawValue, min, max, isInt) {
    if (rawValue === null || rawValue === undefined || rawValue === "" || typeof rawValue === "boolean") {
      return false;
    }
    if (typeof rawValue === "string" && rawValue.trim() === "") {
      return false;
    }
    const parsed = isInt ? Math.round(Number(rawValue)) : Number(rawValue);
    if (!Number.isFinite(parsed)) {
      return false;
    }
    const clamped = Math.max(min, Math.min(max, parsed));
    const el = byId(controlId);
    if (!el) return false;
    const hadPrev = el.value !== "";
    const prevNum = hadPrev ? Number(el.value) : NaN;
    const nextStr = String(isInt ? clamped : Number(clamped.toFixed(6)));
    el.value = nextStr;
    const changed =
      !hadPrev ||
      !Number.isFinite(prevNum) ||
      (isInt ? prevNum !== clamped : Math.abs(prevNum - clamped) > 1e-6);
    if (changed) {
      markTarget(cardKey, getFieldWrapper(controlId));
      return true;
    }
    return false;
  }

  function setMsgRowUi(key, rateValue) {
    const grid = elements.msgGrid;
    if (!grid) return false;
    let cb = null;
    for (const candidate of grid.querySelectorAll("input[data-casic-msg-key]")) {
      if (candidate.dataset.casicMsgKey === key) {
        cb = candidate;
        break;
      }
    }
    const rateInput = findRateInput(grid, key);
    if (!cb) return false;
    const row = cb.closest(".msg-item");
    const rate = Math.max(0, Math.min(255, Math.round(Number(rateValue)) || 0));
    const prevEnabled = Boolean(cb.checked);
    const prevDivider = rateInput ? Math.max(1, Math.min(255, Math.round(Number(rateInput.value)) || 1)) : 1;
    const prevRate = prevEnabled ? prevDivider : 0;

    const nextEnabled = rate > 0;
    cb.checked = nextEnabled;
    if (row) row.classList.toggle("active", nextEnabled);
    if (rateInput && nextEnabled) {
      rateInput.value = String(rate);
    }
    if (prevRate !== rate) {
      markTarget("msg", row || cb);
      return true;
    }
    return false;
  }

  function hasKnownSection(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
    return [
      "constellations",
      "prt",
      "rate",
      "nmea",
      "msg",
      "navx",
      "tp",
      "tmode"
    ].some((key) => obj[key] && typeof obj[key] === "object");
  }

  function applyProfileToUi(profile, fileName) {
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
      throw new Error("JSON root must be an object");
    }
    if (profile.format && profile.format !== PROFILE_FORMAT) {
      throw new Error(`Unsupported profile format: ${profile.format}`);
    }
    if (!hasKnownSection(profile)) {
      throw new Error("No recognized CASIC configuration sections found in JSON");
    }

    clearAllMarks();
    lastLoadedFileName = fileName || "";
    let prtBaudChanged = false;

    if (profile.constellations && typeof profile.constellations === "object") {
      applyCheckboxField("systems", "atgmSysGps", profile.constellations.gps);
      applyCheckboxField("systems", "atgmSysBds", profile.constellations.bds);
      applyCheckboxField("systems", "atgmSysGlonass", profile.constellations.glonass);
    }

    if (profile.prt && typeof profile.prt === "object") {
      applyCheckboxField("prt", "atgmBinOut", profile.prt.binOut);
      applyCheckboxField("prt", "atgmBinIn", profile.prt.binIn);
      applyCheckboxField("prt", "atgmTextOut", profile.prt.textOut);
      applyCheckboxField("prt", "atgmTextIn", profile.prt.textIn);
      prtBaudChanged = applySelectIntField("prt", "atgmPortBaudSelect", profile.prt.baudRate, 300, 4000000, "bps");
      applySelectIntField("prtAdv", "atgmPrtAdvPortId", profile.prt.portId, 0, 255);
      applySelectIntField("prtAdv", "atgmPrtAdvDataBits", profile.prt.dataBits, 5, 8, "bits");
      applySelectStringField("prtAdv", "atgmPrtAdvParity", profile.prt.parity, ["N", "E", "O"]);
      if (profile.prt.stopBits !== undefined && profile.prt.stopBits !== null) {
        applySelectStringField("prtAdv", "atgmPrtAdvStopBits", String(profile.prt.stopBits), ["1", "1.5", "2"]);
      }
    }

    if (profile.rate && typeof profile.rate === "object") {
      applySelectIntField("rate", "atgmRateSelect", profile.rate.intervalMs, 1, 65535, "ms");
    }

    const nmeaMap = window.CasicProtocol?.CASIC_NMEA_MSG_MAP || {};
    if (profile.nmea && typeof profile.nmea === "object") {
      document.querySelectorAll("[data-nmea-msg]").forEach((cb) => {
        const name = cb.dataset.nmeaMsg;
        if (!name || typeof profile.nmea[name] !== "boolean") return;
        const prev = Boolean(cb.checked);
        const next = profile.nmea[name];
        cb.checked = next;
        if (prev !== next) {
          markTarget("nmea", cb.closest(".nmea-toggle-item") || cb);
        }
        const casicKey = Object.entries(nmeaMap).find(([, n]) => n === name)?.[0];
        if (casicKey && !(profile.msg && Object.prototype.hasOwnProperty.call(profile.msg, casicKey))) {
          setMsgRowUi(casicKey, next ? 1 : 0);
        }
      });
    }

    if (profile.msg && typeof profile.msg === "object") {
      for (const [key, rawRate] of Object.entries(profile.msg)) {
        if (
          rawRate === null ||
          rawRate === undefined ||
          rawRate === "" ||
          typeof rawRate === "boolean" ||
          (typeof rawRate === "string" && rawRate.trim() === "") ||
          !Number.isFinite(Number(rawRate))
        ) {
          continue;
        }
        const rate = Math.max(0, Math.min(255, Math.round(Number(rawRate))));
        setMsgRowUi(key, rate);
        const nmeaName = nmeaMap[key];
        if (nmeaName && !(profile.nmea && typeof profile.nmea[nmeaName] === "boolean")) {
          const nmeaCb = Array.from(document.querySelectorAll("[data-nmea-msg]"))
            .find((el) => el.dataset.nmeaMsg === nmeaName);
          if (nmeaCb) {
            const prev = Boolean(nmeaCb.checked);
            const next = rate > 0;
            nmeaCb.checked = next;
            if (prev !== next) {
              markTarget("nmea", nmeaCb.closest(".nmea-toggle-item") || nmeaCb);
            }
          }
        }
      }
    }

    if (profile.navx && typeof profile.navx === "object") {
      applySelectIntField("navx", "atgmDynModel", profile.navx.dynModel, 0, 255, "Custom");
      applySelectIntField("navx", "atgmFixMode", profile.navx.fixMode, 0, 255, "Mode");
      applyNumericField("navx", "atgmMinSvs", profile.navx.minSvs, 0, 255, true);
      applyNumericField("navx", "atgmMaxSvs", profile.navx.maxSvs, 0, 255, true);
      applyNumericField("navx", "atgmMinCno", profile.navx.minCno, 0, 255, true);
      applyNumericField("navx", "atgmMinElev", profile.navx.minElev, -128, 127, true);
      applySelectIntField("navx", "atgmIniFix3d", profile.navx.iniFix3d, 0, 255, "Mode");
      applyNumericField("navx", "atgmDrLimit", profile.navx.drLimit, 0, 255, true);
      applyNumericField("navx", "atgmStaticHold", profile.navx.staticHold, 0, 1e6, false);
    }

    if (profile.tp && typeof profile.tp === "object") {
      applyNumericField("tp", "atgmTpInterval", profile.tp.intervalUs, 0, 4294967295, true);
      applyNumericField("tp", "atgmTpWidth", profile.tp.widthUs, 0, 4294967295, true);
      applySelectIntField("tp", "atgmTpEnable", profile.tp.enable, 0, 255, "Mode");
      applySelectIntField("tp", "atgmTpPolar", profile.tp.polar, 0, 255, "Mode");
      applySelectIntField("tp", "atgmTpTimeRef", profile.tp.timeRef, 0, 255, "Ref");
      applySelectIntField("tp", "atgmTpTimeSource", profile.tp.timeSource, 0, 255, "Src");
      applyNumericField("tp", "atgmTpUserDelayNs", profile.tp.userDelayNs, -1000000000, 1000000000, true);
    }

    if (profile.tmode && typeof profile.tmode === "object") {
      applySelectIntField("tmode", "atgmTmodeMode", profile.tmode.mode, 0, 255, "Mode");
      applyNumericField("tmode", "atgmTmodeSvinDur", profile.tmode.svinMinDur, 0, 4294967295, true);
      applyNumericField("tmode", "atgmTmodeSvinVar", profile.tmode.svinVarLimit, 0, 1e12, false);
      applyNumericField("tmode", "atgmTmodeFixedVar", profile.tmode.fixedPosVar, 0, 1e12, false);
      applyNumericField("tmode", "atgmTmodeFixedX", profile.tmode.fixedPosX, -1e12, 1e12, false);
      applyNumericField("tmode", "atgmTmodeFixedY", profile.tmode.fixedPosY, -1e12, 1e12, false);
      applyNumericField("tmode", "atgmTmodeFixedZ", profile.tmode.fixedPosZ, -1e12, 1e12, false);
    }

    window.atgmRefreshAfterProfileImport?.({ prtBaudChanged });
    updateBanner();

    let totalChanged = 0;
    for (const set of markedByCard.values()) {
      totalChanged += set.size;
    }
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
    const filename = `casic-profile-${dateTag}.json`;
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

  if (elements.exportBtn) {
    elements.exportBtn.addEventListener("click", exportJsonProfile);
  }

  if (elements.importBtn && elements.fileInput) {
    elements.importBtn.addEventListener("click", () => {
      elements.fileInput.value = "";
      elements.fileInput.click();
    });

    elements.fileInput.addEventListener("change", async () => {
      const file = elements.fileInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        applyProfileToUi(parsed, file.name);
      } catch (error) {
        setHeaderStatus("Import failed", "fail", error?.message || "Invalid JSON profile");
      } finally {
        elements.fileInput.value = "";
      }
    });
  }

  if (elements.clearMarksBtn) {
    elements.clearMarksBtn.addEventListener("click", () => {
      clearAllMarks();
    });
  }

  window.casicProfileHasCardMarks = (cardKey) => (markedByCard.get(cardKey)?.size || 0) > 0;
  window.casicProfileClearCardMarks = clearCardMarks;
  window.casicProfileClearAllMarks = clearAllMarks;
  window.casicProfileExportObject = buildProfileFromUi;
  window.casicProfileImportObject = applyProfileToUi;
})();
