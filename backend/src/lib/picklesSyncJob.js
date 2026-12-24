const { mergePicklesRecords } = require("./mergePicklesRecords");

const state = {
  running: false,
  startedAt: null,
  finishedAt: null,
  phase: "idle",
  result: null,
  error: null,
};

function getPicklesSyncStatus() {
  return { ...state };
}

function resetResult() {
  state.result = null;
  state.error = null;
  state.finishedAt = null;
}

async function startPicklesSyncJob(options = {}) {
  if (state.running) {
    return { ok: true, alreadyRunning: true, ...getPicklesSyncStatus() };
  }

  state.running = true;
  state.startedAt = new Date().toISOString();
  state.finishedAt = null;
  state.phase = "crawling";
  state.error = null;
  state.result = null;

  const mergeOptions = {
    ...options,
    pruneStale: options.pruneStale === true,
  };

  setImmediate(async () => {
    try {
      const result = await mergePicklesRecords(mergeOptions);
      state.result = result;
      state.phase = "done";
    } catch (err) {
      state.error = err?.message || "Pickles sync failed";
      state.phase = "error";
    } finally {
      state.running = false;
      state.finishedAt = new Date().toISOString();
    }
  });

  return { ok: true, started: true, ...getPicklesSyncStatus() };
}

module.exports = {
  getPicklesSyncStatus,
  startPicklesSyncJob,
  resetResult,
};