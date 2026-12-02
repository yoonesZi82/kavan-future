import { beforeEach, describe, expect, it, vi } from "vitest"

const axiosPost = vi.fn()
const axiosCreate = vi.fn(() => {
  const instance = {
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
    request: vi.fn(),
    defaults: {},
  }
  return instance
})

vi.mock("axios", () => ({
  default: {
    create: axiosCreate,
    post: axiosPost,
  },
}))

describe("refresh single-flight contract", () => {
  beforeEach(() => {
    vi.resetModules()
    axiosPost.mockReset()
  })

  it("refreshAccessToken uses withCredentials and no refresh body token", async () => {
    axiosPost.mockResolvedValue({ data: { access: "new-access" } })
    const { refreshAccessToken } = await import("./client")
    const { getAccessToken } = await import("./token-store")

    const [a, b] = await Promise.all([
      refreshAccessToken(),
      refreshAccessToken(),
    ])

    expect(a).toBe("new-access")
    expect(b).toBe("new-access")
    expect(axiosPost).toHaveBeenCalledTimes(1)
    expect(axiosPost.mock.calls[0]?.[0]).toBe("/api/auth/session/refresh")
    expect(axiosPost.mock.calls[0]?.[2]).toMatchObject({
      withCredentials: true,
    })
    expect(getAccessToken()).toBe("new-access")
  })

  it("failed refresh clears access", async () => {
    axiosPost.mockRejectedValue(new Error("nope"))
    const { refreshAccessToken } = await import("./client")
    const { setAccessToken, getAccessToken } = await import("./token-store")
    setAccessToken("old")
    const result = await refreshAccessToken()
    expect(result).toBeNull()
    expect(getAccessToken()).toBeNull()
  })
})
