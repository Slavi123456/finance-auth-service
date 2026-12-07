import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { sql } from "drizzle-orm";
import { createApp } from "../../src/app.js";
import { db, pool } from "../../src/db/client.js";

const app = createApp();

beforeEach(async () => {
  await db.execute(sql`TRUNCATE users, refresh_tokens CASCADE`);
});

afterAll(async () => {
  await pool.end();
});

describe("POST /auth/register", () => {
  it("creates a user", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "a@example.com", name: "Alice", password: "password123" });

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeTruthy();
  });

  it("returns 400 for an invalid email", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "not-an-email", name: "Alice", password: "password123" });

    expect(res.status).toBe(400);
  });
});

describe("GET /auth/me", () => {
  it("returns 401 without a token", async () => {
    const res = await request(app).get("/auth/me");
    expect(res.status).toBe(401);
  });

  it("returns the profile with a valid token", async () => {
    const reg = await request(app)
      .post("/auth/register")
      .send({ email: "a@example.com", name: "Alice", password: "password123" });

    const res = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${reg.body.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe("a@example.com");
  });
});
