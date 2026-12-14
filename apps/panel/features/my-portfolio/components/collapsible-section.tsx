"use client"

import { useId, useState, type ReactNode } from "react"
import { ChevronDownIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

type CollapsibleSectionProps = {
  title: string
  ariaLabel?: string
  /** Extra header content (e.g. date, cash) shown beside the button. */
  meta?: ReactNode
  defaultOpen?: boolean
  children: ReactNode
}

/**
 * Section whose content stays hidden (and unmounted, so its queries/charts do
 * not run) until the user clicks the section's button.
 */
export function CollapsibleSection({
  title,
  ariaLabel,
  meta,
  defaultOpen = false,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const contentId = useId()

  return (
    <section className="space-y-4" aria-label={ariaLabel ?? title}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen((v) => !v)}
        >
          {title}
          <ChevronDownIcon
            className={cn("size-3.5 transition-transform", open && "rotate-180")}
            aria-hidden
          />
        </Button>
        {open ? meta : null}
      </div>
      {open ? (
        <div id={contentId} className="space-y-4">
          {children}
        </div>
      ) : null}
    </section>
  )
}
