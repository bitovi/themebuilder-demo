import type { Config } from 'drizzle-kit';

export default {
  dialect: 'sqlite',
  schema: './src/api/drizzle/schema',
  out: './src/api/drizzle/migrations',
} satisfies Config;
