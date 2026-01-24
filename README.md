# 🚀 Caching Proxy Server (Node.js + Redis)

A high-performance HTTP caching proxy built with Node.js and Redis that reduces latency and load on origin servers by serving cached responses for repeat requests.
Includes CLI support, cache invalidation, metrics, and proper HTTP cache semantics.

This project demonstrates real-world backend engineering concepts like reverse proxying, caching strategies, Redis integration, stream handling, and operational metrics.

---

## ✨ Features

* ⚡ **Redis-backed caching** for GET/HEAD requests
* 🧠 **Smart cache rules**

  * Respects `Cache-Control: no-cache` and `no-store`
  * Caches only successful (2xx) responses
* 🧮 **Built-in Metrics Endpoint**

  * Cache hits
  * Cache misses
  * Hit ratio
  * Uptime
* 🧹 **Cache Management CLI**

  * Clear Redis cache from command line
* 🔁 **Streaming proxy**

  * Efficient memory usage for large responses
* 🔐 **Hashed cache keys**

  * Prevents collisions and supports long URLs
* 🏷️ Response headers include `X-Cache: HIT | MISS`

* ⏳ **TTL-Based Cache Expiration**

   * The proxy supports automatic cache expiration using Redis TTL.

---

## 🏗️ Architecture

```
Client
  ↓
Caching Proxy (Node.js)
  ↓
Redis (for cached responses)
  ↓
Origin Server
```

---

## 🛠️ Tech Stack

* **Node.js**
* **Redis**
* **Axios** – HTTP client
* **Yargs** – CLI argument parsing
* **Crypto** – Cache key hashing

---

## 📦 Installation

```bash
git clone https://github.com/yourusername/caching-proxy.git
cd caching-proxy
npm install
```

Make sure Redis is running:

```bash
redis-server
```

---

## 🚀 Usage

Start the proxy server:

```bash
cache-proxy --port 3000 --origin http://example.com
```

Clear the cache:

```bash
cache-proxy --clear-cache
```

---

## 📊 Metrics

Access real-time cache statistics:

```
GET /__metrics
```

Response example:

```json
{
  "hits": 12,
  "misses": 4,
  "totalRequests": 16,
  "hitRatio": "75.00%",
  "uptime": "120.4s"
}
```

This shows:

* How effective the cache is
* How long the proxy has been running

---

## 🧠 Cache Strategy

A request is cached if:

* Method is `GET` or `HEAD`
* Request does **not** contain `Cache-Control: no-cache`
* Origin response:

  * Is `2xx`
  * Does **not** contain `Cache-Control: no-store`

Each request key is generated using:

```js
SHA256(req.method + req.url)
```

This avoids collisions and supports long URLs.

---

## 🧪 Example

```bash
curl http://localhost:3000/api/users
```

First request:

```
X-Cache: MISS
```

Subsequent requests:

```
X-Cache: HIT
```

---

## 🧩 CLI Design

Built as a proper executable using:

```bash
#!/usr/bin/env node
```

Supports:

| Command         | Description           |
| --------------- | --------------------- |
| `--port`        | Port to run the proxy |
| `--origin`      | Origin server URL     |
| `--clear-cache` | Clears Redis cache    |

---



## 🔮 Future Improvements

* 🔁 LRU eviction strategy
* 📦 Dockerization
* 🧵 Request concurrency limits
* 🔐 HTTPS support
* 🗂 Cache key variation by headers (e.g., Authorization, Accept-Encoding)
* 📊 Prometheus/Grafana metrics export

---

## 👨‍💻 Author

**Piyush Sharma**
Backend Developer | Systems Enthusiast

This project was built to explore real-world caching infrastructure and reverse proxy design using Node.js and Redis.


