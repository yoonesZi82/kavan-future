"use client"

/**
 * Legacy entry — use AddTransactionModal / TransactionModal + PricePerUnitField.
 * Kept as a thin wrapper so older imports keep working.
 */
import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { AddTransactionModal } from "./transaction-modal"

export function CreateTransactionForm() {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <Button type="button" onClick={() => setOpen(true)}>
        ثبت معامله
      </Button>
      <AddTransactionModal open={open} onOpenChange={setOpen} />
    </div>
  )
}
