import { Sequelize } from 'sequelize';
import { ENV } from '../config/env.config';

export const sequelize = new Sequelize({
    database: ENV.PG_DB,
    dialect: 'postgres',
    username: ENV.PG_USER,
    password: ENV.PG_PASS,
    host: ENV.PG_HOST,
    port: ENV.PG_PORT,
    logging: false,
});

export const connectPostgres = async () => {
    try {
        await sequelize.authenticate();

        // Setup model relationships explicitly
        const { setupAssociations } = require('../models/postgres');
        setupAssociations();

        await sequelize.sync({ alter: true });
        console.log('PostgreSQL completely synced natively.');
    } catch (error) {
        console.error('PostgreSQL Native Connection Error:', error);
        process.exit(1);
    }
};
