import express, { Application } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import apiRoutes from './routes';
import { globalErrorHandler } from './middlewares/error.middleware';

class App {
    public app: Application;

    constructor() {
        this.app = express();
        this.initializeSecurity();
        this.initializeMiddlewares();
        this.initializeRoutes();
        this.initializeErrorHandling();
    }

    private initializeSecurity() {
        // Native Helmet core headers globally
        this.app.use(helmet());

        // 100 requests / 15 minutes mapped statically against /api pathways
        const apiLimiter = rateLimit({
            windowMs: 15 * 60 * 1000, // 15 minutes
            max: 100, // Limit each IP to 100 requests per `window`
            message: 'Too many requests from this IP, please try again after 15 minutes',
            standardHeaders: true,
            legacyHeaders: false,
        });
        this.app.use('/api', apiLimiter);
    }

    private initializeMiddlewares() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
    }

    private initializeRoutes() {
        this.app.use('/api', apiRoutes);
    }

    private initializeErrorHandling() {
        this.app.use(globalErrorHandler);
    }
}

export default new App().app;
