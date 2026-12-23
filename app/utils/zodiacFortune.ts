/**
 * 12지신 띠별 및 출생연도별 오늘의 운세 계산 엔진 (AI 미사용 · 100% 내부 정통 명리 알고리즘)
 * - 오늘(KST) 일진(천간/지지)과 12지신 지지 간의 합·충·형·파·해 및 오행 생극제화 계산
 * - 출생연도별 년간 천간(10천간)과 오늘 일진 천간 간의 십신(十神) 관계 산출
 * - 자정(00:00 KST) 기준 매일 60갑자 조합이 자동으로 새롭게 갱신됨
 */

import {
  STEMS,
  BRANCHES,
  BRANCH_ELEMENT_MAP,
  getGanzhiOfDay,
  getKstTodayDateString,
  type GanzhiResult
} from './saju'
import {
  ZODIAC_LIST,
  BRANCH_RELATION_DATA,
  SHIPSIN_YEAR_GUIDANCE,
  LUCKY_BY_ELEMENT,
  type ZodiacMeta,
  type BranchRelationType
} from '../data/zodiacFortuneData'

const STEM_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
const BRANCH_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const

export interface YearBirthFortune {
  year: number
  ganzhi: string       // 예: "계사"
  ganzhiHanja: string  // 예: "癸巳"
  shipsin: string      // 예: "편관(偏官)"
  keyword: string      // 예: "책임감·돌파력"
  message: string      // 출생연도별 오늘의 맞춤 운세 문장
}

export interface ZodiacDailyFortune {
  zodiac: ZodiacMeta
  todayDateStr: string
  todayGanzhi: GanzhiResult
  relationType: BranchRelationType
  relationLabel: string
  grade: '대길' | '길' | '평온' | '신중'
  score: number
  summary: string
  caution: string
  luckyColor: string
  luckyDirection: string
  luckyNumbers: string
  yearFortunes: YearBirthFortune[]
}

// 육합(六合) 쌍
const YUKHAB_PAIRS: [number, number][] = [
  [0, 1],   // 자축
  [2, 11],  // 인해
  [3, 10],  // 묘술
  [4, 9],   // 진유
  [5, 8],   // 사신
  [6, 7]    // 오미
]

// 삼합(三合) 그룹
const SAMHAB_GROUPS: number[][] = [
  [8, 0, 4],   // 신자진 (수국)
  [2, 6, 10],  // 인오술 (화국)
  [5, 9, 1],   // 사유축 (금국)
  [11, 3, 7]   // 해묘미 (목국)
]

// 형(刑) 쌍 (인사신 삼형, 축술미 삼형, 자묘형, 진진·오오·유유·해해 자형)
const HYUNG_PAIRS: [number, number][] = [
  [2, 5], [5, 8], [2, 8],   // 인사신 삼형
  [1, 10], [10, 7], [1, 7], // 축술미 삼형
  [0, 3],                   // 자묘형
  [4, 4], [6, 6], [9, 9], [11, 11] // 자형 (진진·오오·유유·해해)
]

// 파(破) 쌍
const PA_PAIRS: [number, number][] = [
  [0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]
]

// 해(害) 쌍
const HAE_PAIRS: [number, number][] = [
  [0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]
]

function hasPair(pairs: [number, number][], a: number, b: number): boolean {
  return pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
}

function isSamhab(a: number, b: number): boolean {
  if (a === b) return false
  return SAMHAB_GROUPS.some(group => group.includes(a) && group.includes(b))
}

/**
 * 띠 지지(meIdx)와 오늘 일진 지지(todayIdx)의 정통 명리 관계 판별
 */
export function getBranchRelation(meIdx: number, todayIdx: number): BranchRelationType {
  // 1. 충(沖): 6칸 차이 (가장 강한 변동)
  if ((meIdx + 6) % 12 === todayIdx) return 'chung'
  // 2. 육합(六合)
  if (hasPair(YUKHAB_PAIRS, meIdx, todayIdx)) return 'yukhab'
  // 3. 삼합(三合)
  if (isSamhab(meIdx, todayIdx)) return 'samhab'
  // 4. 형(刑)
  if (hasPair(HYUNG_PAIRS, meIdx, todayIdx)) return 'hyung'
  // 5. 해(害)
  if (hasPair(HAE_PAIRS, meIdx, todayIdx)) return 'hae'
  // 6. 파(破)
  if (hasPair(PA_PAIRS, meIdx, todayIdx)) return 'pa'

  // 7. 오행 생극제화 관계 (0:목, 1:화, 2:토, 3:금, 4:수)
  const meElem = BRANCH_ELEMENT_MAP[meIdx] ?? 0
  const todayElem = BRANCH_ELEMENT_MAP[todayIdx] ?? 0

  if (meElem === todayElem) return 'bihwa'
  if ((todayElem + 1) % 5 === meElem) return 'sangsaeng_in'  // 오늘이 나를 생함
  if ((meElem + 1) % 5 === todayElem) return 'sangsaeng_out' // 내가 오늘을 생함
  if ((meElem + 2) % 5 === todayElem) return 'sanggeuk_out'  // 내가 오늘을 극함 (재성)
  return 'sanggeuk_in'                                        // 오늘이 나를 극함 (관성)
}

/**
 * 출생연도 천간(meStemIdx) 기준 오늘 일진 천간(targetStemIdx)의 십신 계산
 */
export function getTenGodName(meStemIdx: number, targetStemIdx: number): string {
  const meElem = Math.floor(meStemIdx / 2)
  const targetElem = Math.floor(targetStemIdx / 2)
  const samePolarity = (meStemIdx % 2) === (targetStemIdx % 2)

  if (meElem === targetElem) return samePolarity ? '비견' : '겁재'
  if ((meElem + 1) % 5 === targetElem) return samePolarity ? '식신' : '상관'
  if ((meElem + 2) % 5 === targetElem) return samePolarity ? '편재' : '정재'
  if ((targetElem + 2) % 5 === meElem) return samePolarity ? '편관' : '정관'
  return samePolarity ? '편인' : '정인'
}

/**
 * 출생연도(예: 1953)의 60갑자 간지 산출
 * 서기 4년 = 갑자(甲子, stem 0, branch 0)
 */
export function getYearGanzhi(year: number) {
  const stemIdx = ((year - 4) % 10 + 10) % 10
  const branchIdx = ((year - 4) % 12 + 12) % 12
  return {
    stemIdx,
    branchIdx,
    ganzhi: `${STEMS[stemIdx]}${BRANCHES[branchIdx]}`,
    ganzhiHanja: `${STEM_HANJA[stemIdx]}${BRANCH_HANJA[branchIdx]}`
  }
}

/**
 * 특정 띠의 오늘(KST) 운세 및 5개 출생연도별 맞춤 운세 전체 계산 (AI 미사용)
 */
export function calculateZodiacDailyFortune(
  zodiacId: string,
  dateStr?: string
): ZodiacDailyFortune | null {
  const zodiac = ZODIAC_LIST.find(z => z.id === zodiacId)
  if (!zodiac) return null

  const todayDateStr = dateStr || getKstTodayDateString()
  const todayGanzhi = getGanzhiOfDay(todayDateStr)

  const relationType = getBranchRelation(zodiac.branchIdx, todayGanzhi.branchIdx)
  const relTemplate = BRANCH_RELATION_DATA[relationType]

  // 오늘 천간/지지를 시드로 결정론적 변주 선택 (같은 날엔 일관되고, 날이 바뀌면 자연스럽게 변경)
  const daySeed = todayGanzhi.stemIdx * 12 + todayGanzhi.branchIdx + zodiac.branchIdx
  const summary = relTemplate.summaryVariants[daySeed % relTemplate.summaryVariants.length] || relTemplate.summaryVariants[0]!
  const caution = relTemplate.cautionVariants[(daySeed + 1) % relTemplate.cautionVariants.length] || relTemplate.cautionVariants[0]!

  // 천간 조화 보정으로 일일 점수 미세 차별화 (-4 ~ +5)
  const stemElemBonus =
    (todayGanzhi.stemElemIdx + 1) % 5 === zodiac.elementIdx
      ? 4
      : todayGanzhi.stemElemIdx === zodiac.elementIdx
        ? 2
        : (todayGanzhi.stemElemIdx + 2) % 5 === zodiac.elementIdx
          ? -3
          : 1
  const score = Math.max(55, Math.min(98, relTemplate.baseScore + stemElemBonus))

  // 부족하거나 조화를 이루는 행운 오행 계산 (나를 생해주는 오행 우선)
  const luckyElemIdx = (zodiac.elementIdx + 4) % 5
  const lucky = LUCKY_BY_ELEMENT[luckyElemIdx] || LUCKY_BY_ELEMENT[0]!

  // 5개 출생연도별 맞춤 운세 산출
  const yearFortunes: YearBirthFortune[] = zodiac.years.map((year, idx) => {
    const yg = getYearGanzhi(year)
    const shipsinKey = getTenGodName(yg.stemIdx, todayGanzhi.stemIdx)
    const guidance = SHIPSIN_YEAR_GUIDANCE[shipsinKey] || SHIPSIN_YEAR_GUIDANCE['비견']!

    const msgIdx = (todayGanzhi.branchIdx + zodiac.branchIdx + idx) % guidance.messages.length
    const message = guidance.messages[msgIdx] || guidance.messages[0]!

    return {
      year,
      ganzhi: yg.ganzhi,
      ganzhiHanja: yg.ganzhiHanja,
      shipsin: guidance.name,
      keyword: guidance.keyword,
      message
    }
  })

  return {
    zodiac,
    todayDateStr,
    todayGanzhi,
    relationType,
    relationLabel: relTemplate.label,
    grade: relTemplate.grade,
    score,
    summary,
    caution,
    luckyColor: lucky.color,
    luckyDirection: lucky.direction,
    luckyNumbers: lucky.numbers,
    yearFortunes
  }
}

/**
 * 12지신 전체의 오늘의 요약 목록 산출 (바둑판 배지 표시용)
 */
export function getAllZodiacDailySummaries(dateStr?: string): ZodiacDailyFortune[] {
  const todayDateStr = dateStr || getKstTodayDateString()
  return ZODIAC_LIST
    .map(z => calculateZodiacDailyFortune(z.id, todayDateStr))
    .filter((item): item is ZodiacDailyFortune => item !== null)
}
