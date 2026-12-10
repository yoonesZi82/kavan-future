import { describe, expect, it } from "vitest"
import {
  formatPercent,
  formatToman,
  formatUsd,
  safeText,
  truncate,
} from "./format"
import { pnlColor } from "./colors"
import { getAssetLabel } from "./asset-labels"
import { readSyncStatus } from "@/features/my-portfolio/sync"

describe("formatters", () => {
  it("formats toman without decimals", () => {
    const formatted = formatToman(1234567)
    expect(formatted).not.toContain(".")
    expect(formatted.length).toBeGreaterThan(3)
  })

  it("formats usd with 2 decimals", () => {
    expect(formatUsd(12.3)).toBe("$12.30")
  })

  it("formats percent with sign", () => {
    expect(formatPercent(15.68)).toContain("15.68")
    expect(formatPercent(15.68)).toContain("%")
  })

  it("safeText replaces empties", () => {
    expect(safeText(null)).toBe("—")
    expect(safeText(undefined)).toBe("—")
    expect(safeText("")).toBe("—")
    expect(safeText("hi")).toBe("hi")
  })

  it("truncate shortens", () => {
    expect(truncate("abcdefghij", 5).endsWith("…")).toBe(true)
  })
})

describe("colors", () => {
  it("pnlColor maps signs", () => {
    expect(pnlColor(1)).toContain("gain")
    expect(pnlColor(-1)).toContain("loss")
  })
})

describe("asset labels", () => {
  it("aliases both gold symbols", () => {
    expect(getAssetLabel("GERAM18")).toBe("طلا ۱۸ عیار")
    expect(getAssetLabel("K18_XAU")).toBe("طلا ۱۸ عیار")
    expect(getAssetLabel("XAU_18K")).toBe("طلا ۱۸ عیار")
  })
})

describe("readSyncStatus", () => {
  it("reads phase2_sync only (sync_2phase is obsolete)", () => {
    expect(readSyncStatus({ phase2_sync: true }).ok).toBe(true)
    expect(readSyncStatus({ phase2_sync: false }).ok).toBe(false)
    expect(readSyncStatus({ sync_2phase: true }).ok).toBe(false)
  })
})
