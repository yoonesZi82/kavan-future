import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "./token-store"

describe("token-store", () => {
  beforeEach(() => {
    clearAccessToken()
  })

  it("keeps access only in memory", () => {
    setAccessToken("abc")
    expect(getAccessToken()).toBe("abc")
    expect(globalThis.localStorage?.getItem?.("refresh")).toBeFalsy()
  })

  it("never writes refresh to localStorage", () => {
    const setItem = vi.fn()
    vi.stubGlobal("localStorage", {
      getItem: vi.fn(),
      setItem,
      removeItem: vi.fn(),
    })
    setAccessToken("access-only")
    expect(setItem).not.toHaveBeenCalled()
    clearAccessToken()
    expect(getAccessToken()).toBeNull()
  })
})
