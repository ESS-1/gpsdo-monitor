(function () {
  "use strict";

  const STORAGE_KEY = "gpsdoRecordLogSettings";
  const FLUSH_INTERVAL_MS = 500;
  const FLUSH_HIGH_WATER_BYTES = 64 * 1024;

  const elements = {
    formatSelect: document.getElementById("logRecordFormat"),
    startBtn: document.getElementById("logRecordStartBtn"),
    stopBtn: document.getElementById("logRecordStopBtn"),
    filtersRow: document.getElementById("logRecordFiltersRow"),
    filterNmea: document.getElementById("logRecFilterNmea"),
    filterPgdos: document.getElementById("logRecFilterPgdos"),
    filterBinary: document.getElementById("logRecFilterBinary"),
    filterTx: document.getElementById("logRecFilterTx"),
    filterHex: document.getElementById("logRecFilterHex"),
    statusBadge: document.getElementById("logRecordStatusBadge"),
    statsText: document.getElementById("logRecordStats"),
    feedback: document.getElementById("logRecordFeedback")
  };

  const state = {
    recording: false,
    starting: false,
    stopping: false,
    writeFailed: false,
    format: "parsed",
    recordedFormat: "parsed",
    fileName: "",
    fileHandle: null,
    writable: null,
    pendingTextChunks: [],
    pendingTextChars: 0,
    pendingRawChunks: [],
    pendingRawBytes: 0,
    flushTimer: null,
    flushPromise: Promise.resolve(),
    bytesWritten: 0,
    itemsWritten: 0,
    startedAt: 0
  };

  const textEncoder = new TextEncoder();

  const filterCheckboxes = [
    ["filterNmea", elements.filterNmea],
    ["filterPgdos", elements.filterPgdos],
    ["filterBinary", elements.filterBinary],
    ["filterTx", elements.filterTx],
    ["filterHex", elements.filterHex]
  ];

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function pad3(n) {
    return String(n).padStart(3, "0");
  }

  function formatTimestamp(ms) {
    const d = new Date(ms || Date.now());
    return (
      `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ` +
      `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}.${pad3(d.getMilliseconds())}`
    );
  }

  function formatFileStamp() {
    const d = new Date();
    return (
      `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}_` +
      `${pad2(d.getHours())}-${pad2(d.getMinutes())}-${pad2(d.getSeconds())}`
    );
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }

  function saveSettings() {
    try {
      const payload = {
        format: elements.formatSelect?.value === "raw" ? "raw" : "parsed"
      };
      for (const [key, el] of filterCheckboxes) {
        if (el) {
          payload[key] = Boolean(el.checked);
        }
      }
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_err) {
      // Ignore storage quota/private mode errors.
    }
  }

  function restoreSettings() {
    try {
      const raw = window.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      if (elements.formatSelect && (parsed.format === "parsed" || parsed.format === "raw")) {
        elements.formatSelect.value = parsed.format;
        state.format = parsed.format;
      }
      for (const [key, el] of filterCheckboxes) {
        if (el && typeof parsed[key] === "boolean") {
          el.checked = parsed[key];
        }
      }
    } catch (_err) {
      // Ignore malformed storage or private mode errors.
    }
  }

  function setFeedback(label, tone, detail) {
    if (!elements.feedback) return;
    if (!label && !detail) {
      elements.feedback.hidden = true;
      return;
    }
    const badge = elements.feedback.querySelector(".result");
    const msg = elements.feedback.querySelector(".summary-subtext");
    if (badge) {
      badge.textContent = label || "";
      badge.className = `result ${tone || "neutral"}`;
    }
    if (msg) {
      msg.textContent = detail || "";
    }
    elements.feedback.hidden = false;
  }

  function updateControls() {
    const activeFormat = elements.formatSelect?.value === "raw" ? "raw" : "parsed";
    state.format = activeFormat;
    const locked = state.recording || state.starting || state.stopping;

    if (elements.filtersRow) {
      elements.filtersRow.hidden = activeFormat !== "parsed";
    }
    if (elements.formatSelect) {
      elements.formatSelect.disabled = locked;
    }
    for (const [, el] of filterCheckboxes) {
      if (el) {
        el.disabled = locked;
      }
    }
    if (elements.startBtn) {
      elements.startBtn.disabled = locked;
    }
    if (elements.stopBtn) {
      elements.stopBtn.disabled = !state.recording || state.stopping;
    }
  }

  function updateStatusDisplay() {
    if (elements.statusBadge) {
      if (state.stopping) {
        elements.statusBadge.textContent = "Finalizing...";
        elements.statusBadge.className = "result warn";
      } else if (state.recording) {
        elements.statusBadge.textContent = "Recording";
        elements.statusBadge.className = "result pass";
      } else if (state.starting) {
        elements.statusBadge.textContent = "Opening file...";
        elements.statusBadge.className = "result neutral";
      } else {
        elements.statusBadge.textContent = "Idle";
        elements.statusBadge.className = "result neutral";
      }
    }

    if (elements.statsText) {
      if (state.recording || state.bytesWritten > 0 || state.fileName) {
        const displayFormat = state.recordedFormat || state.format;
        const unitLabel = displayFormat === "raw" ? "chunks" : "lines";
        const filePart = state.fileName ? `${state.fileName} · ` : "";
        elements.statsText.textContent =
          `${filePart}${formatBytes(state.bytesWritten)} · ${state.itemsWritten.toLocaleString()} ${unitLabel}`;
      } else {
        elements.statsText.textContent = "No active file";
      }
    }
  }

  function shouldRecordEntry(entry) {
    if (!entry) return false;
    const isTx = Boolean(entry.direction && entry.direction.startsWith("TX"));
    if (isTx) {
      return Boolean(elements.filterTx?.checked);
    }
    const isBinary =
      entry.kind === "binary" ||
      Boolean(
        entry.direction &&
          (entry.direction.includes("CASIC") ||
            entry.direction.includes("UBX") ||
            entry.direction.includes("ASBIN") ||
            entry.direction.includes("BIN"))
      );
    if (isBinary) {
      return Boolean(elements.filterBinary?.checked);
    }
    const isPgdos =
      entry.kind === "pgdos" ||
      (typeof entry.text === "string" && entry.text.startsWith("$PGDOS"));
    if (isPgdos) {
      return Boolean(elements.filterPgdos?.checked);
    }
    const isNmea =
      entry.kind === "nmea" ||
      (!isBinary && !isPgdos && typeof entry.text === "string" && entry.text.startsWith("$"));
    if (isNmea) {
      return Boolean(elements.filterNmea?.checked);
    }
    return true;
  }

  function formatEntryLine(entry) {
    const ts = formatTimestamp(entry.timeMs);
    const includeHex = Boolean(elements.filterHex?.checked);
    if (entry.hex && includeHex) {
      return `[${ts}] ${entry.direction} ${entry.text} | ${entry.hex}\n`;
    }
    return `[${ts}] ${entry.direction} ${entry.text}\n`;
  }

  function takePendingPayload() {
    if (state.format === "raw") {
      if (state.pendingRawChunks.length === 0) return null;
      const chunks = state.pendingRawChunks;
      const total = state.pendingRawBytes;
      state.pendingRawChunks = [];
      state.pendingRawBytes = 0;
      if (chunks.length === 1) {
        return { bytes: chunks[0], items: 1 };
      }
      const combined = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        combined.set(c, offset);
        offset += c.length;
      }
      return { bytes: combined, items: chunks.length };
    }

    if (state.pendingTextChunks.length === 0) return null;
    const lines = state.pendingTextChunks;
    state.pendingTextChunks = [];
    state.pendingTextChars = 0;
    const joined = lines.join("");
    return {
      bytes: textEncoder.encode(joined),
      items: lines.length
    };
  }

  function clearFlushTimer() {
    if (state.flushTimer !== null) {
      window.clearTimeout(state.flushTimer);
      state.flushTimer = null;
    }
  }

  function scheduleFlush() {
    if (state.flushTimer !== null || !state.recording) return;
    state.flushTimer = window.setTimeout(() => {
      state.flushTimer = null;
      enqueueFlush();
    }, FLUSH_INTERVAL_MS);
  }

  function enqueueFlush() {
    const writable = state.writable;
    if (!writable) return state.flushPromise;
    const payload = takePendingPayload();
    if (!payload || payload.bytes.length === 0) {
      return state.flushPromise;
    }

    state.flushPromise = state.flushPromise.then(async () => {
      if (state.writable !== writable) return;
      await writable.write(payload.bytes);
      state.bytesWritten += payload.bytes.byteLength;
      state.itemsWritten += payload.items;
      updateStatusDisplay();
    }).catch((err) => {
      handleWriteError(err);
    });

    return state.flushPromise;
  }

  async function handleWriteError(err) {
    const message = err?.message || "Failed writing to log file";
    const writable = state.writable;
    state.recording = false;
    state.stopping = false;
    state.writeFailed = true;
    state.writable = null;
    state.fileHandle = null;
    state.pendingRawChunks = [];
    state.pendingRawBytes = 0;
    state.pendingTextChunks = [];
    state.pendingTextChars = 0;
    clearFlushTimer();
    if (writable) {
      try {
        await writable.abort();
      } catch (_abortErr) {
        // Ignore abort errors after write failure.
      }
    }
    updateControls();
    updateStatusDisplay();
    setFeedback("Write failed", "fail", message);
  }

  function formatPickerError(err) {
    if (!err) return "Unable to open file picker";
    if (err.name === "SecurityError") {
      const originHint =
        window.location?.protocol === "file:"
          ? " Current origin is file://, which browsers often restrict — open via https:// or http://localhost, or adjust browser file-access settings."
          : " Browser blocked file-system access in this context.";
      return `${err.message || "SecurityError"}.${originHint}`;
    }
    return err.message || String(err);
  }

  async function startRecording() {
    if (state.recording || state.starting || state.stopping) return;

    if (typeof window.showSaveFilePicker !== "function") {
      const isFileProto = window.location?.protocol === "file:";
      setFeedback(
        "API unavailable",
        "fail",
        isFileProto
          ? "File System Access API (showSaveFilePicker) is unavailable on file:// in this browser. Open the app over https:// or http://localhost in Chrome/Edge."
          : "File System Access API (showSaveFilePicker) is not supported in this browser. Use desktop Chrome or Edge."
      );
      return;
    }

    const format = elements.formatSelect?.value === "raw" ? "raw" : "parsed";
    state.format = format;
    state.starting = true;
    updateControls();
    updateStatusDisplay();
    setFeedback("Selecting file...", "neutral", "Choose destination file in the system dialog");

    const stamp = formatFileStamp();
    const suggestedName = format === "raw" ? `gpsdo-rx-${stamp}.bin` : `gpsdo-log-${stamp}.log`;
    const types =
      format === "raw"
        ? [{ description: "Raw GNSS binary stream", accept: { "application/octet-stream": [".bin", ".raw", ".ubx"] } }]
        : [{ description: "GPSDO text log", accept: { "text/plain": [".log", ".txt"] } }];

    try {
      const handle = await window.showSaveFilePicker({
        suggestedName,
        types
      });
      const writable = await handle.createWritable();

      state.fileHandle = handle;
      state.writable = writable;
      state.fileName = handle.name || suggestedName;
      state.recordedFormat = format;
      state.writeFailed = false;
      state.pendingTextChunks = [];
      state.pendingTextChars = 0;
      state.pendingRawChunks = [];
      state.pendingRawBytes = 0;
      state.flushPromise = Promise.resolve();
      state.bytesWritten = 0;
      state.itemsWritten = 0;
      state.startedAt = Date.now();
      state.recording = true;
      state.starting = false;

      updateControls();
      updateStatusDisplay();
      const modeDesc = format === "raw" ? "raw RX bytes (no TX)" : "parsed text stream";
      setFeedback("Recording active", "pass", `Streaming ${modeDesc} directly to "${state.fileName}"`);
    } catch (err) {
      state.starting = false;
      state.fileHandle = null;
      state.writable = null;
      updateControls();
      updateStatusDisplay();
      if (err?.name === "AbortError") {
        setFeedback("Cancelled", "neutral", "File selection cancelled");
      } else {
        setFeedback("Cannot record", "fail", formatPickerError(err));
      }
    }
  }

  async function stopRecording(fromUnload) {
    if (!state.recording || state.stopping) return;
    state.recording = false;
    state.stopping = true;
    clearFlushTimer();
    updateControls();
    updateStatusDisplay();

    const writable = state.writable;
    const savedName = state.fileName;

    try {
      await enqueueFlush();
      await state.flushPromise;
      if (writable && state.writable === writable) {
        await writable.close();
      }
      state.writable = null;
      state.fileHandle = null;
      state.stopping = false;
      updateControls();
      updateStatusDisplay();
      if (!fromUnload && !state.writeFailed) {
        const unitLabel = (state.recordedFormat || state.format) === "raw" ? "chunks" : "lines";
        setFeedback(
          "Saved",
          "pass",
          `Closed "${savedName}" (${formatBytes(state.bytesWritten)}, ${state.itemsWritten.toLocaleString()} ${unitLabel})`
        );
      }
    } catch (err) {
      state.writable = null;
      state.fileHandle = null;
      state.stopping = false;
      updateControls();
      updateStatusDisplay();
      if (!fromUnload) {
        setFeedback("Close error", "fail", err?.message || "Failed closing log file");
      }
    }
  }

  function feedRawBytes(bytes) {
    if (!state.recording || state.format !== "raw" || !bytes || bytes.length === 0) {
      return;
    }
    const copy = bytes instanceof Uint8Array ? new Uint8Array(bytes) : new Uint8Array(bytes);
    if (copy.length === 0) return;
    state.pendingRawChunks.push(copy);
    state.pendingRawBytes += copy.length;
    if (state.pendingRawBytes >= FLUSH_HIGH_WATER_BYTES) {
      clearFlushTimer();
      enqueueFlush();
    } else {
      scheduleFlush();
    }
  }

  function feedEntry(entry) {
    if (!state.recording || state.format !== "parsed" || !shouldRecordEntry(entry)) {
      return;
    }
    const line = formatEntryLine(entry);
    state.pendingTextChunks.push(line);
    state.pendingTextChars += line.length;
    if (state.pendingTextChars >= FLUSH_HIGH_WATER_BYTES) {
      clearFlushTimer();
      enqueueFlush();
    } else {
      scheduleFlush();
    }
  }

  restoreSettings();
  updateControls();
  updateStatusDisplay();

  elements.formatSelect?.addEventListener("change", () => {
    saveSettings();
    updateControls();
    if (!state.recording) {
      updateStatusDisplay();
    }
  });

  filterCheckboxes.forEach(([, el]) => {
    el?.addEventListener("change", saveSettings);
  });

  elements.startBtn?.addEventListener("click", startRecording);
  elements.stopBtn?.addEventListener("click", () => {
    stopRecording(false);
  });

  window.addEventListener("beforeunload", (event) => {
    if (state.recording || state.stopping) {
      event.preventDefault();
      event.returnValue = "";
    }
  });

  window.addEventListener("pagehide", () => {
    if (state.recording) {
      stopRecording(true);
    }
  });

  window.serialLoggerFeedRawBytes = feedRawBytes;
  window.serialLoggerFeedEntry = feedEntry;
  window.serialLoggerIsRecording = () => state.recording;
  window.serialLoggerStop = () => stopRecording(false);
})();
