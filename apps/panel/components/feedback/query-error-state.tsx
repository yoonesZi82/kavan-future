"use client"

import { CloudOff, RefreshCw, WifiOff } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { getFriendlyErrorCopy } from "@/lib/api/error-copy"
import { isApiError } from "@/lib/api/errors"

type QueryErrorStateProps = {
  error: unknown
  onRetry?: () => void
  isRetrying?: boolean
  className?: string
  /** compact = denser strip for tickers; panel = page section */
  variant?: "panel" | "compact"
  titleOverride?: string
}

export function QueryErrorState({
  error,
  onRetry,
  isRetrying,
  className,
  variant = "panel",
  titleOverride,
}: QueryErrorStateProps) {
  const copy = getFriendlyErrorCopy(error)
  const status = isApiError(error) ? error.status : 0
  const Icon = status === 0 ? WifiOff : CloudOff
  const title = titleOverride ?? copy.title

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-loss/35 bg-loss/10 px-3 py-3 sm:px-4 dark:border-loss/40 dark:bg-loss/15",
        variant === "panel" && "min-h-14",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span
          className={cn(
            "mt-0.5 inline-flex shrink-0 items-center justify-center rounded-lg border border-loss/30 bg-loss/15",
            variant === "compact" ? "size-8" : "size-9"
          )}
        >
          <Icon
            className={cn(
              "text-loss",
              variant === "compact" ? "size-3.5" : "size-4"
            )}
            aria-hidden
          />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold tracking-tight text-loss">
              {title}
            </p>
            {copy.statusLabel ? (
              <span className="rounded-md border border-loss/25 bg-loss/10 px-1.5 py-0.5 text-[10px] font-medium text-loss/90">
                {copy.statusLabel}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-xs leading-5 text-loss/80 sm:text-[13px]">
            {copy.description}
          </p>
        </div>
      </div>

      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="ms-auto gap-1.5"
          disabled={isRetrying}
          onClick={onRetry}
        >
          <RefreshCw
            className={cn("size-3.5", isRetrying && "animate-spin")}
            aria-hidden
          />
          {isRetrying ? "در حال تلاش..." : "تلاش مجدد"}
        </Button>
      ) : null}
    </div>
  )
}
