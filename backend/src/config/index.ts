import * as dotenv from 'dotenv';

// Load environment variables FIRST, before accessing process.env
dotenv.config();

/**
 * Application Configuration
 * 
 * Centralized configuration management for environment variables
 */

export const config = {
    // Server
    port: parseInt(process.env.PORT || '3000'),
    nodeEnv: process.env.NODE_ENV || 'development',

    // Logging
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        dir: process.env.LOG_DIR || 'logs',
    },

    // JWT
    jwt: {
        secret: process.env.JWT_SECRET || 'your-secret-key',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },

    // Database
    database: {
        url: process.env.DATABASE_URL || '',
    },

    // Frontend
    frontend: {
        url: process.env.FRONTEND_URL || 'http://localhost:3001',
    },
} as const;

/**
 * Validate required environment variables
 */
export const validateConfig = (): void => {
    const required = [
        'DATABASE_URL',
        'JWT_SECRET',
    ];

    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variables: ${missing.join(', ')}`
        );
    }
};
