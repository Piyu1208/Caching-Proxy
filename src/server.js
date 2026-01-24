const http = require("http");
const axios = require("axios");
const { storeData, getData } = require("./redisClient");
const crypto = require("crypto");

let hits = 0;
let misses = 0;
const startTime = Date.now();

function buildKey(req) {
  return crypto
    .createHash("sha256")
    .update(`${req.method}${req.url}`)
    .digest("hex");
}

function startServer(port, origin) {
  const proxy = http.createServer(async (req, res) => {

    if (req.url === '/__metrics') {
      const total = hits + misses;
      const hitRatio = total === 0 ? 0 : ((hits / total) * 100).toFixed(2);

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        hits,
        misses,
        totalRequests: total,
        hitRatio: `${hitRatio}%`,
        uptime: `${((Date.now() - startTime) / 1000).toFixed(1)}s`
      }));
      return;
    }



    const isCacheable = req.method === "GET" || req.method === "HEAD";
    const isNoCache = req.headers["cache-control"] === "no-cache";

    let shouldCache = isCacheable && !isNoCache;

    const key = shouldCache ? buildKey(req) : null;

    const cached = getData(key);

    if (Object.keys(cached).length > 0) {
      hits++;

      res.setHeader("X-Cache", "HIT");
      res.writeHead(Number(cached.status), JSON.parse(cached.headers));
      res.end(Buffer.from(cached.data), "base64");
      return;
    }

    misses++;

    const proxyRes = await axios({
      method: req.method,
      url: `${origin}${req.url}`,
      data: req.data,
      responseType: "stream",
    });

    res.setHeader("X-Cache", "MISS");
    res.writeHead(proxyRes.status, proxyRes.headers);

    const isNoStore = proxyRes.headers["cache-control"] === "no-store";
    const is2xx = proxyRes.status >= 200 && proxyRes.status < 300;

    shouldCache = shouldCache && !isNoStore && is2xx;

    const chunks = [];

    if (shouldCache) {
      proxyRes.data.on("data", (chunk) => chunks.push(chunk));

      proxyRes.data.on("end", async () => {
        const buffer = Buffer.concat(chunks);

        storeData(key, proxyRes.status, proxyRes.headers, buffer);
      });
    }

    proxyRes.data.pipe(res);
  });

  proxy.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}




module.exports = { startServer };