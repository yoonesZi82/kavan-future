import type { FieldError as RhfFieldError } from "react-hook-form"

/** Inline validation message under a field (react-hook-form error). */
export function FieldError({ error }: { error?: RhfFieldError }) {
  if (!error?.message) return null
  return (
    <p role="alert" className="text-xs text-loss">
      {error.message}
    </p>
  )
}
