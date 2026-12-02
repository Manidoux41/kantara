import assert from "node:assert/strict";
import test from "node:test";
import {
  apiErrorSchema,
  apiResponseSchema,
  authAccountResponseSchema,
  changePasswordRequestSchema,
  loginRequestSchema,
  publicAccountSchema,
} from "@kantara/contracts";

const account = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  login: "agent.kantara",
  name: "Agent Test",
  role: "AGENT" as const,
  agentId: "123e4567-e89b-42d3-a456-426614174001",
  active: true,
  mustChangePassword: false,
};

test("shared public account contract accepts only public account fields", () => {
  assert.deepEqual(publicAccountSchema.parse(account), account);
  assert.equal(publicAccountSchema.safeParse({
    ...account,
    passwordHash: "private",
  }).success, false);
  assert.equal(publicAccountSchema.safeParse({
    ...account,
    sessions: [],
  }).success, false);
});

test("shared login contract validates and normalizes credentials", () => {
  const parsed = loginRequestSchema.parse({
    action: "login",
    login: "AGENT.KANTARA",
    password: "fictional-test-password",
  });
  assert.equal(parsed.login, "agent.kantara");

  assert.equal(loginRequestSchema.safeParse({
    action: "login",
    login: "bad",
    password: "x",
  }).success, false);

  assert.equal(loginRequestSchema.safeParse({
    action: "login",
    login: "agent.kantara",
    password: "x",
    role: "ADMIN",
  }).success, false);
});

test("shared password change contract enforces the minimum password length", () => {
  assert.equal(changePasswordRequestSchema.safeParse({
    action: "changePassword",
    currentPassword: "temporary-password",
    password: "new-secure-password",
  }).success, true);

  assert.equal(changePasswordRequestSchema.safeParse({
    action: "changePassword",
    currentPassword: "temporary-password",
    password: "short",
  }).success, false);
});

test("shared API contracts validate success and error envelopes", () => {
  const requestId = "123e4567-e89b-42d3-a456-426614174000";
  const success = {
    data: { account },
    requestId,
  };

  assert.equal(authAccountResponseSchema.safeParse(success.data).success, true);
  assert.equal(apiResponseSchema(authAccountResponseSchema).safeParse(success).success, true);

  const failure = {
    error: {
      code: "VALIDATION_ERROR",
      message: "Invalid request parameters.",
      details: [{ path: ["login"], message: "Invalid login." }],
    },
    requestId,
  };

  assert.equal(apiErrorSchema.safeParse(failure).success, true);
  assert.equal(apiResponseSchema(authAccountResponseSchema).safeParse(failure).success, true);
});
