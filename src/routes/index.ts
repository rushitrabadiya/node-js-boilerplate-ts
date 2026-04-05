import fs from 'fs';
import path from 'path';
import { Router } from 'express';

const router = Router();
const routesDir = path.join(__dirname);

const loadRoutes = (dir: string, prefix = '') => {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            loadRoutes(fullPath, `${prefix}/${file}`);
        } else if (file.endsWith('.routes.ts') || file.endsWith('.routes.js')) {
            const routePath = `${prefix}/${file.replace(/\.routes\.(ts|js)$/, '')}`;
            const routeModule = require(fullPath).default;
            if (routeModule) {
                router.use(routePath, routeModule);
            }
        }
    }
};

loadRoutes(routesDir);

export default router;
