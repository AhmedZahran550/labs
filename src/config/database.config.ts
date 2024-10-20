import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { dataSourceOptions } from './dataSource';

export default registerAs('database', (): TypeOrmModuleOptions => {
  const dbConfig: TypeOrmModuleOptions = {...dataSourceOptions};
  return dbConfig;
});
