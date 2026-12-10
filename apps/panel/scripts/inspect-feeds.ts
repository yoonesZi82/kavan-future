/**
 * Dev helper: print the REAL keys of every endpoint whose columns are UNKNOWN
 * in API-Contract.md (§5.9 full tables, §6.3 full models, §6.4 pipeline).
 *
 * Run (tsx resolves the `@/` alias from tsconfig):
 *   pnpm dlx tsx scripts/inspect-feeds.ts
 * Base URL: NEXT_PUBLIC_API_BASE_URL (host only; a trailing /api is stripped).
 * TODO(backend): tighten the schemas in lib/api/schemas from this output.
 */
import { normalizeApiBase } from "../lib/api/base-url"
import { API } from "../lib/api/endpoints"

const base = normalizeApiBase(
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
)

const TARGETS: string[] = [
  ...API.market.fullTables,
  API.analysis.daily2,
  API.analysis.swing3,
  API.analysis.swing3Tether,
  ...API.analysis.pipeline,
]

function describe(data: unknown): string[] {
  if (Array.isArray(data)) {
    const first = data[0]
    return first && typeof first === "object"
      ? Object.keys(first as object)
      : [`array(${data.length})`]
  }
  return data && typeof data === "object" ? Object.keys(data as object) : []
}

async function main() {
  for (const path of TARGETS) {
    try {
      const res = await fetch(`${base}${path}`)
      const data: unknown = await res.json()
      console.log(path, res.status, describe(data).slice(0, 30))
    } catch (error) {
      console.log(path, "error", error)
    }
  }
}

void main()
