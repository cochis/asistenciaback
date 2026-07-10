import dotenv from 'dotenv';
import path from 'path';

const environment = process.env.NODE_ENV || 'development';
dotenv.config({ path: path.resolve(process.cwd(), `.env.${environment}`) });

export interface Environment {
  PORT: number;
  NODE_ENV: string;
  DB_CNNLocal: string; // <-- Cambiado aquí
  JWT_SECRET: string;
  JWT_REFRESH_SECRET: string;
  CORS_ORIGIN: string;
}

const getEnvVariable = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`[Config Error]: La variable de entorno ${key} es obligatoria.`);
  }
  return value;
};

export const env: Environment = {
  PORT: parseInt(getEnvVariable('PORT'), 10),
  NODE_ENV: getEnvVariable('NODE_ENV'),
  DB_CNNLocal: getEnvVariable('DB_CNNLocal'), // <-- Cambiado aquí
  JWT_SECRET: getEnvVariable('JWT_SECRET'),
  JWT_REFRESH_SECRET: getEnvVariable('JWT_REFRESH_SECRET'),
  CORS_ORIGIN: getEnvVariable('CORS_ORIGIN'),
};