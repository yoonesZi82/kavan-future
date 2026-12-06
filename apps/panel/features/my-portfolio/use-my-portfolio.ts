"use client"

import { useMemo } from "react"
import {
  unwrapPhase1,
  usePortfolioPhase1,
  useRefreshPhase1,
} from "@/features/my-portfolio/phase1/hooks"
import { usePortfolioPhase2 } from "@/features/my-portfolio/phase2/hooks"
import { unwrapPhase2 } from "@/features/my-portfolio/phase2/unwrap"
import type { Phase2Params } from "@/features/my-portfolio/phase2/api"
import { usePortfolioPhase3 } from "@/features/my-portfolio/phase3/hooks"
import { unwrapPhase3 } from "@/features/my-portfolio/phase3/unwrap"
import { toPhase3Period } from "@/features/my-portfolio/phase3/period"
import type { Phase3Params } from "@/features/my-portfolio/phase3/api"
import { usePortfolioPhase4 } from "@/features/my-portfolio/phase4/hooks"
import { unwrapPhase4 } from "@/features/my-portfolio/phase4/unwrap"
import { useMyPortfolioUrlState } from "./state"

export function useMyPortfolio() {
  const { state, patch } = useMyPortfolioUrlState()

  const phase2Params = useMemo<Phase2Params>(() => {
    const params: Phase2Params = {
      period: state.period,
      currency: state.currency,
    }
    if (state.period === "CUSTOM") {
      if (state.startDate) params.start_date = state.startDate
      if (state.endDate) params.end_date = state.endDate
    }
    if (state.transactionId) {
      const n = Number(state.transactionId)
      if (!Number.isNaN(n)) params.transaction_id = n
    }
    return params
  }, [state])

  const phase3Params = useMemo<Phase3Params>(() => {
    const params: Phase3Params = {
      period: toPhase3Period(state.period),
    }
    if (state.comparisonAsset && state.comparisonAsset !== "none") {
      params.comparison_asset = state.comparisonAsset
    } else {
      params.comparison_asset = "none"
    }
    return params
  }, [state.period, state.comparisonAsset])

  const liveQuery = usePortfolioPhase1()
  const historyQuery = usePortfolioPhase2(phase2Params)
  const analysisQuery = usePortfolioPhase3(phase3Params)
  const dailyQuery = usePortfolioPhase4()
  const refreshPhase1 = useRefreshPhase1()

  const live = unwrapPhase1(liveQuery.data)
  const history = unwrapPhase2(historyQuery.data)
  const analysis = unwrapPhase3(analysisQuery.data)
  const daily = unwrapPhase4(dailyQuery.data)

  return {
    url: state,
    patchUrl: patch,
    phase2Params,
    phase3Params,
    live,
    history,
    analysis,
    daily,
    liveQuery,
    historyQuery,
    analysisQuery,
    dailyQuery,
    refreshPhase1,
    isLoading:
      liveQuery.isLoading && historyQuery.isLoading && analysisQuery.isLoading,
    errors: {
      live: liveQuery.error,
      history: historyQuery.error,
      analysis: analysisQuery.error,
      daily: dailyQuery.error,
    },
  }
}
