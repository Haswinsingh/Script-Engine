import 'dotenv/config';

export const JWT_SECRET = process.env.JWT_SECRET || 'script-engine-secret-key-cinema-ai-2026';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
