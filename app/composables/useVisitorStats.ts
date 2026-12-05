interface VisitStatsResponse {
  success: boolean
  todayViews?: number
  totalViews?: number
  todayDate?: string
  error?: string
}

let isMidnightTimerRegistered = false
let isInitialClientFetchStarted = false
let pendingFetch: Promise<VisitStatsResponse | undefined> | null = null

export const useVisitorStats = () => {
  // Client-only live state: keep null during SSR/prerender so stale build-time counts are never baked into static HTML
  const stats = useState<VisitStatsResponse | null>('visitor-site-stats', () => null)
  const isLoaded = computed(() => stats.value !== null)
  const status = useState<'idle' | 'pending' | 'success' | 'error'>('visitor-site-stats-status', () => 'idle')

  // Direct realtime API fetch bypassing Nuxt payload/static cache
  const fetchStats = async (): Promise<VisitStatsResponse | undefined> => {
    if (!import.meta.client) return
    if (pendingFetch) return pendingFetch

    status.value = 'pending'
    pendingFetch = $fetch<VisitStatsResponse>('/api/stats/visit', {
      headers: { 'cache-control': 'no-cache' }
    })
      .then((res) => {
        if (res && res.success) {
          stats.value = { ...res }
          status.value = 'success'
        } else {
          status.value = 'error'
        }
        return res
      })
      .catch((err) => {
        status.value = 'error'
        console.warn('[VisitorStats] Realtime sync failed:', err)
        return undefined
      })
      .finally(() => {
        pendingFetch = null
      })

    return pendingFetch
  }

  // Client lifecycle: immediate realtime fetch + midnight auto-reset + tab visibility sync
  if (import.meta.client) {
    const getKstDate = () => new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().split('T')[0]

    // 1. Trigger immediate realtime fetch once on initial client entry (no artificial delay)
    if (!isInitialClientFetchStarted) {
      isInitialClientFetchStarted = true
      fetchStats()
    }

    // 2. Register KST 00:00:02 midnight reset timer once per app lifecycle
    if (!isMidnightTimerRegistered) {
      isMidnightTimerRegistered = true

      const scheduleNextMidnight = () => {
        const now = Date.now()
        const kstOffset = 9 * 60 * 60 * 1000
        const nowKst = new Date(now + kstOffset)

        const tomorrowKst = new Date(nowKst)
        tomorrowKst.setUTCDate(tomorrowKst.getUTCDate() + 1)
        tomorrowKst.setUTCHours(0, 0, 2, 0)

        const diffMs = tomorrowKst.getTime() - nowKst.getTime()

        setTimeout(async () => {
          try {
            await fetchStats()
          } catch (e) {
            console.warn('[VisitorStats] Midnight refresh failed:', e)
          }
          scheduleNextMidnight()
        }, Math.max(diffMs, 1000))
      }

      scheduleNextMidnight()

      // 3. Re-sync when returning to tab if KST date has rolled over
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          const nowKst = getKstDate()
          if (!stats.value?.todayDate || stats.value.todayDate !== nowKst) {
            fetchStats()
          }
        }
      })
    }
  }

  return {
    stats,
    isLoaded,
    fetchStats,
    status
  }
}
