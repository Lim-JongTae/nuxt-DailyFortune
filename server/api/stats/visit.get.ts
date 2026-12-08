import { defineEventHandler, getHeader, getRequestIP, setHeader } from 'h3'
import prisma from '../../utils/prisma'
import { recordDailyVisit } from '../../utils/stats'

// 검색 로봇 및 크롤러 User-Agent 패턴
const BOT_USER_AGENTS = /bot|spider|crawl|slurp|google|bing|yeti|daumoa|semrush|ahrefs|facebookexternalhit|twitterbot|pinterest|curl|wget|python|postman|lighthouse/i

// 최근 5초 이내 동일 IP 동시 요청 방어 캐시 (SSR/컴포넌트 동시 호출 중복 방어)
const recentVisits = new Map<string, number>()

// IP 중복 카운트 차단 기간 (2시간)
const IP_DEDUP_WINDOW_MS = 2 * 60 * 60 * 1000
const VISIT_RATE_LIMIT_TYPE = 'visit'

export default defineEventHandler(async (event) => {
  const nowUtc = Date.now()
  const kstOffset = 9 * 60 * 60 * 1000 // KST UTC+9
  const todayKstStr = new Date(nowUtc + kstOffset).toISOString().split('T')[0] || ''

  try {
    // 캐시 방지 헤더 설정 (자정 00:00 갱신 수치 및 DB 실시간 값 보장)
    setHeader(event, 'cache-control', 'no-store, no-cache, must-revalidate')

    const userAgent = getHeader(event, 'user-agent') || ''
    const isBot = BOT_USER_AGENTS.test(userAgent)

    // 1. 검색엔진 봇/크롤러인 경우: 카운트는 올리지 않되, 날짜가 바뀌었으면 DB 일자 갱신 및 todayViews 0으로 초기화
    if (isBot) {
      let stats = await prisma.siteStats.findUnique({
        where: { id: 1 }
      })

      if (stats && stats.todayDate !== todayKstStr) {
        stats = await prisma.siteStats.update({
          where: { id: 1 },
          data: {
            todayViews: 0,
            todayDate: todayKstStr
          }
        })
        await recordDailyVisit(false)
      }

      if (!stats) {
        return {
          success: false,
          error: '자료가 없음',
          todayDate: todayKstStr
        }
      }

      return {
        success: true,
        todayViews: stats.todayViews,
        totalViews: stats.totalViews,
        todayDate: stats.todayDate
      }
    }

    // 2. 클라이언트 IP 추출 및 5초 내 동시 버스트 요청 방어
    const clientIp = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
    const now = Date.now()

    if (recentVisits.size > 500) {
      for (const [key, timestamp] of recentVisits.entries()) {
        if (now - timestamp > 5000) {
          recentVisits.delete(key)
        }
      }
    }

    const lastVisitTime = recentVisits.get(clientIp)
    const isBurstDuplicate = !!(lastVisitTime && now - lastVisitTime < 5000)

    // 3. DB(FortuneRateLimit) 기반 2시간 이내 동일 IP 접속 이력 조회
    const twoHoursAgo = new Date(now - IP_DEDUP_WINDOW_MS)
    const existingIpVisit = await prisma.fortuneRateLimit.findFirst({
      where: {
        ip: clientIp,
        type: VISIT_RATE_LIMIT_TYPE,
        createdAt: {
          gte: twoHoursAgo
        }
      },
      select: { id: true }
    })

    // 2시간 이내 동일 IP 기록이 없고 5초 내 동시 요청이 아닐 때만 신규 방문으로 집계
    const isNewVisitByIp = !existingIpVisit && !isBurstDuplicate

    let stats = await prisma.siteStats.findUnique({
      where: { id: 1 }
    })

    // 데이터가 없으면 초기 생성
    if (!stats) {
      stats = await prisma.siteStats.create({
        data: {
          id: 1,
          totalViews: 1,
          todayViews: 1,
          todayDate: todayKstStr
        }
      })

      await prisma.fortuneRateLimit.create({
        data: {
          ip: clientIp,
          type: VISIT_RATE_LIMIT_TYPE
        }
      })

      recentVisits.set(clientIp, now)
      await recordDailyVisit(true)

      return {
        success: true,
        todayViews: stats.todayViews,
        totalViews: stats.totalViews,
        todayDate: stats.todayDate
      }
    }

    // DB 기준 날짜가 바뀌었는지 확인 (00:00 자정 경과)
    const dateChanged = stats.todayDate !== todayKstStr

    // 날짜가 바뀌었으면 오늘 첫 방문자 여부에 따라 todayViews 세팅
    if (dateChanged) {
      stats = await prisma.siteStats.update({
        where: { id: 1 },
        data: {
          todayViews: isNewVisitByIp ? 1 : 0,
          todayDate: todayKstStr,
          totalViews: isNewVisitByIp ? { increment: 1 } : stats.totalViews
        }
      })

      if (isNewVisitByIp) {
        await prisma.fortuneRateLimit.create({
          data: {
            ip: clientIp,
            type: VISIT_RATE_LIMIT_TYPE
          }
        })
        recentVisits.set(clientIp, now)
      }

      await recordDailyVisit(isNewVisitByIp)

      // 24시간 지난 오래된 방문 IP 로그 정리 (비동기, 실패 무시)
      const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000)
      prisma.fortuneRateLimit.deleteMany({
        where: {
          type: VISIT_RATE_LIMIT_TYPE,
          createdAt: { lt: oneDayAgo }
        }
      }).catch(() => {})

      return {
        success: true,
        todayViews: stats.todayViews,
        totalViews: stats.totalViews,
        todayDate: stats.todayDate
      }
    }

    // 같은 날짜 && 2시간 이내 미방문 IP인 경우에만 카운트 증가
    if (isNewVisitByIp) {
      stats = await prisma.siteStats.update({
        where: { id: 1 },
        data: {
          totalViews: { increment: 1 },
          todayViews: { increment: 1 }
        }
      })

      await prisma.fortuneRateLimit.create({
        data: {
          ip: clientIp,
          type: VISIT_RATE_LIMIT_TYPE
        }
      })

      recentVisits.set(clientIp, now)
      await recordDailyVisit(true)

      // 24시간 지난 오래된 방문 IP 로그 간헐적 정리
      if (Math.random() < 0.1) {
        const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000)
        prisma.fortuneRateLimit.deleteMany({
          where: {
            type: VISIT_RATE_LIMIT_TYPE,
            createdAt: { lt: oneDayAgo }
          }
        }).catch(() => {})
      }
    } else {
      await recordDailyVisit(false)
    }

    return {
      success: true,
      todayViews: stats.todayViews,
      totalViews: stats.totalViews,
      todayDate: stats.todayDate
    }
  } catch (error: any) {
    console.error('[Visit Stats] Error:', {
      error: error.message,
      code: error.code,
      stack: error.stack
    })

    // Prepared statement 에러(42P05)인 경우 연결 재시도
    if (error.code === '42P05') {
      try {
        await prisma.$disconnect()
        const stats = await prisma.siteStats.findUnique({
          where: { id: 1 }
        })

        if (stats) {
          return {
            success: true,
            todayViews: stats.todayViews,
            totalViews: stats.totalViews,
            todayDate: stats.todayDate
          }
        }
      } catch (retryError: any) {
        console.error('[Visit Stats] Retry failed:', retryError.message)
      }
    }

    // 재시도 실패 시 DB에서 최소한 현재 값이라도 가져오기 시도
    try {
      const stats = await prisma.siteStats.findUnique({
        where: { id: 1 }
      })

      if (stats) {
        return {
          success: true,
          todayViews: stats.todayViews,
          totalViews: stats.totalViews,
          todayDate: stats.todayDate
        }
      }
    } catch (fallbackError) {
      console.error('[Visit Stats] Fallback read failed')
    }

    // DB 조회 완전 실패 시 가짜 숫자(0 등) 대신 명확한 실패 응답 반환
    return {
      success: false,
      todayDate: todayKstStr,
      error: 'Failed to fetch visit stats'
    }
  }
})
