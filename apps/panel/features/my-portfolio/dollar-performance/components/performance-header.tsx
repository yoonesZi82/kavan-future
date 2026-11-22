import Link from "next/link"
import { BarChart3Icon, ChevronLeftIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

export function PerformanceHeader() {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <BarChart3Icon className="size-4" aria-hidden />
        </span>
        <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-xl">
          عملکرد دلاری سبد
        </h1>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        nativeButton={false}
        className="gap-1.5 font-semibold"
        render={<Link href="/my-portfolio" />}
      >
        بازگشت به سبد من
        <ChevronLeftIcon className="size-3.5 opacity-70" aria-hidden />
      </Button>
    </div>
  )
}
