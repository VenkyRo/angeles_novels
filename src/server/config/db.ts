import mongoose from 'mongoose';

let cachedConnection: typeof mongoose | null = null;

export async function connectDB() {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  const uri = process.env.MONGODB_URI || 'mongodb+srv://sirisettyvenkatesh_db_user:VnceKIhwjQt0avyW@cluster0.t7ep25t.mongodb.net/novel_threads?retryWrites=true&w=majority';
  
  try {
    console.log('Connecting to MongoDB...');
    cachedConnection = await mongoose.connect(uri);
    console.log('MongoDB Connected successfully.');
    return cachedConnection;
  } catch (err: any) {
    console.error('Database connection error:', err.message);
    // In serverless environment, throw the error rather than hard crashing the node container
    throw err;
  }
}
