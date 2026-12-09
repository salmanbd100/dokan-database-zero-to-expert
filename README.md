# Dokan — "Database: Zero to Expert" বইয়ের প্রজেক্ট

বাংলা ইবুক **Database: Zero to Expert** (React/Node ডেভেলপারদের জন্য ডাটাবেজ, বিগিনার থেকে এক্সপার্ট)-এর চলমান প্রজেক্ট।
Dokan একটা ছোট বাংলাদেশি ই-কমার্স ব্যাকএন্ড: ২০ হাজার ইউজার, ২ হাজার প্রোডাক্ট, ২ লাখ অর্ডার আর প্রায় ৫ লাখ অর্ডার আইটেম।
বইয়ের প্রতিটা অধ্যায় এই প্রজেক্টকে একটু করে বড় করে: স্কিমা → কোয়েরি → ইনডেক্স → ট্রানজ্যাকশন → ক্যাশ → ORM → API।

The running project for the Bangla ebook *Database: Zero to Expert*: a small e-commerce backend on PostgreSQL 18, Redis, MongoDB, Prisma 7 and Drizzle.

## ফোল্ডার

| ফোল্ডার | কী আছে | অধ্যায় |
|---|---|---|
| `db/` | `schema.sql` আর `seed.sql` (PostgreSQL 18) | ২, ৬, ১৬ |
| `sql/` | অধ্যায়ভিত্তিক কোয়েরি; `python3 run.py sql/ch07.sql` দিয়ে চালান | ২–৯, ১৭–১৮ |
| `out/` | বই লেখার সময় আসল ডাটাবেজে চালানো আউটপুট | — |
| `app/` | Node.js ডেমো (pg, ioredis, mongodb, mongoose), Express 5 API আর টেস্ট | ৮, ৯, ১১–১৩, ১৬, ১৯ |
| `orm-prisma/` | Prisma ORM 7.10.1 | ১৪ |
| `orm-drizzle/` | Drizzle ORM 0.45.4 + drizzle-kit 0.31.11 | ১৫ |

## শুরু করুন

```bash
docker compose up -d                       # PostgreSQL 18, Redis 8, MongoDB 8
psql -h localhost -U postgres -d dokan -f db/schema.sql -f db/seed.sql

cd app
cp .env.example .env                       # দরকার হলে DATABASE_URL বদলান
npm install
npm start                                  # http://localhost:3000
npm test                                   # dokan_test ডাটাবেজ লাগবে: createdb dokan_test
```

Prisma: `cd orm-prisma && cp .env.example .env && npm install && npm run generate`, তারপর `createdb dokan_orm` আর `prisma/migrations/` প্রয়োগ।
Drizzle: `cd orm-drizzle && cp .env.example .env && npm install && npm run migrate` (আগে `createdb dokan_drizzle`)।

## যাচাই

বইয়ের কোড চালানো হয়েছে ডিসেম্বর ২০২৬-এ: PostgreSQL 18.7, Node.js 22, pg 8.23.1, Express 5.3, Prisma 7.10.1, Drizzle 0.45.4, Redis 7.0 + ioredis 6.1.1।
MongoDB-র কোড চালানো হয়েছে FerretDB 1.24 (MongoDB-সামঞ্জস্যপূর্ণ) সার্ভারে, আসল MongoDB-তে না।
Prisma-র মাইগ্রেশন SQL হাতে লেখা (বই লেখার পরিবেশে `prisma migrate dev` চালানো যায়নি)।

বই: Salman Rahman · www.salmanrahman.com
