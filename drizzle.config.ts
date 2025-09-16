// drizzle.config.ts
import 'dotenv/config';

export default {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  driver: 'postgres-js',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} as const;
