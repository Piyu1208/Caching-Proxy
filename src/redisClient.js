const { createClient } = require("redis");

const client = createClient();

client.on("error", (err) => console.log("Redis Client Error", err));

client.connect();

async function storeData(status, headers, buffer) {
  await cliient.hSet(key, {
    status: String(status),
    headers: JSON.stringify(headers),
    data: buffer.toString("base64"),
  });
}

async function getData(key) {
    const cached = await client.hGetAll(key);
    return cached;
}


async function clearCache() {
    await client.flushDb();
    console.log('Cache Cleared');
}


module.exports = {
    storeData, getData, clearCache
}
