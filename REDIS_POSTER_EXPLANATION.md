# Redis: The In-Memory NoSQL Data Store
### Explanation of every point on the poster

**Sardar Patel Institute of Technology (SPIT), Mumbai** · MCA Semester I · Database Management Systems (DBMS), ISE Poster Presentation

| Team Member | Roll No. |
|---|---|
| Aadesh Tikhe | 2026510067 |
| Rudresh Gadunour | 2026510017 |
| Yuvraj Nirale | 2026510039 |

> **PDF for submission:** `Redis_Poster.pdf` (dark) or `Redis_Poster_light.pdf` (light, better for printing).
>
> **How to open the poster:** open `index.html` in Chrome or Edge. The poster scales to any screen.
> Press **F** for fullscreen, **T** to switch between dark and light theme, **Q** for a quiz, and **/** to jump to the live terminal. Click any point to see its explanation in a popup.

---

## Required Topics → Where They Are on the Poster

| Required topic | Poster section(s) |
|---|---|
| Introduction and type of database | **01 Introduction**, **02 Type of Database: NoSQL** |
| Data model and method of data storage | **05 Data Model: Structures**, **06 Data Storage & Persistence** (+ 01 point 3, 07 point 6) |
| Key features and functionalities | **03 Key Features & Functions**, **07 Architecture** |
| Query language or interface used | **04 Query Language & Interface**, **08 Redis CLI in Action** |
| Advantages and limitations | **13 Advantages & Limitations** |
| Real-world applications and use cases | **11 Real-World Use Cases**, **14 Real-World Applications**, **09 Cache-Aside Pattern** |
| Comparison with another database technology | **12 Comparison: Redis vs MySQL** |

---

## Top Strip: 6 Key Numbers

| # | Number | Explanation |
|---|---|---|
| 1 | **< 1 ms latency** | Every read and write happens in RAM, so there is no disk seek during a request. A GET or SET usually finishes in microseconds. The network round trip often takes longer than the command itself. |
| 2 | **100K+ ops/sec** | One Redis server on normal hardware handles more than 100,000 simple operations per second (measured with `redis-benchmark`). Pipelining and clustering push this into the millions. |
| 3 | **9 core data structures** | String, List, Set, Hash, Sorted Set, Bitmap, HyperLogLog, Stream and Geospatial. Redis 8 adds JSON, Vector Sets, Time Series and probabilistic types. |
| 4 | **16,384 hash slots** | Redis Cluster splits all keys into 16,384 slots using `slot = CRC16(key) mod 16384`. Each master node owns a range of slots. |
| 5 | **512 MB max value** | One string value, and also one key name, can be up to 512 MB. Values are binary-safe, so text, numbers, JSON and images can all be stored. |
| 6 | **2009** | Year of first release. Redis has been the most popular key-value database on the DB-Engines ranking for many years. |

---

## 01 · Introduction (3 points)

1. **Open-source, in-memory data-structure store.** Redis keeps the whole dataset in main memory (RAM). Applications use it as a **database**, a **cache**, a **message broker** and a **streaming engine**, and one application often uses it for several of these at once.
2. **Created by Salvatore Sanfilippo in 2009, written in ANSI C.** Sanfilippo (known online as *antirez*) built Redis because MySQL could not keep up with his real-time web analytics startup, LLOOGG. Writing it in C gave it a small footprint, high speed and few dependencies.
3. **Data is stored as key → value.** Each record has a unique key (for example `user:101`) that points to a value. In a simple key-value store the value is just a string. In Redis the value can also be a List, Set, Hash, Sorted Set, Stream and so on, which is why Redis is called a *data-structure server*.

---

## 02 · Type of Database: NoSQL (3 points)

1. **Schema-less.** Redis has no tables, rows, fixed columns, foreign keys, JOINs or SQL. You do not create a schema before inserting data. You just run `SET key value`, and each key can hold a different type of value.
2. **Belongs to the Key-Value family.** NoSQL databases are grouped into four families:
   - Key-Value: **Redis**, Amazon DynamoDB
   - Document: MongoDB, CouchDB
   - Column-family: Cassandra, HBase
   - Graph: Neo4j

   Redis is the best-known key-value store.
3. **Horizontally scalable and follows BASE.** Redis Cluster spreads data across many machines (scale-out) instead of needing one bigger machine (scale-up). Like most NoSQL systems it puts speed and availability first, following **BASE** (*Basically Available, Soft state, Eventually consistent*) rather than strict ACID across nodes. Replication is asynchronous, so a replica can be slightly behind the master.

---

## 03 · Key Features & Functionalities (6 points)

1. **Blazing speed.** RAM is about 100,000 times faster than a disk seek. Redis also uses efficient C data structures, and most of its commands are O(1), so responses take well under a millisecond.
2. **Optional persistence (RDB and AOF).** Data lives in RAM but can be saved to disk, so it survives a restart. Section 06 explains the methods.
3. **Replication.** A master sends every write to one or more replicas. Replicas serve read traffic, act as backups and can be promoted if the master fails.
4. **Atomic operations and transactions.** Every single command is atomic. `MULTI` … `EXEC` queues several commands and runs them together without any other client's command in between. `WATCH` adds optimistic locking: the transaction is cancelled if a watched key changes.
5. **Pub/Sub and Streams.** With `PUBLISH`/`SUBSCRIBE`, a message goes instantly to every listener (fire-and-forget). **Streams** add a durable, append-only log with consumer groups, which works like a lightweight Kafka.
6. **Lua scripting and Functions.** `EVAL` runs a Lua script atomically inside the server, which saves network round trips. Redis 7 added **Functions**, which store reusable server-side logic.

---

## 04 · Query Language & Interface (3 + 6 points)

Redis does **not** use SQL. Its "query language" is a set of simple **commands**: a command name, then a key, then arguments (for example `HSET user:1 name Aadesh`). Each command works on one data structure and runs atomically.

**Interfaces (3 points)**
1. **redis-cli and RedisInsight.** `redis-cli` is the command-line client that ships with Redis. You type commands and it prints replies such as `OK`, `(integer) 1` or `(nil)`. **RedisInsight** is the official GUI for browsing keys, running commands and watching memory use.
2. **RESP over TCP port 6379.** Clients and the server talk using **RESP** (REdis Serialization Protocol), a simple text-based protocol over TCP. The default port is **6379**. Because RESP is so simple, it is fast to parse and easy to support in any language.
3. **Client libraries.** Applications use a library instead of the CLI: `redis-py` (Python), `Jedis` or `Lettuce` (Java), `node-redis` or `ioredis` (Node.js), `go-redis` (Go) and `StackExchange.Redis` (.NET).

**Basic commands (6 points).** Click one on the poster to run it in the live CLI.

| # | Command | Meaning | Example |
|---|---|---|---|
| 1 | `SET` / `GET` | Store and read a string | `SET college SPIT` → `GET college` → `"SPIT"` |
| 2 | `INCR` | Atomic counter (+1) with no race conditions | `INCR visits` → `(integer) 1` |
| 3 | `EXPIRE` / `TTL` | Delete a key automatically after N seconds / show the time left | `SET otp 4821 EX 30` → `TTL otp` → `30` |
| 4 | `RPUSH` / `LRANGE` | Add to a list / read a range of it (queue) | `RPUSH tasks t1 t2 t3` → `LRANGE tasks 0 -1` |
| 5 | `HSET` / `HGETALL` | Store an object as field-value pairs | `HSET student:17 name Aadesh sem 1` |
| 6 | `ZADD` / `ZREVRANGE` | Add scored members / read them highest first | `ZADD lb 90 Aadesh 85 Rudresh 95 Yuvraj` |

---

## 05 · Data Model: Data Structures (9 points)

Redis follows the **key-value data model**. Every record is a unique key, and the value stored under it can be one of the structures below. There are no tables, rows or relations.

| # | Structure | What it is | Typical use | Commands |
|---|---|---|---|---|
| 1 | **String** | Binary-safe bytes, up to 512 MB. Supports numbers with atomic `INCR`. | Caching HTML/JSON, counters, OTPs | `SET`, `GET`, `INCR`, `APPEND` |
| 2 | **List** | Ordered list of strings. Push and pop at both ends in O(1). | Job queues, recent feeds, chat history | `LPUSH`, `RPUSH`, `LPOP`, `LRANGE` |
| 3 | **Set** | Unordered collection of **unique** strings. Membership check in O(1). Supports union, intersection and difference. | Tags, unique visitors, mutual friends | `SADD`, `SMEMBERS`, `SINTER` |
| 4 | **Hash** | A map of field → value under one key, like one row or object. | User profiles, sessions, carts | `HSET`, `HGET`, `HGETALL` |
| 5 | **Sorted Set (ZSet)** | Unique members, each with a score, always kept sorted by score. Implemented as a skip list plus a hash table, so most operations are O(log n). | Leaderboards, priority queues | `ZADD`, `ZRANGE`, `ZINCRBY` |
| 6 | **Bitmap** | Bit-level operations on a String. Up to 2³² bits per key. | Daily active users, attendance | `SETBIT`, `GETBIT`, `BITCOUNT` |
| 7 | **HyperLogLog** | Probabilistic count of unique items. Uses at most **12 KB** of memory with about **0.81 % error**. | Unique page views | `PFADD`, `PFCOUNT` |
| 8 | **Stream** | Append-only log of entries with time-based IDs. Supports consumer groups (Redis 5+). | Event logs, IoT data, message queues | `XADD`, `XRANGE`, `XREADGROUP` |
| 9 | **Geospatial** | Longitude/latitude stored as a geohash score inside a Sorted Set. | Nearby drivers and restaurants | `GEOADD`, `GEODIST`, `GEOSEARCH` |

---

## 06 · Data Storage & Persistence (3 points + crash simulator)

**How Redis stores data:** the working copy of all data lives in **RAM** inside the server's memory, using efficient C structures such as hash tables, skip lists and compact listpacks. The disk is used only to **persist** that data so it can be reloaded after a restart. It is never read during normal requests. There are three ways to persist:

1. **RDB (Redis Database file).** Saves a compact **point-in-time snapshot** (`dump.rdb`) on a rule such as `save 60 1000` (save after 60 seconds if at least 1000 keys changed). Redis forks a child process to write the file, so the main thread keeps serving requests. Restarts are fast, but any writes made after the last snapshot are lost in a crash.
2. **AOF (Append Only File).** Logs **every write command**, and on restart Redis replays the log to rebuild the data. The `appendfsync` setting controls how often the log is forced to disk:
   - `always`: after every write. No data loss, but slower.
   - `everysec`: once per second (the default). At most about 1 second of writes is lost.
   - `no`: the operating system decides when to flush.

   Redis rewrites the AOF in the background so it does not grow forever.
3. **Hybrid (RDB + AOF).** The AOF file begins with an RDB snapshot and then lists the commands written since. Restarts load quickly like RDB, and data is as safe as with AOF. This is the recommended production setup.

**Crash simulator on the poster:** it performs 9 writes and then "crashes" the server.
- **RDB** recovers 6/9, because the last snapshot was taken after write 6.
- **AOF everysec** recovers 8/9, because the last write had not been flushed to disk yet.
- **AOF always** recovers 9/9.

---

## 07 · Architecture (6 points)

1. **Single-threaded event loop.** One main thread executes all commands one after another. Because nothing runs in parallel, Redis needs **no locks** and every command is automatically **atomic**. Redis 6+ can use extra I/O threads to read and write sockets, but commands still run on one thread.
2. **I/O multiplexing (epoll/kqueue).** The operating system tells Redis which of thousands of client sockets are ready, so one thread can serve 10,000+ clients without creating a thread per client.
3. **Master-Replica replication.** A replica first receives a full copy of the data (an RDB file) and then a continuous stream of write commands. Replicas are used to scale reads, take backups and stand by in case the master fails.
4. **Redis Sentinel (High Availability).** A group of Sentinel processes (usually 3) watches the master. When enough of them agree that it is down (a quorum), they **promote a replica** to be the new master and tell clients its address. This gives automatic failover without sharding.
5. **Redis Cluster (sharding).** Keys are split across several masters using **16,384 hash slots**, and each master has its own replicas. Failover is built in. Hash tags such as `{user1}:cart` and `{user1}:profile` force related keys into the same slot.
6. **Expiry and eviction.** Keys can be given a TTL with `EXPIRE`. Expired keys are removed when someone accesses them (lazy deletion) and by a regular background sweep. When memory reaches `maxmemory`, an **eviction policy** decides what to delete: `allkeys-lru` (least recently used), `allkeys-lfu` (least frequently used), `volatile-ttl` (closest to expiring), `random`, or `noeviction` (refuse new writes instead).

*The mini diagram shows a Master streaming writes to 3 Replicas, watched by Sentinels.*

---

## 08 · Redis CLI in Action (interactive CLI)

In the PDF, this panel shows a sample `redis-cli` session. In the browser, it is a live terminal.

This is a **Redis command simulator written in JavaScript** that runs entirely in the browser. You can type real Redis commands and get replies in `redis-cli` format, such as `OK`, `(integer) 2`, `(nil)`, numbered arrays and `(error) WRONGTYPE…`.

- Supports 60+ commands covering strings, lists, sets, hashes, sorted sets, bitmaps, HyperLogLog, streams, geo, TTL and `MULTI/EXEC` transactions.
- Keys really expire. Try `SET course DBMS EX 60` and then `TTL course`.
- The **↑/↓** keys scroll through command history. Type `HELP` to list the commands and `CLEAR` to clear the screen.
- The 9 quick buttons under the terminal run demos: PING, SET…EX, INCR, SADD, KEYS \*, MULTI/EXEC, HLL, GEO and FLUSHALL.

---

## 09 · Cache-Aside Pattern (interactive demo)

This is the most common way Redis is used:

1. The app first asks **Redis** for the data.
2. **Cache HIT:** Redis has the data and returns it in under 1 ms.
3. **Cache MISS:** the app queries the **disk database** (MySQL), which takes about 80 to 150 ms. It then stores the result in Redis with a TTL (`SET user:101 … EX 300`) so the next request is a hit.

The demo shows the latency bar, hit and miss counts and the **hit ratio**. Click the same user twice to see the difference between a miss and a hit. "Flush cache" works like `FLUSHALL`.

---

## 10 · Evolution of Redis (6 milestones)

| Year | Milestone | Explanation |
|---|---|---|
| **2009** | Born at LLOOGG | antirez creates Redis to fix MySQL scaling problems and open-sources it under the BSD licence. |
| **2013** | Sentinel (v2.8) | A stable Sentinel brings monitoring and automatic failover (high availability). |
| **2015** | Redis Cluster (v3.0) | Native sharding over 16,384 hash slots. |
| **2018** | Streams (v5.0) | New Stream data type with consumer groups, for event logs and queues. |
| **2024** | Licence change and Valkey | Redis moves from BSD to RSALv2/SSPLv1 (source-available). The Linux Foundation forks the last BSD version as **Valkey**. |
| **2025** | Redis 8 | Adds **AGPLv3** as an open-source licence option. JSON, the Query Engine, Time Series and **Vector Sets** (for AI similarity search) become part of core Redis. |

---

## 11 · Real-World Use Cases (6 points)

1. **Caching.** Store slow database or API results with a TTL. This lowers database load and cuts response time from about 100 ms to under 1 ms.
2. **Session store.** Keep login sessions in a Hash that expires automatically. Any app server behind a load balancer can read them, so users stay logged in.
3. **Leaderboards.** A Sorted Set keeps players ranked by score. `ZINCRBY` updates a score and `ZREVRANGE 0 9` returns the top 10.
4. **Rate limiting.** `INCR rate:<ip>:<minute>` plus `EXPIRE 60` counts requests per minute and blocks a client that goes over the limit. Used for APIs, login attempts and OTPs.
5. **Queues and Pub/Sub.** Lists (`LPUSH`/`BRPOP`) work as job queues, Pub/Sub powers chat and notifications, and Streams provide durable queues. Celery, Sidekiq and BullMQ all run on Redis.
6. **Real-time analytics, Geo and AI.** Counters, Bitmaps and HyperLogLogs give live statistics. Geo commands find nearby drivers. Vector search supports AI semantic caching and RAG.

---

## 12 · Comparison: Redis vs MySQL (6 comparisons)

The poster compares Redis (a NoSQL key-value store) with **MySQL**, a relational database (RDBMS).

| Aspect | Redis (NoSQL) | MySQL (RDBMS) | Explanation |
|---|---|---|---|
| **Model** | Key → Value | Tables and rows | Redis looks up a value by its key. An RDBMS stores normalized tables. |
| **Storage** | RAM-first | Disk-first | Redis serves data from memory and can save it to disk. An RDBMS stores data on disk and caches pages in a buffer pool. |
| **Query** | Commands | SQL | Redis uses commands such as GET and ZADD. An RDBMS uses declarative SQL with WHERE, GROUP BY and sub-queries. |
| **Schema** | Schema-less | Fixed schema | Redis needs no `CREATE TABLE`, and every key can hold a different type. |
| **Relations** | No JOINs or FKs | JOINs and FKs | In Redis, relationships are modelled through key names such as `user:1:orders`. An RDBMS enforces them with foreign keys and JOINs. |
| **Scaling** | Horizontal, BASE | Vertical, ACID | Redis shards data across nodes and replicas catch up eventually. An RDBMS traditionally scales up on one machine and guarantees full ACID. |

**Key point for the viva:** Redis is usually used **together with** an RDBMS, not instead of it. The RDBMS is the source of truth and Redis is the fast layer in front of it.

---

## 13 · Advantages and Limitations (3 + 3)

**Advantages**
1. **Extreme speed.** The in-memory design and O(1) operations give sub-millisecond latency and 100K+ ops/sec.
2. **Rich data types.** Rankings, unique sets, queues and counters are built in, so you write less application code.
3. **Simple and versatile.** It is small, easy to install, easy to learn, has client libraries for every language, and works as a cache, a database and a message broker.

**Limitations**
1. **RAM-bound and costly.** The dataset must fit in memory, and RAM costs much more per GB than disk. Large datasets need many nodes.
2. **Limited querying.** There are no SQL JOINs or ad-hoc queries, so keys must be designed around how the data will be accessed. The Redis 8 Query Engine helps somewhat.
3. **Durability trade-off.** With RDB or AOF `everysec`, the last few seconds of writes can be lost in a crash, and replication is asynchronous.

---

## 14 · Real-World Applications: Who Uses Redis? (6 examples)

1. **Twitter / X.** Builds and caches users' home timelines.
2. **GitHub.** Job queues, caching and routing information.
3. **Snapchat.** Low-latency in-memory storage. Snap also maintains KeyDB, a fork of Redis.
4. **Stack Overflow.** A multi-level cache that serves pages in milliseconds.
5. **Instagram.** Used Redis Hashes to map hundreds of millions of media IDs to user IDs while using little memory.
6. **Uber.** Caching and real-time geospatial data at very high request rates.

---

## Conclusion

Redis gives up disk-based storage and SQL in exchange for **RAM speed** and **flexible data structures**. This makes it the standard NoSQL choice for caching, sessions, leaderboards, queues and real-time applications. It usually runs next to a traditional RDBMS, which stays the system of record.

## References (3)
1. Official documentation: https://redis.io/docs
2. Josiah L. Carlson, *Redis in Action*, Manning Publications.
3. Eric Redmond and Jim R. Wilson, *Seven Databases in Seven Weeks*, Pragmatic Bookshelf.

---

## Likely Viva Questions (quick answers)

| Question | Answer |
|---|---|
| Is Redis a database or a cache? | Both. It is an in-memory database that can persist data to disk, and it is most often used as a cache. |
| Redis is single-threaded, so how is it so fast? | All data is in RAM, there is no locking overhead, it uses I/O multiplexing, and its data structures are efficient. |
| What happens when memory is full? | The `maxmemory-policy` decides: LRU, LFU, TTL-based or random eviction, or `noeviction`, which rejects new writes. |
| Difference between RDB and AOF? | RDB saves periodic snapshots (compact, but can lose recent writes). AOF logs every write (more durable, larger file). |
| Sentinel vs Cluster? | Sentinel gives high availability through failover but no sharding. Cluster gives sharding plus failover. |
| Is Redis ACID? | Single commands and `MULTI/EXEC` blocks are atomic and isolated. Durability depends on the persistence settings. There are no rollbacks or multi-node ACID guarantees. |
