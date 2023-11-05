import { CacheModuleOptions } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';

const isRedisEnabled = process.env.CACHE_STORE === 'redis';
const cacheFactory = async (): Promise<CacheModuleOptions> => {
  if (isRedisEnabled) {
    return {
      store: (await redisStore({
        socket: {
          host: process.env.STORE_HOST,
          port: parseInt(process.env.STORE_PORT),
        },
        ttl: 3600, // ttl in sec (1 hour)
      })) as any,
    };
  } else {
    // Configure in-memory cache
    return {
      store: 'memory',
      ttl: 1000 *60*60, // ttl in millSec  (1h)
    };
  }
};

export const cacheAsyncOptions = {
  isGlobal: true,
  useFactory: cacheFactory,
};
