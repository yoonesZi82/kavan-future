import { FlaskConicalIcon } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

/**
 * Marks a UI region whose numbers are placeholders because the backend has no
 * API for it yet. Remove the badge (and the fake source) once real data exists.
 */
export function FakeDataBadge({ className }: { className?: string }) {
  return (
    <span
      title="داده نمایشی است؛ هنوز API برای این بخش وجود ندارد"
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-violet-500/50 bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-300",
        className
      )}
    >
      <FlaskConicalIcon className="size-2.5" aria-hidden />
      نمونه
    </span>
  )
}
