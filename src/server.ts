import app from './app';
import { ENV } from './config/env.config';
import { connectPostgres } from './databases/postgres.db';
import { connectMongo } from './databases/mongo.db';

const startServer = async () => {
    try {
        // Connect to both securely on boot
        await Promise.all([connectPostgres(), connectMongo()]);

        app.listen(ENV.PORT, () => {
            console.log(`Server is running natively on port ${ENV.PORT} in ${ENV.NODE_ENV} mode.`);
        });
    } catch (error) {
        console.error('Failed to start server securely:', error);
        process.exit(1);
    }
};

startServer();
