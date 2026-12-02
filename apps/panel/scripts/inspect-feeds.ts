/**
 * Dev helper: log top-level keys of each public feed.
 * Run against a live API after setting NEXT_PUBLIC_API_BASE_URL.
 * TODO(backend): tighten FEEDS types from real responses.
 */
import { FEEDS } from "../features/market/feeds"

const base =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  "http://127.0.0.1:8000/api"

async function main() {
  for (const [key, feed] of Object.entries(FEEDS)) {
    try {
      const res = await fetch(`${base}${feed.path}`)
      const data: unknown = await res.json()
      const keys =
        data && typeof data === "object" ? Object.keys(data as object) : []
      console.log(key, res.status, keys.slice(0, 20))
    } catch (error) {
      console.log(key, "error", error)
    }
  }
}

void main()
