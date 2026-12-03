# Redis Poster: Presentation Script

**What this file is:** the words to say, section by section, while standing at the poster. Each part is written as spoken English, so you can practise it out loud. `REDIS_POSTER_EXPLANATION.md` stays the short reference; this file is the full talk.

**SPIT Mumbai · MCA Semester I · DBMS ISE Poster Presentation**

| Speaker | Roll No. | Sections | Time |
|---|---|---|---|
| **Rudresh Gaudnour** | 2026510017 | Opening, 01 Introduction, 02 Type of Database, 03 Key Features, 04 Query Language & Interface | ~3 min |
| **Aadesh Tikhe** | 2026510067 | 05 Data Model, 06 Data Storage & Persistence, 07 Architecture, 08 CLI, 09 Cache-Aside, 10 Evolution | ~4–5 min |
| **Yuvraj Nirale** | 2026510039 | 11 & 14 Applications, 12 Comparison, 13 Pros & Cons, Conclusion | ~3 min |

> **Total:** about 10 minutes, plus questions. If the examiner says "2 minutes only", use the **Short version** at the end.
> The split is only a suggestion. Swap sections freely, but each person should be able to explain *any* section if asked.

---

## How to use this script

- **Point at the section** on the poster as you speak about it. The section numbers (01–14) are printed on the poster.
- Lines in *italics* are stage directions, not things to say.
- **Bold** words are the key terms. Say them clearly, because examiners listen for them.
- Do not read word for word. Learn the flow, then say it in your own words.
- Each part ends with a **handover line**, so the next person knows when to start.

---

# PART 1: Rudresh Gaudnour

## Opening (≈ 30 sec)

> Good morning, ma'am / sir. I am Rudresh Gaudnour, and with me are Aadesh Tikhe and Yuvraj Nirale, from MCA Semester One.
>
> Our poster is on **Redis**, which stands for **RE**mote **DI**ctionary **S**erver. Redis is an **in-memory NoSQL key-value data store**. It is one of the most widely used databases in the world today, and you have almost certainly used an application that runs on it: Twitter, GitHub, Instagram and Uber all use Redis.
>
> We have divided our poster into fourteen sections. I will cover what Redis is, what type of database it is, its features and how we query it. Aadesh will explain its data model, how it stores data, its architecture, and show it in action. Yuvraj will cover real-world use and how it compares with MySQL.

*Point at the six numbers in the strip under the header.*

> Before we start, these six numbers summarise Redis:
> - **Less than one millisecond** average latency.
> - **Over one lakh operations per second** on a single server.
> - **Nine core data structures.**
> - **16,384 hash slots** for distributing data in a cluster.
> - **512 MB** maximum size of a single value.
> - First released in **2009**.

---

## 01 · Introduction (≈ 30 sec)

> **What is Redis?**
>
> First, Redis is an **open-source, in-memory data store**. In-memory means the entire database lives in **RAM**, not on the hard disk. Because of this, one Redis server can play three roles: a **database**, a **cache**, and a **message broker** that passes messages between applications.
>
> Second, it was created in **2009 by Salvatore Sanfilippo**, an Italian developer known online as *antirez*. He was building a real-time web analytics product called LLOOGG, and MySQL was too slow for it, so he wrote his own database. It is written in **ANSI C**, which keeps it very small and very fast.
>
> Third, every piece of data is stored as a **key and a value**. The key is a unique name, for example `user:101`. What makes Redis special is that the value is not just plain text: it can be a list, a set, a hash and so on. That is why Redis is also called a **data-structure server**.

---

## 02 · Type of Database: NoSQL (≈ 40 sec)

> **What type of database is Redis?** Redis is a **NoSQL** database. NoSQL means "Not Only SQL", and there are three reasons Redis falls into this category.
>
> One: it is **schema-less**. In MySQL we must first write `CREATE TABLE` with fixed columns and data types. In Redis there are no tables, no columns, no SQL and no JOINs. We simply write `SET key value`, and every key can hold a different type of data.
>
> Two: NoSQL databases are divided into **four families**:
> - **Key-Value** stores, like Redis and DynamoDB.
> - **Document** stores, like MongoDB.
> - **Column-family** stores, like Cassandra.
> - **Graph** databases, like Neo4j.
>
> Redis belongs to the **Key-Value** family and is the most popular database in it.
>
> Three: it is **horizontally scalable**. When data grows, we add more machines instead of buying one bigger machine. And like most NoSQL systems, it follows the **BASE** model, which stands for **B**asically **A**vailable, **S**oft state, **E**ventually consistent, instead of strict **ACID** across servers. It chooses speed and availability. A replica copy may be a few milliseconds behind the main server, but it catches up.

---

## 03 · Key Features & Functions (≈ 50 sec)

> Redis has six key features.
>
> 1. **Blazing speed.** RAM is roughly one lakh times faster than a hard-disk seek, and most Redis commands are O(1), meaning constant time. So responses come in **under one millisecond**.
> 2. **Optional persistence.** Even though data is in RAM, Redis can save it to disk using **RDB snapshots** or an **AOF log**, so data survives a restart. Aadesh will explain these in detail.
> 3. **Replication.** One **master** server sends every write to one or more **replica** servers. Replicas handle read traffic and act as backups.
> 4. **Atomic operations and transactions.** Every single command is atomic: it either runs completely or not at all. To group commands, we write `MULTI`, then the commands, then `EXEC`, and they run together with no other client in between. `WATCH` adds optimistic locking: if someone changes the key in the meantime, the transaction is cancelled.
> 5. **Pub/Sub and Streams** for real-time messaging. With `PUBLISH` and `SUBSCRIBE`, one message reaches all listeners instantly, which is how chat apps and live notifications work. **Streams** are a permanent message log, similar to Apache Kafka.
> 6. **Lua scripting and Functions.** We can send a small Lua script that runs inside the server atomically. This saves network round trips.

---

## 04 · Query Language & Interface (≈ 50 sec)

> **How do we query Redis?** This is an important difference from what we study in DBMS: **Redis does not use SQL.** Its query language is a set of short **commands**. Each command is a verb, followed by a key, followed by arguments.

*Point at the three red boxes at the top of section 04.*

> There are three ways to talk to Redis:
> - **redis-cli** is the command-line tool that comes with Redis. We type commands and get replies. There is also an official graphical tool called **RedisInsight**.
> - Underneath, the client and server communicate using **RESP**, the REdis Serialization Protocol, over TCP on default port **6379**.
> - In real applications we use **client libraries**: `redis-py` for Python, `Jedis` for Java, `node-redis` for Node.js, and similar libraries for almost every language.

*Point at the six command boxes.*

> These are the six most common commands:
> - `SET` and `GET` store and read a value. For example, `SET college SPIT`, then `GET college` returns "SPIT".
> - `INCR` increases a number by one **atomically**, so two users clicking at the same time never lose a count.
> - `EXPIRE` and `TTL` make a key delete itself automatically after some seconds. This is perfect for OTPs: `SET otp 4821 EX 30` means the OTP vanishes after 30 seconds.
> - `RPUSH` and `LRANGE` add to a list and read from it, which is how we build a queue.
> - `HSET` and `HGETALL` store an object with fields, like one row of a student table.
> - `ZADD` and `ZREVRANGE` maintain a **ranked leaderboard**.

**Handover:**
> Now Aadesh will explain how Redis models and stores this data.

---

# PART 2: Aadesh Tikhe

## 05 · Data Model: Data Structures (≈ 1 min 15 sec)

> Thank you, Rudresh. Redis follows the **key-value data model**. Every key is unique, and the value stored under it can be one of **nine data structures**. This is what makes Redis more powerful than a simple key-value store.

*Point at each tile as you name it, going row by row.*

> **First row:**
> - **String** is the basic type. It can store text, numbers or even an image, up to **512 MB**. We use it for caching pages, counters and OTPs.
> - **List** is an ordered collection. We can add or remove from both ends in constant time, which makes it ideal for **queues** and recent-activity feeds.
> - **Set** is an unordered collection of **unique** items, so duplicates are ignored automatically. It is useful for tags or for finding mutual friends with `SINTER`, the intersection of two sets.
>
> **Second row:**
> - **Hash** is a map of field and value under one key. For example, `user:1` can have the fields name, city and age. It is like one row of a table or one object in code.
> - **Sorted Set** is like a Set, but every member has a **score**, and Redis keeps the members **always sorted** by that score. Internally it uses a **skip list**, so operations take O(log n). This is the perfect structure for **leaderboards**.
> - **Bitmap** works at the bit level: one bit per user. With it we can track whether lakhs of users were active today using very little memory.
>
> **Third row:**
> - **HyperLogLog** is a probabilistic structure. It **estimates** how many unique items there are using a maximum of **12 KB**, with only about **0.81% error**, even for millions of items. We use it for counting unique visitors.
> - **Stream** is an append-only log where every entry gets a time-based ID. It supports **consumer groups**, so it works like a message queue.
> - **Geospatial** stores longitude and latitude. We can ask for the distance between Mumbai and Pune, or for all drivers within 2 km, which is how ride-hailing apps find nearby cabs.

---

## 06 · Data Storage & Persistence (≈ 1 min)

> **How does Redis store data?** The **working copy** of all data is always in **RAM**. The disk is used only as a **backup**, so data can be reloaded after a restart. During a normal request, Redis never reads from the disk, and that is the secret of its speed.
>
> There are three ways to persist data to disk.
>
> 1. **RDB**, the Redis Database file. Redis takes a **snapshot** of the entire memory at intervals, for example "save every 60 seconds if 1,000 keys have changed". To do this it **forks a child process**, so the main server is not blocked. The file is compact and restarts are fast. The disadvantage is that anything written after the last snapshot is **lost** in a crash.
> 2. **AOF**, the Append Only File. Redis **logs every write command** to a file, and on restart it replays the log. The setting `appendfsync` controls how often the log is forced to disk:
>    - `always`: after every write. No data loss, but slower.
>    - `everysec`: once per second. This is the default, and we lose at most about one second of data.
>    - `no`: the operating system decides.
> 3. **Hybrid, RDB plus AOF.** The file starts with an RDB snapshot and then continues with AOF commands. We get the fast restart of RDB *and* the safety of AOF. This is the **recommended** setting for production.

*Point at the three coloured rows below the points.*

> This small simulation shows the difference. Nine writes happen and then the server crashes. Green blocks are recovered, and dotted red blocks are lost.
> - **RDB** recovers **six out of nine**, because the last snapshot was taken after write six.
> - **AOF everysec** recovers **eight out of nine**, because the last write was still in the one-second buffer.
> - **AOF always** recovers **all nine**.
>
> So there is a trade-off between **speed and durability**.

---

## 07 · Architecture (≈ 1 min)

> Finally, the architecture: how Redis is built inside and how it scales.
>
> 1. **Single-threaded event loop.** Surprisingly, Redis runs all commands on **one main thread**, one after another. Because nothing runs in parallel, it needs **no locks**, and every command is automatically atomic. Since Redis 6 there are optional extra threads for network input and output, but commands still execute on a single thread.
> 2. **I/O multiplexing.** How can one thread serve thousands of clients? It uses an operating-system feature called **epoll** on Linux or **kqueue** on Mac. The OS tells Redis which connections are ready, so one thread can serve **more than ten thousand clients**.
> 3. **Master–replica replication.** The master accepts writes and copies them to replicas. Replicas handle reads and serve as backups.
> 4. **Redis Sentinel** provides **high availability**. A group of usually three Sentinel processes watches the master. If they agree it is down, they **automatically promote a replica** to be the new master and inform the clients. This is **automatic failover**.
> 5. **Redis Cluster** provides **sharding**. Data is split across many masters using **16,384 hash slots**. The slot of a key is **CRC16 of the key, mod 16,384**, and each master owns a range of slots.
> 6. **Expiry and eviction.** Keys can have a time-to-live. When memory is full, an **eviction policy** decides what to delete:
>    - **LRU**: least recently used.
>    - **LFU**: least frequently used.
>    - **TTL**: the key closest to expiring.
>    - **noeviction**: refuse new writes instead.

*Point at the small diagram at the bottom.*

> This diagram shows a master sending data to three replicas, with Sentinels watching for failure.

---

## 08 · Redis CLI in Action (≈ 30 sec)

> Now let's see Redis in action. This panel shows a real `redis-cli` session, so you can see what the commands from section 04 actually return.
>
> - We `SET college SPIT` and Redis replies **OK**.
> - `INCR visits` returns **integer 1**. The key didn't exist, so Redis started it at zero and added one.
> - `HSET student:67` stores name Aadesh and semester 1 as a hash, and `HGET` reads back "Aadesh".
> - Then we create a leaderboard with `ZADD`: Aadesh 90, Rudresh 85, Yuvraj 95. `ZREVRANGE ... WITHSCORES` returns them **already sorted** from highest to lowest: Yuvraj 95, Aadesh 90, Rudresh 85. We never wrote any sorting code.

*If presenting on a laptop:*
> On the HTML version of this poster this is a working terminal. You can type any command and see the result live.

---

## 09 · Cache-Aside Pattern (≈ 40 sec)

> This is the **most common way Redis is used**, called the **cache-aside pattern**.
>
> 1. When the application needs data, for example user 101, it first asks **Redis**.
> 2. If Redis doesn't have it, that is a **cache miss**. The application queries **MySQL**, which reads from disk and takes about **112 milliseconds** here. Then it saves the result in Redis with an expiry: `SET user:101 EX 300`, meaning keep it for five minutes.
> 3. The next time anyone asks for user 101, it is a **cache hit**. Redis answers from RAM in **0.42 milliseconds**.
>
> That is more than **200 times faster**, and the database also gets far less load. A good production system aims for a hit ratio above **90%**.

---

## 10 · Evolution (≈ 30 sec)

> A quick look at Redis's history:
> - **2009**: born at LLOOGG, released under the open-source BSD licence.
> - **2013**: Version 2.8 brings **Sentinel**, which gives automatic failover.
> - **2015**: Version 3.0 brings **Redis Cluster**, for sharding across machines.
> - **2018**: Version 5.0 introduces **Streams**.
> - **2024**: Redis changes its licence to "source-available". In response, the Linux Foundation creates an open-source fork called **Valkey**, which is backed by AWS and Google.
> - **2025**: **Redis 8** adds the **AGPLv3** open-source licence back as an option. It also builds JSON support, a query engine and **Vector Sets** for AI similarity search into core Redis.

**Handover:**
> Now Yuvraj will show where Redis is used in the real world and how it compares with MySQL.

---

# PART 3: Yuvraj Nirale

## 11 · Real-World Use Cases (≈ 45 sec)

> Thank you, Aadesh. Now, where is Redis actually used? Six real-world use cases:
> 1. **Caching**, which we just saw. Slow results are stored with an expiry time.
> 2. **Session store.** When you log in to a website, your session is kept in Redis with an expiry. Any server can read it, so you stay logged in even if requests go to different servers.
> 3. **Leaderboards** for games, using **Sorted Sets**. `ZINCRBY` updates a score, and `ZREVRANGE 0 9` gives the top ten instantly.
> 4. **Rate limiting.** For example, "maximum 5 OTP requests per minute": we `INCR` a counter per user with a 60-second expiry, and block the user if the count goes above the limit.
> 5. **Queues and Pub/Sub** for background jobs, chat messages and notifications. Popular job-queue tools like Celery, Sidekiq and BullMQ run on Redis.
> 6. **Real-time analytics, geo and AI**: live visitor counts with HyperLogLog, finding nearby drivers with Geo commands, and vector search for AI applications.

---

## 14 · Real-World Applications: Who Uses Redis? (≈ 30 sec)

*Section 14 is in the bottom-right corner. Cover it straight after 11, since it's the same topic.*

> And here are some companies that use it:
> - **Twitter / X** builds and caches users' home timelines in Redis.
> - **GitHub** uses it for job queues and caching.
> - **Snapchat** uses in-memory Redis-style storage, and Snap maintains KeyDB, a fork of Redis.
> - **Stack Overflow** uses Redis as a cache to serve pages in milliseconds.
> - **Instagram** used Redis hashes to map hundreds of millions of photo IDs to user IDs while using very little memory.
> - **Uber** uses it for caching and real-time location data.

---

## 12 · Comparison: Redis vs MySQL (≈ 1 min)

> Since this is a DBMS subject, we compared Redis with **MySQL**, the relational database we study in class, on six points:
>
> 1. **Model:** Redis stores **key → value**. MySQL stores data in **tables and rows**.
> 2. **Storage:** Redis is **RAM-first**: all data in memory, with disk only as a backup. MySQL is **disk-first**: data on disk, with only frequently used pages cached in memory, in a buffer pool.
> 3. **Query:** Redis uses simple **commands** like GET and ZADD. MySQL uses **SQL**, with WHERE, GROUP BY, JOINs and sub-queries.
> 4. **Schema:** Redis is **schema-less**. MySQL needs a **fixed schema** defined with CREATE TABLE.
> 5. **Relations:** Redis has **no JOINs and no foreign keys**. We model relationships ourselves through key names like `user:1:orders`. MySQL enforces relationships with **foreign keys and JOINs**.
> 6. **Scaling and consistency:** Redis scales **horizontally** and follows **BASE**. MySQL traditionally scales **vertically** and guarantees full **ACID**.
>
> The important point is that **Redis does not replace MySQL; they work together**. MySQL is the permanent **source of truth**, and Redis is the **fast layer in front of it**, exactly as we showed in the cache-aside diagram.

---

## 13 · Advantages & Limitations (≈ 40 sec)

> **Three advantages:**
> 1. **Extreme speed**: sub-millisecond responses and lakhs of operations per second.
> 2. **Rich data types**: lists, sets, sorted sets and more are built in, so we write less code.
> 3. **Simple and versatile**: easy to install and learn, with libraries for every language. One tool works as a cache, a database and a message broker.
>
> **Three limitations:**
> 1. **RAM-bound and costly.** All data must fit in memory, and RAM is much more expensive than disk. Very large datasets need many servers.
> 2. **Limited querying.** There are no JOINs and no ad-hoc SQL queries, so we must design our keys around how we will read the data.
> 3. **Durability trade-off.** With RDB or AOF every-second, the last few seconds of data can be lost in a crash, and replication is asynchronous.

---

## Conclusion (≈ 20 sec)

> To conclude: Redis trades disk-based storage and SQL for **RAM speed** and **flexible data structures**. This makes it the go-to NoSQL store for **caching, sessions, leaderboards, queues and real-time applications**. In practice it works **alongside** a traditional RDBMS like MySQL, not instead of it.
>
> Our references are the official Redis documentation at redis.io, *Redis in Action* by Josiah Carlson, and *Seven Databases in Seven Weeks*.
>
> Thank you. We are happy to take any questions.

---

# Short version (2 minutes, if time is limited)

> **Rudresh:** Redis, Remote Dictionary Server, is an open-source, **in-memory NoSQL key-value** database created in 2009 by Salvatore Sanfilippo. It is NoSQL because it is schema-less, has no SQL or JOINs, scales horizontally and follows BASE. We query it with simple commands like SET, GET and INCR, through redis-cli or client libraries, over the RESP protocol on port 6379.
>
> **Aadesh:** Its data model is key-value, but values can be nine structures: string, list, set, hash, sorted set, bitmap, HyperLogLog, stream and geospatial. All data lives in RAM, and it is persisted to disk with RDB snapshots, an AOF log, or both. It runs on a single thread, so there are no locks, and it scales with replicas, Sentinel for failover and Cluster for sharding over 16,384 slots. As a cache in front of MySQL, it turns a 100-millisecond database read into a sub-millisecond one.
>
> **Yuvraj:** It is used for caching, sessions, leaderboards, rate limiting and queues, by companies like Twitter, GitHub and Uber. Compared with MySQL it is faster and more flexible, but it is limited by RAM, has weaker querying, and can lose a few seconds of data in a crash. So it works alongside MySQL, not instead of it. Thank you.

---

# Questions the examiner may ask

## Basics

**Q: What does Redis stand for?**
REmote DIctionary Server.

**Q: Is Redis a database or a cache?**
Both. It is a full in-memory database that can save its data to disk, but its most common use is as a cache in front of another database.

**Q: Why is Redis called NoSQL?**
It has no tables, fixed schema, SQL or JOINs. It stores data as key-value pairs, scales horizontally, and follows BASE rather than strict ACID across nodes.

**Q: Which NoSQL category does it belong to?**
Key-Value. The other three categories are Document (MongoDB), Column-family (Cassandra) and Graph (Neo4j).

**Q: What is the default port?**
6379.

**Q: What language is Redis written in?**
ANSI C.

## Speed & architecture

**Q: Redis is single-threaded. How is it so fast?**
There are four reasons:
1. All data is in RAM, so it never waits for the disk.
2. There are no locks or thread-switching overhead.
3. It uses I/O multiplexing (epoll) to serve thousands of clients from one thread.
4. Most operations are O(1), and the data structures are highly optimised C code.

The bottleneck is usually the network or memory, not the CPU.

**Q: Does single-threaded mean it can only use one CPU core?**
Command execution uses one core. Since Redis 6, I/O threads can use extra cores for network reads and writes. To use all cores fully, people run several Redis instances or a Cluster.

**Q: Difference between Sentinel and Cluster?**
Sentinel gives **high availability**: it watches the master and fails over to a replica, but all data stays on one master. Cluster gives **sharding plus failover**: data is split across many masters using 16,384 hash slots.

**Q: How does Cluster decide which node stores a key?**
`slot = CRC16(key) mod 16384`, and each master owns a range of slots. Hash tags like `{user1}` force related keys into the same slot.

**Q: Why 16,384 slots?**
It is a balance. It is enough to spread data evenly over up to about 1,000 nodes, while keeping the slot map that nodes exchange small: 16,384 bits is 2 KB.

## Persistence & durability

**Q: If Redis is in memory, what happens when the server restarts?**
If persistence is enabled, Redis reloads the data from the RDB snapshot or replays the AOF log. If persistence is disabled, the data is lost, which is acceptable for a pure cache.

**Q: Difference between RDB and AOF?**
RDB takes periodic snapshots: the file is small and restarts are fast, but recent writes can be lost. AOF logs every write: it is more durable, but the file is bigger and restarts are slower. Using both together (hybrid) is recommended.

**Q: What happens when memory is full?**
The `maxmemory-policy` setting decides. It can evict keys by LRU, LFU, TTL or at random, or use `noeviction`, which returns an error for new writes.

**Q: How does Redis delete expired keys?**
In two ways:
- **Lazily:** when a client accesses a key, Redis checks whether it has expired and deletes it if so.
- **Actively:** a background task regularly samples random keys that have an expiry and deletes the expired ones.

## Transactions & consistency

**Q: Is Redis ACID?**
Partially:
- **Atomicity and isolation:** single commands, `MULTI/EXEC` blocks and Lua scripts run atomically and in isolation.
- **Durability:** depends on the persistence settings.
- **What's missing:** there is no rollback if one command inside a transaction fails, and there is no ACID guarantee across nodes.

**Q: How do Redis transactions differ from SQL transactions?**
In Redis, `MULTI` queues the commands and `EXEC` runs them all together with no other client in between. But if one command fails at runtime, the others still run, because there is **no rollback**. `WATCH` provides optimistic locking.

**Q: What is eventual consistency?**
Replication is asynchronous, so a replica may be slightly behind the master for a short time. Eventually it receives all the updates and becomes consistent.

## Data structures

**Q: Which data structure would you use for a leaderboard? Why?**
A Sorted Set. Members stay automatically ordered by score, updates are O(log n), and `ZREVRANGE` gives the top N directly.

**Q: Difference between Set and Sorted Set?**
Both hold unique members. A Set is unordered, while a Sorted Set keeps every member ordered by a numeric score.

**Q: What is HyperLogLog?**
A probabilistic algorithm that estimates the number of unique items using at most 12 KB of memory, with about 0.81% error. It is used for unique visitor counts, where an exact count is not required.

**Q: Hash vs storing JSON in a String?**
A Hash lets you read or update one field, for example `HSET user:1 city Pune`, without rewriting the whole object, and it is memory-efficient for small objects. A JSON string must be read, changed and written back as a whole.

## Comparison & usage

**Q: When should you NOT use Redis?**
- When the data is much larger than the available RAM.
- When you need complex queries, JOINs or reports.
- When you need strict, guaranteed durability for every transaction, such as banking ledgers.

In those cases, use an RDBMS such as MySQL or PostgreSQL.

**Q: Redis vs MongoDB?**
Both are NoSQL:
- **MongoDB** is a **document** database. It is disk-based, stores JSON-like documents, and supports rich queries and indexes.
- **Redis** is an **in-memory key-value** store. It is much faster, but has simpler queries and is limited by RAM.

They are often used together.

**Q: What is Valkey?**
An open-source fork of Redis created by the Linux Foundation in 2024, after Redis changed its licence. It is backed by AWS, Google and others, and it is compatible with Redis commands.

**Q: What is cache invalidation?**
Making sure the cache doesn't serve stale data after the database changes. Common approaches are setting a TTL so data expires, deleting the cache key when the database row is updated, or writing to both at once (write-through).

---

# Cheat sheet: numbers & terms to remember

| Item | Value |
|---|---|
| Full form | REmote DIctionary Server |
| Created | 2009, Salvatore Sanfilippo (antirez), in ANSI C |
| Type | NoSQL, Key-Value, in-memory |
| Default port | 6379 |
| Protocol | RESP (REdis Serialization Protocol) |
| Latency | < 1 ms |
| Throughput | 100K+ ops/sec per node |
| Max value / key size | 512 MB |
| Cluster hash slots | 16,384 → `CRC16(key) mod 16384` |
| HyperLogLog | ≤ 12 KB, ~0.81 % error |
| Core data structures | String, List, Set, Hash, Sorted Set, Bitmap, HyperLogLog, Stream, Geo |
| Persistence | RDB (snapshot), AOF (log: always / everysec / no), Hybrid |
| HA / scaling | Replication, Sentinel (failover), Cluster (sharding) |
| Eviction policies | allkeys-lru, allkeys-lfu, volatile-ttl, random, noeviction |
| Transactions | MULTI, EXEC, DISCARD, WATCH (no rollback) |
| Model followed | BASE (Basically Available, Soft state, Eventually consistent) |
| Recent versions | Sentinel 2.8 (2013) · Cluster 3.0 (2015) · Streams 5.0 (2018) · Redis 8 (2025) |
| Fork | Valkey (Linux Foundation, 2024) |

# Glossary (if asked to define a term)

- **In-memory database:** keeps all data in RAM instead of on disk, for speed.
- **Key-value store:** stores data as unique keys mapped to values, like a dictionary or hash map.
- **Cache:** a fast, temporary copy of data kept to avoid a slower lookup.
- **Cache hit / miss:** a hit means the data was found in the cache; a miss means it was not, so it had to be fetched from the database.
- **TTL (Time To Live):** how long before a key is automatically deleted.
- **Persistence:** saving in-memory data to disk so it survives a restart.
- **Replication:** copying data from a master server to replica servers.
- **Failover:** automatically switching to a replica when the master fails.
- **Sharding:** splitting data across several servers, each holding a part.
- **Atomic:** an operation that either completes fully or not at all, with nothing else interrupting it.
- **Eviction:** removing keys to free memory when the memory limit is reached.
- **Pub/Sub:** a publish-subscribe messaging pattern, where senders publish to a channel and every subscriber receives the message.
- **ACID:** Atomicity, Consistency, Isolation, Durability. The guarantees of traditional relational databases.
- **BASE:** Basically Available, Soft state, Eventually consistent. The model most NoSQL systems follow.
