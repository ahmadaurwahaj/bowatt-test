import { config } from 'dotenv';
import { DataSource } from 'typeorm';

import { getDbConfig } from './db.config';

config();

export default new DataSource({
  ...getDbConfig(),
  migrations: ['src/migrations/**/*.ts'],
});
