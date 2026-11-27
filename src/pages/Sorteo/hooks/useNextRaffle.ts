import { useState, useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { rewardsService, type NextRaffleData } from '@/services/rewards.service'

function secondsToTimeLeft(totalSeconds: number) {
  if (totalSeconds <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: Math.floor(totalSeconds % 60),
  }
}

export function useNextRaffle() {
  const queryClient = useQueryClient()

  const { data: response, isLoading } = useQuery({
    queryKey: ['raffle', 'next'],
    queryFn: rewardsService.getNextRaffle,
    retry: 1,
    refetchInterval: 5 * 60_000,
    refetchOnWindowFocus: true,
  })

  const next = (response?.data ?? response) as NextRaffleData | undefined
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

  return {
    next,
    secondsLeft,
    timeLeft,
    isLoading,
  }
}
