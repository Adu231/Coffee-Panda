import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/coffee_panda_cafe';
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB] Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`[MongoDB Warning] Could not connect to MongoDB instance (${error.message}).`);
    console.warn(`[MongoDB Warning] Make sure MongoDB server or Atlas URI is running. Server will run with API mock/in-memory fallback mode.`);
    return false;
  }
};
