import mongoose from 'mongoose';
import { ENV } from '../config/env.config';

export const connectMongo = async () => {
    try {
        await mongoose.connect(ENV.MONGO_URI);
        console.log('MongoDB effectively connected natively.');
    } catch (error) {
        console.error('MongoDB Connection Error:', error);
        process.exit(1);
    }
};
