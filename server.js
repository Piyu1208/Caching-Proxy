const http = require('http');


const proxy = http.createServer(async (req, res) => {

    res.end('Hello');
});


proxy.listen(3000, () => {
    console.log('Server running on port 3000');
})