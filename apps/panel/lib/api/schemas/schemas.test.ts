import { afterEach, describe, expect, it, vi } from "vitest"
import { z } from "zod"
import { parseResponse } from "./parse"
import {
  credentialsSchema,
  normalizeIranPhone,
  usernameSchema,
} from "./auth"
import { subscriptionsResponseSchema } from "./admin"

describe("parseResponse", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  const schema = z.object({ access: z.string() })

  it("returns parsed data on success", () => {
    expect(parseResponse(schema, { access: "a" }, "t")).toEqual({ access: "a" })
  })

  it("throws in test/dev (strict)", () => {
    expect(() => parseResponse(schema, { nope: 1 }, "t")).toThrow(/api-contract/)
  })

  it("in production logs and returns raw data without throwing", () => {
    vi.stubEnv("NODE_ENV", "production")
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    const raw = { nope: 1 }
    expect(parseResponse(schema, raw, "t")).toBe(raw)
    expect(spy).toHaveBeenCalledOnce()
  })
})

describe("auth schemas", () => {
  it("accepts email or +98 phone, rejects others", () => {
    expect(usernameSchema.safeParse("user@example.com").success).toBe(true)
    expect(usernameSchema.safeParse("+989123456789").success).toBe(true)
    expect(usernameSchema.safeParse("09123456789").success).toBe(false)
    expect(usernameSchema.safeParse("plainname").success).toBe(false)
  })

  it("password needs at least 6 chars", () => {
    expect(
      credentialsSchema.safeParse({ username: "a@b.co", password: "12345" })
        .success
    ).toBe(false)
    expect(
      credentialsSchema.safeParse({ username: "a@b.co", password: "123456" })
        .success
    ).toBe(true)
  })

  it("local phone normalization is disabled by default", () => {
    expect(normalizeIranPhone("09123456789")).toBe("09123456789")
    expect(normalizeIranPhone("09123456789", true)).toBe("+989123456789")
  })
})

describe("admin schemas (contract §7)", () => {
  it("parses subscriptions", () => {
    const entry = {
      username: "u",
      role: "member",
      last_purchased_amount: 150000,
      last_invoice_date: "2026-12-09T12:00:00Z",
      last_invoice_code: "x",
    }
    expect(
      subscriptionsResponseSchema.safeParse({
        premium_plan: [entry],
        vip_plan: [],
      }).success
    ).toBe(true)
  })
})
