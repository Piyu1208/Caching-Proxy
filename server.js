const http = require('http');
const axios = require('axios');


const proxy = http.createServer(async (req, res) => {

    const proxyRes = await axios({
        method: req.method,
        url: `http://dummyjson.com${req.url}`,
        data: req.data,
        responseType: 'stream',
    });

    res.setHeader('X-Cache', 'MISS');
    res.writeHead(proxyRes.status, proxyRes.headers);

    proxyRes.data.pipe(res);
});


proxy.listen(3000, () => {
    console.log('Server running on port 3000');
})