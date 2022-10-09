import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { setupAfterAll, setupBeforeAll } from './setup';

describe('App (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await setupBeforeAll();
  });
  afterAll(async () => {
    await setupAfterAll(app);
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect('ok');
  });
});
