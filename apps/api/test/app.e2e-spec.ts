import { Test, type TestingModule } from "@nestjs/testing";
import { ValidationPipe, VersioningType } from "@nestjs/common";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module";

/**
 * Requires a reachable DATABASE_URL (see docs/development.md). Exercises the
 * two flows the brief calls out as critical: platform liveness and admin
 * login rejecting bad credentials without leaking implementation detail.
 */
describe("API (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix("api");
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/v1/health returns ok", async () => {
    const response = await request(app.getHttpServer()).get("/api/v1/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("ok");
  });

  it("POST /api/v1/auth/login rejects invalid credentials with a clean error envelope", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/v1/auth/login")
      .send({ email: "nobody@example.com", password: "wrong-password" });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
    expect(response.body.error).not.toHaveProperty("stack");
  });

  it("GET /api/v1/products is publicly accessible without a token", async () => {
    const response = await request(app.getHttpServer()).get("/api/v1/products");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("GET /api/v1/admin/products requires authentication", async () => {
    const response = await request(app.getHttpServer()).get("/api/v1/admin/products");
    expect(response.status).toBe(401);
  });
});
