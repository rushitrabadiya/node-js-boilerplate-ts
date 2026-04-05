import dotenv from 'dotenv';
import Joi from 'joi';

dotenv.config();

export interface EnvConfig {
    PORT: number;
    NODE_ENV: string;
    MONGO_URI: string;
    PG_HOST: string;
    PG_PORT: number;
    PG_USER: string;
    PG_PASS: string;
    PG_DB: string;
}

const envSchema = Joi.object({
    PORT: Joi.number().default(3000),
    NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
    MONGO_URI: Joi.string().required(),
    PG_HOST: Joi.string().required(),
    PG_PORT: Joi.number().default(5432),
    PG_USER: Joi.string().required(),
    PG_PASS: Joi.string().allow('').required(), // Allowing empty password for local dev setups usually
    PG_DB: Joi.string().required()
}).unknown(true);

const { error, value } = envSchema.validate(process.env, { abortEarly: false });

if (error) {
    console.error(`Missing vital environmental configuration:
${error.details.map((x) => x.message).join('\n')}`);
    process.exit(1); // Hard-crash if vital keys are missing
}

export const ENV: EnvConfig = {
    PORT: value.PORT,
    NODE_ENV: value.NODE_ENV,
    MONGO_URI: value.MONGO_URI,
    PG_HOST: value.PG_HOST,
    PG_PORT: value.PG_PORT,
    PG_USER: value.PG_USER,
    PG_PASS: value.PG_PASS,
    PG_DB: value.PG_DB
};
