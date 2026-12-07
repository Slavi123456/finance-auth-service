// tests/integration/setup.ts
import { beforeEach } from "vitest";
import { db } from "../../src/db/client.js";

// beforeEach(async () => {
//   await db.execute(`
//     TRUNCATE users, refresh_tokens CASCADE 
//   `);
// });