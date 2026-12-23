// Preloaded with `node --require esbuild-stub.cjs` so that wrangler's bundled
// CLI can be loaded inside a sandbox that forbids spawning child processes.
//
// wrangler `require`s esbuild at module load, and esbuild's CommonJS entry point
// spawns a long-lived service binary immediately. A static `pages deploy` never
// calls into esbuild, so an inert stand-in is enough.
const Module = require("node:module");

const notAvailable = (name) => () => {
  throw new Error(`esbuild.${name}() is not available in this sandbox (esbuild stub loaded)`);
};

const stub = {
  version: "0.0.0-stub",
  build: notAvailable("build"),
  buildSync: notAvailable("buildSync"),
  transform: notAvailable("transform"),
  transformSync: notAvailable("transformSync"),
  context: notAvailable("context"),
  stop: () => {},
  formatMessages: async (messages) => formatMessagesSync(messages),
  formatMessagesSync: (messages) =>
    (messages || []).map((m) => {
      const file = m?.location?.file || "";
      const line = m?.location?.line || 0;
      const name = file ? `${file}:${line}` : "";
      const where = name ? ` (${name})` : "";
      return `${m?.text || JSON.stringify(m)}${where}`;
    }),
  analyzeMetafile: notAvailable("analyzeMetafile"),
  analyzeMetafileSync: notAvailable("analyzeMetafileSync"),
  initialize: () => {},
};

const load = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "esbuild") return stub;
  return load.call(this, request, parent, isMain);
};
