import { describe, test, expect } from "bun:test";
import { api, authenticatedApi, signUpTestUser, expectStatus } from "./helpers";

describe("API Integration Tests", () => {
  let authToken: string;
  let userId: string;
  let productId: string;
  let routineId: string;
  let stepId: string;
  let skinLogId: string;

  // ===== AUTH SETUP =====
  test("Sign up test user", async () => {
    const { token, user } = await signUpTestUser();
    authToken = token;
    userId = user.id;
    expect(authToken).toBeDefined();
    expect(userId).toBeDefined();
  });

  // ===== PRODUCTS TESTS =====
  test("List all products", async () => {
    const res = await api("/api/products");
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.products).toBeDefined();
    expect(Array.isArray(data.products)).toBe(true);
    if (data.products.length > 0) {
      productId = data.products[0].id;
    }
  });

  test("List products with category filter", async () => {
    const res = await api("/api/products?category=cleanser");
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.products).toBeDefined();
  });

  test("List products with skin_type filter", async () => {
    const res = await api("/api/products?skin_type=oily");
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.products).toBeDefined();
  });

  test("Get single product by ID", async () => {
    if (!productId) {
      return;
    }
    const res = await api(`/api/products/${productId}`);
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.product).toBeDefined();
    expect(data.product.id).toBe(productId);
  });

  test("Get non-existent product returns 404", async () => {
    const res = await api("/api/products/00000000-0000-0000-0000-000000000000");
    await expectStatus(res, 404);
  });

  // ===== PRODUCTS SEARCH TESTS =====
  test("Search products with query", async () => {
    const res = await api("/api/products/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "moisturizer for dry skin",
      }),
    });
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.products).toBeDefined();
    expect(Array.isArray(data.products)).toBe(true);
    expect(data.ai_summary).toBeDefined();
    if (data.products.length > 0) {
      expect(data.products[0]).toHaveProperty("relevance_reason");
    }
  });

  test("Search products without required query field returns 400", async () => {
    const res = await api("/api/products/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    await expectStatus(res, 400);
  });

  test("Search products with empty query", async () => {
    const res = await api("/api/products/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "" }),
    });
    // Empty query could return 400 or 200 with empty results
    await expectStatus(res, 200, 400);
  });

  // ===== ROUTINES TESTS =====
  test("Create a routine", async () => {
    const res = await authenticatedApi("/api/routines", authToken, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Morning Skincare",
        time_of_day: "morning",
      }),
    });
    await expectStatus(res, 201);
    const data = await res.json();
    expect(data.routine).toBeDefined();
    expect(data.routine.name).toBe("Morning Skincare");
    expect(data.routine.time_of_day).toBe("morning");
    routineId = data.routine.id;
  });

  test("Create routine without required name field returns 400", async () => {
    const res = await authenticatedApi("/api/routines", authToken, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ time_of_day: "morning" }),
    });
    await expectStatus(res, 400);
  });

  test("Create routine without required time_of_day field returns 400", async () => {
    const res = await authenticatedApi("/api/routines", authToken, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Evening Routine" }),
    });
    await expectStatus(res, 400);
  });

  test("Create routine without auth returns 401", async () => {
    const res = await api("/api/routines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test",
        time_of_day: "morning",
      }),
    });
    await expectStatus(res, 401);
  });

  test("List user routines", async () => {
    const res = await authenticatedApi("/api/routines", authToken);
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.routines).toBeDefined();
    expect(Array.isArray(data.routines)).toBe(true);
  });

  test("Get single routine by ID", async () => {
    const res = await authenticatedApi(`/api/routines/${routineId}`, authToken);
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.routine).toBeDefined();
    expect(data.routine.id).toBe(routineId);
    expect(data.routine.steps).toBeDefined();
  });

  test("Get non-existent routine returns 404", async () => {
    const res = await authenticatedApi(
      "/api/routines/00000000-0000-0000-0000-000000000000",
      authToken
    );
    await expectStatus(res, 404);
  });

  test("Get routine without auth returns 401", async () => {
    const res = await api(`/api/routines/${routineId}`);
    await expectStatus(res, 401);
  });

  test("Update a routine", async () => {
    const res = await authenticatedApi(`/api/routines/${routineId}`, authToken, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Updated Morning Skincare",
        time_of_day: "both",
      }),
    });
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.routine).toBeDefined();
    expect(data.routine.name).toBe("Updated Morning Skincare");
  });

  test("Update non-existent routine returns 404", async () => {
    const res = await authenticatedApi(
      "/api/routines/00000000-0000-0000-0000-000000000000",
      authToken,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "New name" }),
      }
    );
    await expectStatus(res, 404);
  });

  test("Update routine without auth returns 401", async () => {
    const res = await api(`/api/routines/${routineId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Unauthorized update" }),
    });
    await expectStatus(res, 401);
  });

  // ===== ROUTINE STEPS TESTS =====
  test("Add step to routine", async () => {
    if (!productId) {
      return;
    }
    const res = await authenticatedApi(
      `/api/routines/${routineId}/steps`,
      authToken,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          step_number: 1,
          notes: "Apply generously to face",
        }),
      }
    );
    await expectStatus(res, 201);
    const data = await res.json();
    expect(data.step).toBeDefined();
    expect(data.step.step_number).toBe(1);
    stepId = data.step.id;
  });

  test("Add step without required product_id returns 400", async () => {
    const res = await authenticatedApi(
      `/api/routines/${routineId}/steps`,
      authToken,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step_number: 1 }),
      }
    );
    await expectStatus(res, 400);
  });

  test("Add step without required step_number returns 400", async () => {
    const res = await authenticatedApi(
      `/api/routines/${routineId}/steps`,
      authToken,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId || "test-product" }),
      }
    );
    await expectStatus(res, 400);
  });

  test("Add step to routine without auth returns 401", async () => {
    const res = await api(
      `/api/routines/${routineId}/steps`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId || "test-product",
          step_number: 1,
        }),
      }
    );
    await expectStatus(res, 401);
  });

  test("Add step to non-existent routine returns 404", async () => {
    const res = await authenticatedApi(
      "/api/routines/00000000-0000-0000-0000-000000000000/steps",
      authToken,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId || "test-product",
          step_number: 1,
        }),
      }
    );
    await expectStatus(res, 404);
  });

  test("Update routine step", async () => {
    if (!stepId) {
      return;
    }
    const res = await authenticatedApi(
      `/api/routines/${routineId}/steps/${stepId}`,
      authToken,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step_number: 2,
          notes: "Apply in circular motions",
        }),
      }
    );
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.step).toBeDefined();
  });

  test("Update routine step without auth returns 401", async () => {
    if (!stepId) {
      return;
    }
    const res = await api(
      `/api/routines/${routineId}/steps/${stepId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step_number: 3 }),
      }
    );
    await expectStatus(res, 401);
  });

  test("Update non-existent step returns 404", async () => {
    const res = await authenticatedApi(
      `/api/routines/${routineId}/steps/00000000-0000-0000-0000-000000000000`,
      authToken,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step_number: 1 }),
      }
    );
    await expectStatus(res, 404);
  });

  test("Delete routine step", async () => {
    if (!stepId) {
      return;
    }
    const res = await authenticatedApi(
      `/api/routines/${routineId}/steps/${stepId}`,
      authToken,
      {
        method: "DELETE",
      }
    );
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.success).toBe(true);
  });

  test("Delete routine step without auth returns 401", async () => {
    if (!stepId) {
      return;
    }
    const res = await api(
      `/api/routines/${routineId}/steps/${stepId}`,
      {
        method: "DELETE",
      }
    );
    await expectStatus(res, 401);
  });

  test("Delete non-existent step returns 404", async () => {
    const res = await authenticatedApi(
      `/api/routines/${routineId}/steps/00000000-0000-0000-0000-000000000000`,
      authToken,
      {
        method: "DELETE",
      }
    );
    await expectStatus(res, 404);
  });

  // ===== SKIN LOGS TESTS =====
  test("Create a skin log", async () => {
    const res = await authenticatedApi("/api/skin-logs", authToken, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: "2026-03-17",
        skin_condition: "good",
        notes: "Skin looks clear today",
        completed_morning: true,
        completed_evening: false,
      }),
    });
    await expectStatus(res, 201);
    const data = await res.json();
    expect(data.log).toBeDefined();
    expect(data.log.skin_condition).toBe("good");
    skinLogId = data.log.id;
  });

  test("Create skin log without required date field returns 400", async () => {
    const res = await authenticatedApi("/api/skin-logs", authToken, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skin_condition: "good" }),
    });
    await expectStatus(res, 400);
  });

  test("Create skin log without required skin_condition field returns 400", async () => {
    const res = await authenticatedApi("/api/skin-logs", authToken, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: "2026-03-17" }),
    });
    await expectStatus(res, 400);
  });

  test("Create skin log without auth returns 401", async () => {
    const res = await api("/api/skin-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: "2026-03-17",
        skin_condition: "good",
      }),
    });
    await expectStatus(res, 401);
  });

  test("List user skin logs", async () => {
    const res = await authenticatedApi("/api/skin-logs", authToken);
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.logs).toBeDefined();
    expect(Array.isArray(data.logs)).toBe(true);
  });

  test("List skin logs with limit parameter", async () => {
    const res = await authenticatedApi("/api/skin-logs?limit=10", authToken);
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.logs).toBeDefined();
  });

  test("List skin logs without auth returns 401", async () => {
    const res = await api("/api/skin-logs");
    await expectStatus(res, 401);
  });

  test("Update a skin log", async () => {
    const res = await authenticatedApi(`/api/skin-logs/${skinLogId}`, authToken, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skin_condition: "great",
        notes: "Skin is feeling better",
        completed_evening: true,
      }),
    });
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.log).toBeDefined();
    expect(data.log.skin_condition).toBe("great");
  });

  test("Update non-existent skin log returns 404", async () => {
    const res = await authenticatedApi(
      "/api/skin-logs/00000000-0000-0000-0000-000000000000",
      authToken,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skin_condition: "good" }),
      }
    );
    await expectStatus(res, 404);
  });

  test("Update skin log without auth returns 401", async () => {
    const res = await api(`/api/skin-logs/${skinLogId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skin_condition: "bad" }),
    });
    await expectStatus(res, 401);
  });

  test("Delete skin log without auth returns 401", async () => {
    const res = await api(`/api/skin-logs/${skinLogId}`, {
      method: "DELETE",
    });
    await expectStatus(res, 401);
  });

  test("Delete a skin log", async () => {
    const res = await authenticatedApi(`/api/skin-logs/${skinLogId}`, authToken, {
      method: "DELETE",
    });
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.success).toBe(true);
  });

  test("Delete non-existent skin log returns 404", async () => {
    const res = await authenticatedApi(
      "/api/skin-logs/00000000-0000-0000-0000-000000000000",
      authToken,
      {
        method: "DELETE",
      }
    );
    await expectStatus(res, 404);
  });

  // ===== ROUTINE CLEANUP =====
  test("Delete routine without auth returns 401", async () => {
    const res = await api(`/api/routines/${routineId}`, {
      method: "DELETE",
    });
    await expectStatus(res, 401);
  });

  test("Delete routine", async () => {
    const res = await authenticatedApi(`/api/routines/${routineId}`, authToken, {
      method: "DELETE",
    });
    await expectStatus(res, 200);
    const data = await res.json();
    expect(data.success).toBe(true);
  });

  test("Get deleted routine returns 404", async () => {
    const res = await authenticatedApi(`/api/routines/${routineId}`, authToken);
    await expectStatus(res, 404);
  });

  test("Delete non-existent routine returns 404", async () => {
    const res = await authenticatedApi(
      "/api/routines/00000000-0000-0000-0000-000000000000",
      authToken,
      {
        method: "DELETE",
      }
    );
    await expectStatus(res, 404);
  });
});
