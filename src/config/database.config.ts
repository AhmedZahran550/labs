import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs('database', (): TypeOrmModuleOptions => {
  const dbConfig: TypeOrmModuleOptions = {
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectTimeoutMS: 5000,
    maxQueryExecutionTime: 5000,
    synchronize: process.env.DB_SYNC ? Boolean(process.env.DB_SYNC) : false,
    logging: process.env.DB_LOGGING ? Boolean(process.env.DB_LOGGING) : false,
    entities: [`${__dirname}/../database/entities/*.entity{.ts,.js}`],
  };
  console.log(JSON.stringify(dbConfig));
  return dbConfig;
});
