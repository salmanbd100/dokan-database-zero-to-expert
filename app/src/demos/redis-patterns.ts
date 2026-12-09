import { redis } from '../db/redis.js';

// ১) রেট লিমিট: প্রতি IP মিনিটে ৫টা রিকোয়েস্ট (fixed window)
async function allow(ip: string) {
  const key = `rl:${ip}:${Math.floor(Date.now() / 60_000)}`;
  const [[, count]] = (await redis.multi().incr(key).expire(key, 60).exec()) as [[null, number]];
  return count <= 5;
}
const results = [];
for (let i = 0; i < 7; i++) results.push(await allow('203.0.113.9'));
console.log('rate limit:', results.join(' '));

// ২) লিডারবোর্ড: Sorted Set — সবচেয়ে বেশি বিক্রি হওয়া প্রোডাক্ট
await redis.del('top:products');
await redis.zincrby('top:products', 3, 'Walton Phone');
await redis.zincrby('top:products', 5, 'Aarong Panjabi');
await redis.zincrby('top:products', 4, 'Walton Phone');
console.log('top:', await redis.zrevrange('top:products', 0, 2, 'WITHSCORES'));

// ৩) সেশন: Hash + TTL
await redis.hset('session:abc123', { userId: '42', role: 'customer' });
await redis.expire('session:abc123', 1800);
console.log('session:', await redis.hgetall('session:abc123'));

// ৪) ডিস্ট্রিবিউটেড লক (সরল রূপ): SET NX EX
const a = await redis.set('lock:order:99', 'worker-1', 'EX', 10, 'NX');
const b = await redis.set('lock:order:99', 'worker-2', 'EX', 10, 'NX');
console.log('lock:', { worker1: a, worker2: b });
redis.disconnect();
