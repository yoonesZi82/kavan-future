"use client"

import { useState } from "react"
import { Loader2, Trash2Icon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { useAuth } from "@/features/auth/AuthProvider"
import { deleteMe, updateMe } from "@/features/auth/api"
import { toApiError } from "@/lib/api/errors"
import { updateMeSchema, normalizeIranPhone } from "@/lib/api/schemas/auth"
import { getWebUrl } from "@/lib/env"

type AccountDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AccountDialog({ open, onOpenChange }: AccountDialogProps) {
  const { user, refreshUser, clearLocalSession } = useAuth()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  function handleOpenChange(next: boolean) {
    if (!next) {
      setUsername("")
      setPassword("")
      setError(null)
    }
    onOpenChange(next)
  }

  async function handleSave() {
    setError(null)
    const parsed = updateMeSchema.safeParse({
      ...(username.trim() ? { username: normalizeIranPhone(username) } : {}),
      ...(password ? { password } : {}),
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "ورودی نامعتبر است.")
      return
    }
    setSaving(true)
    try {
      const message = await updateMe(parsed.data)
      toast.success(message || "حساب به‌روزرسانی شد.")
      await refreshUser()
      handleOpenChange(false)
    } catch (e) {
      setError(toApiError(e).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteMe()
      clearLocalSession()
      // Absolute web origin (NEXT_PUBLIC_WEB_URL), not a relative "/".
      window.location.assign(`${getWebUrl()}/`)
    } catch (e) {
      setConfirmOpen(false)
      setError(toApiError(e).message)
      setDeleting(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="gap-5 sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>تنظیمات حساب</DialogTitle>
            <DialogDescription>
              کاربر فعلی: {user?.username || "—"}. هر دو فیلد اختیاری هستند.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="space-y-2">
              <Label htmlFor="account-username">ایمیل یا موبایل جدید</Label>
              <Input
                id="account-username"
                dir="ltr"
                value={username}
                onValueChange={setUsername}
                placeholder="user@example.com یا +989123456789"
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-password">رمز عبور جدید</Label>
              <Input
                id="account-password"
                type="password"
                dir="ltr"
                value={password}
                onValueChange={setPassword}
                placeholder="حداقل ۶ کاراکتر"
                autoComplete="new-password"
                disabled={saving}
              />
            </div>
          </div>

          {error ? (
            <p className="text-sm text-loss" role="alert">
              {error}
            </p>
          ) : null}

          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="destructive"
              disabled={saving || deleting}
              onClick={() => setConfirmOpen(true)}
            >
              <Trash2Icon className="size-4" aria-hidden />
              حذف حساب
            </Button>
            <Button
              type="button"
              disabled={saving || deleting || (!username.trim() && !password)}
              onClick={() => void handleSave()}
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              ذخیره تغییرات
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-sm" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>حذف دائمی حساب</DialogTitle>
            <DialogDescription>
              حساب شما برای همیشه حذف می‌شود و قابل بازگشت نیست. سابقه
              پرداخت‌ها به‌صورت ناشناس نگهداری می‌شود. ادامه می‌دهید؟
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-start">
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void handleDelete()}
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : null}
              بله، حساب حذف شود
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setConfirmOpen(false)}
            >
              انصراف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
