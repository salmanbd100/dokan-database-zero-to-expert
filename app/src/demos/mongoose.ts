import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  productSku: { type: String, required: true, index: true },
  userId: { type: Number, required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  body: String,
}, { timestamps: true });

const Review = mongoose.model('Review', reviewSchema);

await mongoose.connect(process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017/dokan');
await Review.deleteMany({});
const r = await Review.create({ productSku: 'PH-07', userId: 42, rating: 5, body: 'দারুণ!' });
console.log('saved:', r.rating, r.createdAt instanceof Date);

try {
  await Review.create({ productSku: 'PH-07', userId: 7, rating: 9 });
} catch (e: any) {
  console.log(e.name + ':', e.errors.rating.message);
}
const list = await Review.find({ productSku: 'PH-07' }).select('rating body -_id').lean();
console.log('lean:', list);
await mongoose.disconnect();
