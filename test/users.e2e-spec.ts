import {
  createParamDecorator,
  ExecutionContext,
  INestApplication,
} from '@nestjs/common';
import { assert } from 'console';
import * as request from 'supertest';
import { setupAfterAll, setupBeforeAll } from './setup';

export const AuthUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

describe('Cats', () => {
  let app: INestApplication;
  const accessToken =
    'eyJhbGciOiJSUzI1NiIsImtpZCI6Ijk5NjJmMDRmZWVkOTU0NWNlMjEzNGFiNTRjZWVmNTgxYWYyNGJhZmYiLCJ0eXAiOiJKV1QifQ.eyJyb2xlcyI6WyJhZG1pbiIsInVzZXIiLCJsZWFybmVyIiwiZWRpdG9yIiwidGVzdGVyIl0sImFkbWluIjp0cnVlLCJ1c2VyIjp0cnVlLCJsZWFybmVyIjp0cnVlLCJwcm9maWxlIjp7ImRpc3BsYXlOYW1lIjoiTW9oYW1lZCBJYnJhaGltIn0sImN1c3RvbWVyIjp7ImlkIjoiQmpSM1l0VTlYbk5EcTN2YW5uY0YifSwiaXNzIjoiaHR0cHM6Ly9zZWN1cmV0b2tlbi5nb29nbGUuY29tL3NpbWluZHMiLCJhdWQiOiJzaW1pbmRzIiwiYXV0aF90aW1lIjoxNjY1MTM1NjQ4LCJ1c2VyX2lkIjoiQnU0N0VuZmttQ1JFRGRCZE9pZHduc1ZKQlNvMiIsInN1YiI6IkJ1NDdFbmZrbUNSRURkQmRPaWR3bnNWSkJTbzIiLCJpYXQiOjE2NjUxMzU2NDgsImV4cCI6MTY2NTEzOTI0OCwiZW1haWwiOiJtYWx5LmVncEBnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwiZmlyZWJhc2UiOnsiaWRlbnRpdGllcyI6eyJlbWFpbCI6WyJtYWx5LmVncEBnbWFpbC5jb20iXX0sInNpZ25faW5fcHJvdmlkZXIiOiJwYXNzd29yZCJ9fQ.ec2yRnhJ4u1XWFVYAr3B0xjZQCQdrf3BpLn1lO0Oen6C4w7xEZWU0BzST5-ahpm5yjB9HgeGMZTVl2aEqABHmbPNTlm5bnjaT4y-mZIgsMocQViVKavGZAYm44zjmzbVl2UCL_vMtPu7wRv_5FK0duamCSdJOjUatsuyqWxlSclqV6AKmiyeP1WMY8UQlvWRb5Y2_Mcba9Bkl_P08L__-N6ptePYgE1seXoi0YjhvIq1z7yyJJ1HLgT05ZLuq3nX27dyg5mRTLnZZBNQT7NWYbEKdcNbxP9mRnxGQV56AXNfEGklqs4dV0UgrygRa-Qh-fevzOkPH5naDDEUzIMg7w';
  beforeAll(async () => {
    app = await setupBeforeAll();
  });
  afterAll(async () => {
    await setupAfterAll(app);
  });

  // it(`/GET users`, async () => {
  //   const res = await request(app.getHttpServer())
  //     .get('/users')
  //     .expect(200)
  //     .expect('Content-Type', /json/);
  //   expect(res.status).toEqual(200);
  //   expect(res.body.length).toBeGreaterThan(1);
  // });

  it(`/GET user by id`, async () => {
    console.log({ accessToken });
    const res = await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ` + accessToken)
      .expect(200)
      .expect('Content-Type', /json/);
    expect(res.status).toEqual(200);
    // expect(res.body.length).toBeGreaterThan(10);
  });
});
