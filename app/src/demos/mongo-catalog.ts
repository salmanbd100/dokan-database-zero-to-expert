import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017');
await client.connect();
const db = client.db('dokan');
const products = db.collection('products');
await products.deleteMany({});

// একটা প্রোডাক্টের সব তথ্য এক ডকুমেন্টে: ভ্যারিয়েন্ট, স্পেক — যা একসাথে পড়া হয়, তা একসাথে রাখা
await products.insertMany([
  {
    sku: 'PANJ-01', name: 'Aarong Cotton Panjabi', category: 'Men', price: 3200,
    variants: [{ size: 'M', color: 'white', stock: 12 }, { size: 'L', color: 'white', stock: 0 }],
    tags: ['eid', 'cotton'], rating: { avg: 4.6, count: 128 },
  },
  {
    sku: 'PH-07', name: 'Walton Phone', category: 'Phones', price: 15999,
    specs: { ram_gb: 8, storage_gb: 128, network: '5G' },
    variants: [{ color: 'black', stock: 5 }], tags: ['new'], rating: { avg: 4.1, count: 54 },
  },
  {
    sku: 'PANJ-02', name: 'Yellow Silk Panjabi', category: 'Men', price: 5400,
    variants: [{ size: 'L', color: 'gold', stock: 3 }], tags: ['eid'], rating: { avg: 4.8, count: 31 },
  },
]);

// নেস্টেড ফিল্ড আর অ্যারের ভেতরে কোয়েরি
const eidInStock = await products.find(
  { tags: 'eid', 'variants.stock': { $gt: 0 } },
  { projection: { _id: 0, sku: 1, price: 1 } },
).sort({ price: 1 }).toArray();
console.log('find:', eidInStock);

// আংশিক আপডেট: পুরো ডকুমেন্ট না পাঠিয়ে শুধু যা বদলাবে
const upd = await products.updateOne(
  { sku: 'PH-07' },
  { $inc: { 'rating.count': 1 }, $push: { tags: 'sale' }, $set: { price: 14999 } },
);
console.log('update:', { matched: upd.matchedCount, modified: upd.modifiedCount });

// ইনডেক্স
console.log('index:', await products.createIndex({ category: 1, price: -1 }));

// অ্যাগ্রিগেশন পাইপলাইন: SQL-এর WHERE → GROUP BY → ORDER BY
const byCategory = await products.aggregate([
  { $match: { price: { $gte: 1000 } } },
  { $group: { _id: '$category', items: { $sum: 1 }, totalPrice: { $sum: '$price' } } },
  { $sort: { items: -1 } },
]).toArray();
console.log('aggregate:', byCategory);
await client.close();
