import {
  createParamDecorator,
  ExecutionContext,
  INestApplication,
} from '@nestjs/common';
import * as request from 'supertest';
import { setupAfterAll, setupBeforeAll } from './setup';

export const AuthUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

describe('Users', () => {
  let app: INestApplication;
  const accessToken = '123';
  beforeAll(async () => {
    app = await setupBeforeAll();
  });
  afterAll(async () => {
    await setupAfterAll(app);
  });

  it(`/GET user by id`, async () => {
    const res = await request(app.getHttpServer())
      .get('/users/Bu47EnfkmCREDdBdOidwnsVJBSo2')
      .set('Authorization', `Bearer ` + accessToken)
      .expect(200);
    expect(res.body.email).toEqual('maly.egp@gmail.com');
  });

  it(`/GET user by id => not found`, async () => {
    const res = await request(app.getHttpServer())
      .get('/users/1')
      .set('Authorization', `Bearer ` + accessToken)
      .expect(404);
  });
});
