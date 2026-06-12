import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb+srv://sirisettyvenkatesh_db_user:VnceKIhwjQt0avyW@cluster0.t7ep25t.mongodb.net/novel_threads?retryWrites=true&w=majority';
  
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('MongoDB Connected successfully.');
  } catch (err: any) {
    console.error('Database connection error:', err.message);
    process.exit(1);
  }
}
