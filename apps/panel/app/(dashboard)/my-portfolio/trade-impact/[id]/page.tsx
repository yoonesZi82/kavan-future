"use client"

import { use } from "react"
import { TradeImpactModal } from "@/features/my-portfolio/trade-impact/components/trade-impact-modal"
import { useRouter } from "next/navigation"

export default function TradeImpactPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()

  return (
    <div className="p-4">
      <TradeImpactModal
        open
        transactionId={id}
        onOpenChange={(open) => {
          if (!open) router.push("/my-portfolio")
        }}
      />
    </div>
  )
}
