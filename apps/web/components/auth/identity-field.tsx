"use client"

import "flag-icons/css/flag-icons.min.css"

import { useId, useState } from "react"
import { Mail, Phone } from "lucide-react"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { toAsciiDigits } from "@workspace/ui/lib/jalali-date"
import { cn } from "@workspace/ui/lib/utils"

/**
 * TODO(backend): the contract only accepts `+98...` phone usernames
 * (^\+98\d{10}$). Add more dial codes here only after the backend supports them.
 * `iso` is the ISO 3166-1 alpha-2 code used by the `flag-icons` package.
 */
const COUNTRY_CODES = [{ code: "+98", iso: "ir", label: "ایران" }] as const

const NATIONAL_MAX_LENGTH = 10

type Mode = "email" | "phone"

type IdentityFieldProps = {
  /** Receives the final username: the email, or `<dial code><national digits>`. */
  onChange: (username: string) => void
  invalid?: boolean
  disabled?: boolean
}

/** `0912 345 6789` / `۰۹۱۲...` -> `9123456789` (digits only, no leading 0). */
function cleanNational(raw: string): string {
  return toAsciiDigits(raw)
    .replace(/\D/g, "")
    .replace(/^0+/, "")
    .slice(0, NATIONAL_MAX_LENGTH)
}

/** Round country flag (square `fis` variant, sized by font-size). */
function Flag({ iso, className }: { iso: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "fi fis shrink-0 rounded-full text-[1.4rem] shadow-sm ring-1 ring-black/10",
        `fi-${iso}`,
        className
      )}
    />
  )
}

export function IdentityField({
  onChange,
  invalid,
  disabled,
}: IdentityFieldProps) {
  const id = useId()
  const [mode, setMode] = useState<Mode>("email")
  const [email, setEmail] = useState("")
  const [dialCode, setDialCode] = useState<string>(COUNTRY_CODES[0].code)
  const [national, setNational] = useState("")

  function emit(next: {
    mode?: Mode
    email?: string
    dialCode?: string
    national?: string
  }) {
    const m = next.mode ?? mode
    const e = next.email ?? email
    const d = next.dialCode ?? dialCode
    const n = next.national ?? national
    onChange(m === "email" ? e.trim() : n ? `${d}${n}` : "")
  }

  return (
    <div className="flex flex-col gap-2 text-sm">
      <span className="font-medium">ایمیل یا شماره موبایل</span>

      <Tabs
        value={mode}
        onValueChange={(value) => {
          const next = value as Mode
          setMode(next)
          emit({ mode: next })
        }}
      >
        {/* Override the shared TabsList `group-data-horizontal/tabs:h-8`
            (higher specificity) so the control can actually grow. */}
        <TabsList
          className={cn(
            "grid w-full grid-cols-2 gap-1 rounded-2xl border border-border/70",
            "bg-muted/70 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]",
            "h-auto group-data-horizontal/tabs:h-14"
          )}
        >
          <TabsTrigger
            value="email"
            disabled={disabled}
            className={cn(
              "h-full gap-2 rounded-xl px-3 text-[13px] font-semibold",
              "text-muted-foreground transition-[color,background-color,box-shadow,transform]",
              "hover:bg-background/50 hover:text-foreground",
              "data-active:bg-background data-active:text-foreground",
              "data-active:shadow-sm data-active:ring-1 data-active:ring-foreground/8",
              "data-active:[&_span]:bg-gain/15 data-active:[&_span]:text-gain"
            )}
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-background/80 text-muted-foreground transition-colors">
              <Mail className="size-3.5" aria-hidden />
            </span>
            ایمیل
          </TabsTrigger>
          <TabsTrigger
            value="phone"
            disabled={disabled}
            className={cn(
              "h-full gap-2 rounded-xl px-3 text-[13px] font-semibold",
              "text-muted-foreground transition-[color,background-color,box-shadow,transform]",
              "hover:bg-background/50 hover:text-foreground",
              "data-active:bg-background data-active:text-foreground",
              "data-active:shadow-sm data-active:ring-1 data-active:ring-foreground/8",
              "data-active:[&_span]:bg-gain/15 data-active:[&_span]:text-gain"
            )}
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-background/80 text-muted-foreground transition-colors">
              <Phone className="size-3.5" aria-hidden />
            </span>
            شماره تلفن
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {mode === "email" ? (
        <span className="relative">
          <Mail className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id={`${id}-email`}
            type="text"
            dir="ltr"
            inputMode="email"
            required
            value={email}
            onValueChange={(value) => {
              setEmail(value)
              emit({ email: value })
            }}
            className="h-12 rounded-xl ps-10"
            placeholder="you@example.com"
            autoComplete="username"
            aria-invalid={invalid}
            disabled={disabled}
          />
        </span>
      ) : (
        // One bordered box: [flag +98 ⌄ | number]. dir=ltr keeps the dial-code
        // select on the LEFT of the number.
        <div
          dir="ltr"
          data-invalid={invalid ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            "flex h-12 items-stretch overflow-hidden rounded-xl border border-input bg-background shadow-xs transition-[color,box-shadow]",
            "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
            "data-[invalid]:border-destructive data-[invalid]:ring-3 data-[invalid]:ring-destructive/20",
            "data-[disabled]:opacity-50"
          )}
        >
          <Select
            value={dialCode}
            onValueChange={(value) => {
              if (typeof value !== "string") return
              setDialCode(value)
              emit({ dialCode: value })
            }}
            disabled={disabled}
          >
            <SelectTrigger
              aria-label="پیش‌شماره کشور"
              dir="ltr"
              className="h-full w-auto shrink-0 data-[size=default]:h-full gap-2 rounded-none border-0 bg-muted/50 px-3.5 py-0 text-sm font-medium shadow-none hover:bg-muted focus-visible:ring-0 dark:bg-muted/30"
            >
              <SelectValue>
                {(value: string) => {
                  const country = COUNTRY_CODES.find((c) => c.code === value)
                  return (
                    <span className="flex items-center gap-2">
                      {country ? <Flag iso={country.iso} /> : null}
                      <bdi dir="ltr" className="tabular-nums">
                        {value}
                      </bdi>
                    </span>
                  )
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              alignItemWithTrigger={false}
              // The page is RTL, so the popup's logical "end" is its physical left
              // edge, which lines it up with the trigger on the left.
              align="end"
              dir="ltr"
              className="min-w-[13rem] p-1"
            >
              {COUNTRY_CODES.map((country) => (
                <SelectItem
                  key={country.code}
                  value={country.code}
                  className="py-2 ps-2 pe-8"
                >
                  <span className="flex w-full items-center gap-2.5">
                    <Flag iso={country.iso} />
                    <span className="flex-1 text-start">{country.label}</span>
                    <bdi
                      dir="ltr"
                      className="text-xs text-muted-foreground tabular-nums"
                    >
                      {country.code}
                    </bdi>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <span aria-hidden className="my-2.5 w-px bg-border" />

          <Input
            id={`${id}-phone`}
            type="tel"
            dir="ltr"
            inputMode="numeric"
            required
            value={national}
            onValueChange={(value) => {
              const clean = cleanNational(value)
              setNational(clean)
              emit({ national: clean })
            }}
            className="h-full flex-1 rounded-none border-0 bg-transparent px-3.5 tracking-wider shadow-none focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent"
            placeholder="912 345 6789"
            autoComplete="tel-national"
            aria-invalid={invalid}
            disabled={disabled}
          />
        </div>
      )}
    </div>
  )
}
