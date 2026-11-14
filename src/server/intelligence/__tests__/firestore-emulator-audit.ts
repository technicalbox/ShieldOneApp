import http from "node:http";

interface TestResult {
  name: string;
  expectedStatus: number;
  actualStatus: number;
  passed: boolean;
  details?: string;
}

const PORT = 8085;
const PROJECT_ID = "demo-shieldone";

function b64url(obj: any): string {
  return Buffer.from(JSON.stringify(obj)).toString("base64url");
}

function makeToken(uid: string, claims: Record<string, any> = {}): string {
  const header = { alg: "none", typ: "JWT" };
  const payload = {
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    auth_time: Math.floor(Date.now() / 1000),
    user_id: uid,
    sub: uid,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...claims,
  };
  return `${b64url(header)}.${b64url(payload)}.`;
}

function requestFirestore(
  path: string,
  method: string = "GET",
  token: string | null = null,
  body: any = null
): Promise<{ status: number; data: any }> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    let bodyStr: string | null = null;
    if (body !== null) {
      bodyStr = typeof body === "string" ? body : JSON.stringify(body);
      headers["Content-Type"] = "application/json";
      headers["Content-Length"] = String(Buffer.byteLength(bodyStr));
    }

    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: PORT,
        path: `/v1/projects/${PROJECT_ID}/databases/(default)/documents${path}`,
        method,
        headers,
      },
      (res) => {
        let respData = "";
        res.on("data", (chunk) => (respData += chunk));
        res.on("end", () => {
          let parsed: any = respData;
          try {
            parsed = JSON.parse(respData);
          } catch {
            // Keep raw string
          }
          resolve({ status: res.statusCode || 0, data: parsed });
        });
      }
    );

    req.on("error", (err) => reject(err));
    if (bodyStr) {
      req.write(bodyStr);
    }
    req.end();
  });
}

export async function runFirestoreEmulatorAudit(): Promise<{
  allPassed: boolean;
  results: TestResult[];
}> {
  const results: TestResult[] = [];
  const clientToken = makeToken("regular_client_user");
  const adminToken = makeToken("shieldone_admin", { admin: true });

  async function assertCase(
    name: string,
    action: () => Promise<{ status: number; data: any }>,
    expectedStatus: number
  ) {
    try {
      const res = await action();
      const passed = res.status === expectedStatus;
      results.push({
        name,
        expectedStatus,
        actualStatus: res.status,
        passed,
        details: passed ? undefined : JSON.stringify(res.data),
      });
      console.log(`  ${passed ? "✓" : "✗"} [${res.status}] ${name}`);
    } catch (err: any) {
      results.push({
        name,
        expectedStatus,
        actualStatus: -1,
        passed: false,
        details: err?.message || String(err),
      });
      console.log(`  ✗ [ERR] ${name}: ${err?.message}`);
    }
  }

  console.log("\n=== 1. UNAUTHORIZED CLIENT WRITES (EXPECT 403) ===");
  await assertCase("Client cannot write feed_registry", () =>
    requestFirestore(
      "/feed_registry/urlhaus",
      "PATCH",
      clientToken,
      { fields: { name: { stringValue: "Hacked" } } }
    ), 403
  );

  await assertCase("Client cannot write feed_locks", () =>
    requestFirestore(
      "/feed_locks/urlhaus",
      "PATCH",
      clientToken,
      { fields: { lock_generation: { integerValue: "99" } } }
    ), 403
  );

  await assertCase("Client cannot write feed_checkpoints", () =>
    requestFirestore(
      "/feed_checkpoints/urlhaus",
      "PATCH",
      clientToken,
      { fields: { last_processed_line: { integerValue: "100" } } }
    ), 403
  );

  await assertCase("Client cannot write feed_snapshots", () =>
    requestFirestore(
      "/feed_snapshots/test_snap",
      "PATCH",
      clientToken,
      { fields: { status: { stringValue: "promoted" } } }
    ), 403
  );

  await assertCase("Client cannot write staged_records subcollection", () =>
    requestFirestore(
      "/feed_snapshots/test_snap/staged_records/rec1",
      "PATCH",
      clientToken,
      { fields: { raw_indicator: { stringValue: "bad" } } }
    ), 403
  );

  await assertCase("Client cannot write threat_indicators", () =>
    requestFirestore(
      "/threat_indicators/ind1",
      "PATCH",
      clientToken,
      { fields: { lookup_value: { stringValue: "bad" } } }
    ), 403
  );

  await assertCase("Client cannot write indicator_observations", () =>
    requestFirestore(
      "/indicator_observations/obs1",
      "PATCH",
      clientToken,
      { fields: { raw_snippet: { stringValue: "bad" } } }
    ), 403
  );

  await assertCase("Client cannot write vulnerability_catalog", () =>
    requestFirestore(
      "/vulnerability_catalog/CVE-2023-34362",
      "PATCH",
      clientToken,
      { fields: { product: { stringValue: "bad" } } }
    ), 403
  );

  console.log("\n=== 2. UNAUTHORIZED CLIENT READS (STAGING & PRIVATE METADATA) ===");
  await assertCase("Client cannot read feed_locks", () =>
    requestFirestore("/feed_locks/urlhaus", "GET", clientToken), 403
  );

  await assertCase("Client cannot read feed_checkpoints", () =>
    requestFirestore("/feed_checkpoints/urlhaus", "GET", clientToken), 403
  );

  await assertCase("Client cannot read feed_snapshots", () =>
    requestFirestore("/feed_snapshots/test_snap", "GET", clientToken), 403
  );

  await assertCase("Client cannot read staged_records subcollection", () =>
    requestFirestore("/feed_snapshots/test_snap/staged_records/rec1", "GET", clientToken), 403
  );

  await assertCase("Client cannot read indicator_observations (private metadata)", () =>
    requestFirestore("/indicator_observations/obs1", "GET", clientToken), 403
  );

  console.log("\n=== 3. AUTHORIZED ACTIVE-SNAPSHOT SECURITY & DYNAMIC PROMOTION ===");
  // Step 1: Admin registers feed_registry/urlhaus pointing to snapshot 'promoted_snap_001'
  await requestFirestore(
    "/feed_registry/urlhaus",
    "PATCH",
    adminToken,
    {
      fields: {
        name: { stringValue: "abuse.ch URLhaus" },
        active_snapshot_id: { stringValue: "promoted_snap_001" },
      },
    }
  );

  // Step 2: Materialize indicator belonging to active snapshot
  await requestFirestore(
    "/threat_indicators/active_ind_001",
    "PATCH",
    adminToken,
    {
      fields: {
        feed_id: { stringValue: "urlhaus" },
        snapshot_id: { stringValue: "promoted_snap_001" },
        lookup_value: { stringValue: "https://malware.example/active.exe" },
        confidence_score: { integerValue: "95" },
        indicator_type: { stringValue: "url" },
        expires_at: { stringValue: "2026-12-01T00:00:00Z" },
      },
    }
  );

  // Step 3: Materialize indicator belonging to prepared but UNPROMOTED snapshot
  await requestFirestore(
    "/threat_indicators/unpromoted_ind_002",
    "PATCH",
    adminToken,
    {
      fields: {
        feed_id: { stringValue: "urlhaus" },
        snapshot_id: { stringValue: "unpromoted_snap_002" },
        lookup_value: { stringValue: "https://malware.example/staged.exe" },
        confidence_score: { integerValue: "90" },
        indicator_type: { stringValue: "url" },
        expires_at: { stringValue: "2026-12-01T00:00:00Z" },
      },
    }
  );

  // Step 4: Test that client CAN read active snapshot record
  await assertCase("Client CAN read active snapshot indicator", () =>
    requestFirestore("/threat_indicators/active_ind_001", "GET", clientToken), 200
  );

  // Step 5: Test that client CANNOT read unpromoted snapshot record
  await assertCase("Client CANNOT read unpromoted snapshot indicator (returns 403)", () =>
    requestFirestore("/threat_indicators/unpromoted_ind_002", "GET", clientToken), 403
  );

  // Step 6: Test that client collection query for active snapshot succeeds
  await assertCase("Client query for active snapshot records succeeds (200)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      clientToken,
      {
        structuredQuery: {
          from: [{ collectionId: "threat_indicators" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                { fieldFilter: { field: { fieldPath: "feed_id" }, op: "EQUAL", value: { stringValue: "urlhaus" } } },
                { fieldFilter: { field: { fieldPath: "snapshot_id" }, op: "EQUAL", value: { stringValue: "promoted_snap_001" } } },
              ],
            },
          },
        },
      }
    ), 200
  );

  // Step 7: Test that client collection query for unpromoted snapshot is REJECTED (403)
  await assertCase("Client query for unpromoted snapshot records is REJECTED (returns 403)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      clientToken,
      {
        structuredQuery: {
          from: [{ collectionId: "threat_indicators" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                { fieldFilter: { field: { fieldPath: "feed_id" }, op: "EQUAL", value: { stringValue: "urlhaus" } } },
                { fieldFilter: { field: { fieldPath: "snapshot_id" }, op: "EQUAL", value: { stringValue: "unpromoted_snap_002" } } },
              ],
            },
          },
        },
      }
    ), 403
  );

  // Step 8: Dynamic Promotion Test — Admin updates ONLY feed_registry pointer (0 indicator writes)
  await requestFirestore(
    "/feed_registry/urlhaus",
    "PATCH",
    adminToken,
    { fields: { active_snapshot_id: { stringValue: "unpromoted_snap_002" } } }
  );

  await assertCase("After promotion: unpromoted_ind_002 is NOW readable by client (200)", () =>
    requestFirestore("/threat_indicators/unpromoted_ind_002", "GET", clientToken), 200
  );

  await assertCase("After promotion: old active_ind_001 is NOW blocked for client (403)", () =>
    requestFirestore("/threat_indicators/active_ind_001", "GET", clientToken), 403
  );

  // Step 9: Rollback / Failed Promotion Test — Revert pointer to 'promoted_snap_001'
  await requestFirestore(
    "/feed_registry/urlhaus",
    "PATCH",
    adminToken,
    { fields: { active_snapshot_id: { stringValue: "promoted_snap_001" } } }
  );

  await assertCase("Failed promotion rollback: active_ind_001 is immediately accessible again (200)", () =>
    requestFirestore("/threat_indicators/active_ind_001", "GET", clientToken), 200
  );

  await assertCase("Failed promotion rollback: unpromoted_ind_002 is blocked again (403)", () =>
    requestFirestore("/threat_indicators/unpromoted_ind_002", "GET", clientToken), 403
  );

  console.log("\n=== 4. VULNERABILITY CATALOG READ PERMISSIONS ===");
  // Setup CVE record as Admin
  await requestFirestore(
    "/vulnerability_catalog/CVE-2023-34362",
    "PATCH",
    adminToken,
    {
      fields: {
        cve_id: { stringValue: "CVE-2023-34362" },
        vendor_project: { stringValue: "Progress" },
        product: { stringValue: "MOVEit Transfer" },
      },
    }
  );

  await assertCase("Client CAN read vulnerability catalog record", () =>
    requestFirestore("/vulnerability_catalog/CVE-2023-34362", "GET", clientToken), 200
  );

  await assertCase("Unauthenticated request cannot read vulnerability catalog", () =>
    requestFirestore("/vulnerability_catalog/CVE-2023-34362", "GET", null), 403
  );

  console.log("\n=== 5. ADMIN FULL ACCESS BEHAVIOR ===");
  await assertCase("Admin can write feed_registry", () =>
    requestFirestore(
      "/feed_registry/urlhaus",
      "PATCH",
      adminToken,
      { fields: { name: { stringValue: "abuse.ch URLhaus" }, active_snapshot_id: { stringValue: "promoted_snap_001" } } }
    ), 200
  );

  // Setup feed_locks and staged_records documents as Admin first
  await requestFirestore(
    "/feed_locks/urlhaus",
    "PATCH",
    adminToken,
    { fields: { lock_generation: { integerValue: "1" }, locked_by: { stringValue: "worker-1" } } }
  );

  await requestFirestore(
    "/feed_snapshots/test_snap/staged_records/rec1",
    "PATCH",
    adminToken,
    { fields: { raw_indicator: { stringValue: "https://example.com/test.exe" } } }
  );

  await assertCase("Admin can read feed_locks", () =>
    requestFirestore("/feed_locks/urlhaus", "GET", adminToken), 200
  );

  await assertCase("Admin can read staged_records", () =>
    requestFirestore("/feed_snapshots/test_snap/staged_records/rec1", "GET", adminToken), 200
  );

  console.log("\n=== 6. COMPOSITE INDEXES VALIDATION VIA STRUCTURED QUERIES ===");
  // Query 1: threat_indicators by feed_id == 'x' AND snapshot_id == 'y' ORDER BY confidence_score DESC
  await assertCase("Composite Index: threat_indicators (feed_id, snapshot_id, confidence_score)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      adminToken,
      {
        structuredQuery: {
          from: [{ collectionId: "threat_indicators" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                {
                  fieldFilter: {
                    field: { fieldPath: "feed_id" },
                    op: "EQUAL",
                    value: { stringValue: "urlhaus" },
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: "snapshot_id" },
                    op: "EQUAL",
                    value: { stringValue: "promoted_snap_001" },
                  },
                },
              ],
            },
          },
          orderBy: [
            {
              field: { fieldPath: "confidence_score" },
              direction: "DESCENDING",
            },
          ],
        },
      }
    ), 200
  );

  // Query 2: threat_indicators by snapshot_id == 'x' ORDER BY confidence_score DESC (Bundle compiler)
  await assertCase("Composite Index: threat_indicators (snapshot_id, confidence_score)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      adminToken,
      {
        structuredQuery: {
          from: [{ collectionId: "threat_indicators" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "snapshot_id" },
              op: "EQUAL",
              value: { stringValue: "promoted_snap_001" },
            },
          },
          orderBy: [
            {
              field: { fieldPath: "confidence_score" },
              direction: "DESCENDING",
            },
          ],
        },
      }
    ), 200
  );

  // Query 3: threat_indicators by snapshot_id == 'x' AND indicator_type == 'y' ORDER BY expires_at DESC (TTL check)
  await assertCase("Composite Index: threat_indicators (snapshot_id, indicator_type, expires_at)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      adminToken,
      {
        structuredQuery: {
          from: [{ collectionId: "threat_indicators" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                {
                  fieldFilter: {
                    field: { fieldPath: "snapshot_id" },
                    op: "EQUAL",
                    value: { stringValue: "promoted_snap_001" },
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: "indicator_type" },
                    op: "EQUAL",
                    value: { stringValue: "url" },
                  },
                },
              ],
            },
          },
          orderBy: [
            {
              field: { fieldPath: "expires_at" },
              direction: "DESCENDING",
            },
          ],
        },
      }
    ), 200
  );

  // Query 4: indicator_observations by indicator_id == 'x' ORDER BY observed_at DESC (Lineage audit)
  await assertCase("Composite Index: indicator_observations (indicator_id, observed_at)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      adminToken,
      {
        structuredQuery: {
          from: [{ collectionId: "indicator_observations" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "indicator_id" },
              op: "EQUAL",
              value: { stringValue: "ind_001" },
            },
          },
          orderBy: [
            {
              field: { fieldPath: "observed_at" },
              direction: "DESCENDING",
            },
          ],
        },
      }
    ), 200
  );

  // Query 5: indicator_observations by feed_id == 'urlhaus' ORDER BY observed_at DESC
  await assertCase("Composite Index: indicator_observations (feed_id, observed_at)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      adminToken,
      {
        structuredQuery: {
          from: [{ collectionId: "indicator_observations" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "feed_id" },
              op: "EQUAL",
              value: { stringValue: "urlhaus" },
            },
          },
          orderBy: [
            {
              field: { fieldPath: "observed_at" },
              direction: "DESCENDING",
            },
          ],
        },
      }
    ), 200
  );

  // Query 6: indicator_observations by indicator_id == 'x' AND feed_id == 'y' ORDER BY observed_at DESC
  await assertCase("Composite Index: indicator_observations (indicator_id, feed_id, observed_at)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      adminToken,
      {
        structuredQuery: {
          from: [{ collectionId: "indicator_observations" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                {
                  fieldFilter: {
                    field: { fieldPath: "indicator_id" },
                    op: "EQUAL",
                    value: { stringValue: "ind_001" },
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: "feed_id" },
                    op: "EQUAL",
                    value: { stringValue: "urlhaus" },
                  },
                },
              ],
            },
          },
          orderBy: [
            {
              field: { fieldPath: "observed_at" },
              direction: "DESCENDING",
            },
          ],
        },
      }
    ), 200
  );

  // Query 7: feed_snapshots by feed_id == 'urlhaus' ORDER BY created_at DESC (Snapshot timeline)
  await assertCase("Composite Index: feed_snapshots (feed_id, created_at)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      adminToken,
      {
        structuredQuery: {
          from: [{ collectionId: "feed_snapshots" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "feed_id" },
              op: "EQUAL",
              value: { stringValue: "urlhaus" },
            },
          },
          orderBy: [
            {
              field: { fieldPath: "created_at" },
              direction: "DESCENDING",
            },
          ],
        },
      }
    ), 200
  );

  // Query 8: feed_snapshots by feed_id == 'urlhaus' AND status == 'promoted' ORDER BY created_at DESC
  await assertCase("Composite Index: feed_snapshots (feed_id, status, created_at)", () =>
    requestFirestore(
      ":runQuery",
      "POST",
      adminToken,
      {
        structuredQuery: {
          from: [{ collectionId: "feed_snapshots" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                {
                  fieldFilter: {
                    field: { fieldPath: "feed_id" },
                    op: "EQUAL",
                    value: { stringValue: "urlhaus" },
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: "status" },
                    op: "EQUAL",
                    value: { stringValue: "promoted" },
                  },
                },
              ],
            },
          },
          orderBy: [
            {
              field: { fieldPath: "created_at" },
              direction: "DESCENDING",
            },
          ],
        },
      }
    ), 200
  );

  const allPassed = results.every((r) => r.passed);
  console.log(`\nEmulator Security Rules Audit: ${allPassed ? "ALL PASSED" : "SOME FAILED"}`);
  console.log(`Summary: ${results.filter((r) => r.passed).length}/${results.length} tests passed.\n`);

  return { allPassed, results };
}

runFirestoreEmulatorAudit()
  .then(({ allPassed }) => {
    process.exit(allPassed ? 0 : 1);
  })
  .catch((err) => {
    console.error("Emulator test failed:", err);
    process.exit(1);
  });
