"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { useAuth } from "@/features/auth/AuthProvider"

type LogoutConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Confirm, then POST /api/auth/logout/ and redirect to login (via `logout`). */
export function LogoutConfirmDialog({
  open,
  onOpenChange,
}: LogoutConfirmDialogProps) {
  const { logout } = useAuth()
  const [loading, setLoading] = useState(false)

  async function handleConfirm() {
    setLoading(true)
    // `logout` always clears local state and redirects, even if the API fails.
    await logout()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (loading) return
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-sm" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>خروج از حساب</DialogTitle>
          <DialogDescription>
            مطمئنید که می‌خواهید از حساب کاربری خود خارج شوید؟
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-start">
          <Button
            type="button"
            variant="destructive"
            disabled={loading}
            onClick={() => void handleConfirm()}
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            بله، خارج شوم
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            انصراف
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
