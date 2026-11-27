import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { rafflesService } from '@/services/raffles.service'
import { onSocketEvent } from '@/lib/socket'
import type { NextRaffle, RaffleHistoryItem, RaffleWinnerPayload } from '@/types'

function secondsToTimeLeft(totalSeconds: number) {
  if (totalSeconds <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: Math.floor(totalSeconds % 60),
  }
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export function useClientRaffle() {
  const queryClient = useQueryClient()

  const { data: next, isLoading: nextLoading } = useQuery({
    queryKey: ['raffle', 'next'],
    queryFn: rafflesService.getNext,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: 1,
  })

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ['raffle', 'history'],
    queryFn: () => rafflesService.getHistory(1, 10),
  })

  const [secondsLeft, setSecondsLeft] = useState<number>(0)
  const hasInvalidatedRef = useRef(false)

  useEffect(() => {
    if (next?.countdown !== undefined && next?.countdown !== null) {
      setSecondsLeft(next.countdown)
      hasInvalidatedRef.current = false
    }
  }, [next?.countdown])

  useEffect(() => {
    if (secondsLeft <= 0) {
      if (!hasInvalidatedRef.current && next) {
        hasInvalidatedRef.current = true
        queryClient.invalidateQueries({ queryKey: ['raffle', 'next'] })
      }
      return
    }

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        const nextSec = prev - 1
        if (nextSec <= 0) {
          if (!hasInvalidatedRef.current) {
            hasInvalidatedRef.current = true
            queryClient.invalidateQueries({ queryKey: ['raffle', 'next'] })
          }
          return 0
        }
        return nextSec
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [secondsLeft > 0, next, queryClient])

  const timeLeft = secondsToTimeLeft(secondsLeft)

  const [celebration, setCelebration] = useState<RaffleWinnerPayload | null>(null)
  const clearCelebration = useCallback(() => setCelebration(null), [])

  useEffect(() => {
    const unsubs: (() => void)[] = []

    unsubs.push(
      onSocketEvent<RaffleWinnerPayload>('raffle:winner', (payload) => {
        setCelebration(payload)
        queryClient.invalidateQueries({ queryKey: ['raffle', 'next'] })
        queryClient.invalidateQueries({ queryKey: ['raffle', 'history'] })
      })
    )

    unsubs.push(
      onSocketEvent('raffle:updated', () => {
        queryClient.invalidateQueries({ queryKey: ['raffle', 'next'] })
      })
    )

    return () => unsubs.forEach((fn) => fn())
  }, [queryClient])

  const latestResult = useMemo<RaffleHistoryItem | null>(() => {
    const first = history?.raffles?.[0]
    if (!first || !first.spunAt) return null
    const spunTime = new Date(first.spunAt).getTime()
    if (isNaN(spunTime)) return null
    return Date.now() - spunTime <= SEVEN_DAYS_MS ? first : null
  }, [history?.raffles])

  const isLoading = nextLoading || historyLoading

  return {
    next: next ?? null,
    timeLeft,
    secondsLeft,
    history: history ?? null,
    latestResult,
    celebration,
    clearCelebration,
    isLoading,
  }
}
