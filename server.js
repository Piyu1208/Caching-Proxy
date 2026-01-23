const http = require('http');
const axios = require('axios');
const redis = require('redis');
const crypto = require('crypto');


function buildKey(req) {
    return crypto
        .createHash('sha256')
        .update(`${req.method}${req.url}`)
        .digest("hex");
}

const proxy = http.createServer(async (req, res) => {

    const key = buildKey(req);

    const cached = await redis.hGetAll(key);

    if(Object.keys(cached).length > 0) {
        res.setHeader('X-Cache', 'HIT');
        res.writeHead(Number(cached.status), JSON.parse(cached.headers));
        res.end(Buffer.from(cached.data), 'base64');
        return;
    }

    const proxyRes = await axios({
        method: req.method,
        url: `http://dummyjson.com${req.url}`,
        data: req.data,
        responseType: 'stream',
    });

    res.setHeader('X-Cache', 'MISS');
    res.writeHead(proxyRes.status, proxyRes.headers);

    const chunks = [];

    proxyRes.data.on('data', chunk => chunks.push(chunk));

    proxyRes.data.on('end', async () => {
        const buffer = Buffer.concat(chunks);

        await redis.hSet(key, {
            status: String(proxyRes.status),
            headers: JSON.stringify(proxyRes.headers),
            data: buffer.toString('base64'),
        });
    })

    proxyRes.data.pipe(res);
});


proxy.listen(3000, () => {
    console.log('Server running on port 3000');
})