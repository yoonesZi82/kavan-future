"use client"

import type { AvailableAsset } from "../types"

type Props = {
  assets: AvailableAsset[]
  value: string
  onChange: (symbol: string) => void
  disabled?: boolean
}

export function AssetSelect({ assets, value, onChange, disabled }: Props) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground whitespace-nowrap">مقایسه با</span>
      <select
        className="h-9 min-w-[10rem] rounded-md border bg-background px-2"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-label="دارایی مقایسه"
      >
        <option value="none">بدون مقایسه</option>
        {assets.map((a) => (
          <option key={a.symbol} value={a.symbol}>
            {a.name || a.symbol}
          </option>
        ))}
      </select>
    </label>
  )
}
