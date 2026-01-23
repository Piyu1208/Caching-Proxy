#!/usr/bin/env node
const { startServer } = require("../src/server.js");
const { clearCache } =require('../src/redisClient.js'); 
const yargs = require("yargs");

const argv = yargs(process.argv.slice(2))
  .option("port", {
    type: "number",
    describe: "Port to run server on",
  })
  .option("origin", {
    type: "string",
    describe: "Origin server URL",
  })
  .option("clear-cache", {
    type: "boolean",
    describe: "Clear the Redis cache",
  })
  .help().argv;

(async () => {
  if (argv["clear-cache"]) {
    await clearCache();
    process.exit(0);
  }

  if (argv.port && argv.origin) {
    startServer(argv.port, argv.origin);
    return;
  }

  console.log(`
    Usage:
        cache-proxy --port 3000 --origin http://example.com
        cache-proxy --clear-cache
    `);
})();
