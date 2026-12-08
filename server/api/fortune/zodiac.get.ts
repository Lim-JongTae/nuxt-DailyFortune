import { defineEventHandler, getQuery, setHeader } from 'h3'
import prisma from '../../utils/prisma'
import { SAJU_ILJU_DATA } from '../../utils/sajuIljuData'
import { getGanzhiOfDay, getKstTodayDateString } from '../../../app/utils/saju'
import {
  ZODIAC_LIST,
  BRANCH_RELATION_DATA,
  LUCKY_BY_ELEMENT
} from '../../../app/data/zodiacFortuneData'
import {
  getBranchRelation,
  getTenGodName,
  getYearGanzhi
} from '../../../app/utils/zodiacFortune'

// 만 18세 미만 제외 기준 오프셋 (매년 자동 갱신: 예 2026년 -> 2007년생까지, 2027년 -> 2008년생까지)
const ADULT_AGE_YEAR_OFFSET = 19

/**
 * 특정 지지(branchIdx)에 대해 현재 연도 기준 만 18세 이상(maxAllowedYear 이하)
 * 최근 count개 세대 출생연도를 동적으로 산출합니다.
 */
function getAdultBirthYearsForBranch(branchIdx: number, currentYear: number, count = 5): number[] {
  const maxAllowedYear = currentYear - ADULT_AGE_YEAR_OFFSET
  const diff = (((maxAllowedYear - 4) - branchIdx) % 12 + 12) % 12
  const latestYear = maxAllowedYear - diff
  const years: number[] = []
  for (let i = count - 1; i >= 0; i--) {
    years.push(latestYear - i * 12)
  }
  return years
}

// 십신별 오늘의 재물/건강/일/대인 운세 조합 포인트
const SHIPSIN_DAILY_MODIFIER: Record<string, {
  wealth: string
  health: string
  work: string
  relation: string
}> = {
  비견: {
    wealth: '오늘은 공동 지출보다 본인 명의의 실속 있는 지출 관리가 유리합니다.',
    health: '고집으로 무리하지 말고 규칙적인 수분 섭취와 스트레칭을 챙기세요.',
    work: '주체적으로 밀고 나가는 추진력이 빛을 발하는 하루입니다.',
    relation: '동료나 지인과의 의리가 깊어지되 지나친 경쟁심은 내려놓으세요.'
  },
  겁재: {
    wealth: '예상치 못한 지출이나 충동 소비가 생기기 쉬우니 지갑을 단단히 지키세요.',
    health: '활동량이 많아 피로가 쌓이기 쉬우므로 저녁에는 충분한 휴식이 필요합니다.',
    work: '승부욕이 강해지는 날이니 속도를 조절하며 실수를 방지하세요.',
    relation: '가까운 사이일수록 금전 거래나 자존심 다툼을 피하는 것이 길합니다.'
  },
  식신: {
    wealth: '성실한 활동과 본업의 성과가 자연스럽게 금전 복록으로 이어집니다.',
    health: '식복과 활력이 살아나는 날이나 과식·야식은 적당히 절제하세요.',
    work: '창의적 아이디어와 꾸준한 실력이 주변의 인정을 받기 좋습니다.',
    relation: '온화한 태도와 작은 베풂이 주변의 호감을 크게 높여줍니다.'
  },
  상관: {
    wealth: '새로운 수익 아이디어나 부수입 기회가 보이나 계약 조건은 꼼꼼히 따지세요.',
    health: '신경이 예민해지기 쉬우니 목·어깨 긴장과 수면 리듬을 잘 관리하세요.',
    work: '기존 틀을 깨는 기획력과 표현력이 돋보이는 하루입니다.',
    relation: '직설적인 말 한마디가 오해를 부를 수 있으니 부드러운 화법을 쓰세요.'
  },
  편재: {
    wealth: '움직이는 만큼 실속 있는 정보와 재물 흐름이 활발하게 열립니다.',
    health: '외부 일정이 늘어나기 쉬우니 이동 중 안전과 체력 안배에 신경 쓰세요.',
    work: '영업·상담·협상처럼 넓은 시야와 순발력이 필요한 일에 유리합니다.',
    relation: '새로운 인연과 교류가 활발해지며 유익한 귀인을 만나기 좋습니다.'
  },
  정재: {
    wealth: '계획된 수입과 알뜰한 자산 관리로 가장 안정적인 재물운이 따릅니다.',
    health: '안정적인 컨디션이 유지되니 가벼운 산책으로 순환을 도와주세요.',
    work: '약속과 마감을 정확히 지키는 성실함이 높은 신뢰로 돌아옵니다.',
    relation: '가족과 가까운 이들과의 신뢰가 두터워지고 평온한 대화가 이어집니다.'
  },
  편관: {
    wealth: '큰돈을 굴리기보다 현재 자산을 방어하고 리스크를 점검하는 날입니다.',
    health: '스트레스와 긴장이 높아질 수 있으니 혈압·근육 피로를 꼭 풀어주세요.',
    work: '책임감 있는 과제가 주어지나 원칙대로 돌파하면 위상이 올라갑니다.',
    relation: '윗사람이나 거래처와의 대화에서는 반박보다 경청이 유리합니다.'
  },
  정관: {
    wealth: '정직한 경로와 공적인 신뢰를 바탕으로 안정된 재정 흐름이 이어집니다.',
    health: '바른 생활 리듬을 유지할수록 체력과 집중력이 탄탄하게 받쳐줍니다.',
    work: '승진·평가·보고·문서 처리 등 공적인 업무에서 명예가 오르는 날입니다.',
    relation: '품위 있고 예의 바른 태도가 주변의 존중과 지지를 이끌어냅니다.'
  },
  편인: {
    wealth: '성급한 투자보다는 전문 지식과 정보를 차분히 분석하는 것이 이득입니다.',
    health: '생각이 많아져 불면이나 소화 저하가 올 수 있으니 마음을 비우세요.',
    work: '남다른 직관과 전문성으로 복잡한 문제의 해법을 찾기 좋은 날입니다.',
    relation: '혼자만의 정리 시간을 가지며 불필요한 사교 피로를 줄이세요.'
  },
  정인: {
    wealth: '문서·자격·계약 관련에서 길한 소식이 따르며 안정적인 이익이 기대됩니다.',
    health: '마음이 편안해지고 회복력이 좋아지는 날이니 따뜻한 차로 몸을 보하세요.',
    work: '윗사람이나 전문가의 조언, 학업·문서 업무에서 순조로운 결실이 납니다.',
    relation: '귀인의 도움과 따뜻한 배려가 자연스럽게 이어지는 복된 하루입니다.'
  }
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'cache-control', 'no-store, no-cache, must-revalidate')

  const query = getQuery(event)
  const signId = typeof query.sign === 'string' ? query.sign.trim().toLowerCase() : 'rat'
  const dateParam = typeof query.date === 'string' ? query.date.trim() : undefined

  const zodiac = ZODIAC_LIST.find(z => z.id === signId)
  if (!zodiac) {
    return {
      success: false,
      error: '자료가 없음 (유효하지 않은 띠 식별자입니다.)'
    }
  }

  const todayDateStr = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ? dateParam
    : getKstTodayDateString()
  const currentKstYear = Number(todayDateStr.split('-')[0]) || new Date().getFullYear()
  // 현재 연도 기준 만 18세 미만 제외 수식 적용 (매년 자동 1년씩 증가)
  const adultYears = getAdultBirthYearsForBranch(zodiac.branchIdx, currentKstYear, 5)
  const todayGanzhi = getGanzhiOfDay(todayDateStr)
  const yearGanzhiList = adultYears.map(year => ({
    year,
    ...getYearGanzhi(year)
  }))

  const targetGanzhis = Array.from(
    new Set([todayGanzhi.fullName, ...yearGanzhiList.map(item => item.ganzhi)])
  )

  try {
    // DB 원천 사주 테이블 4종 병렬 조회
    const [jijiRow, iljuRows, shipsinRows, ilganRows] = await Promise.all([
      prisma.sajuJiji.findUnique({ where: { name: zodiac.branch } }),
      prisma.sajuIlju.findMany({ where: { ganzhi: { in: targetGanzhis } } }),
      prisma.sajuShipsin.findMany(),
      prisma.sajuIlgan.findMany()
    ])

    if (!jijiRow || iljuRows.length === 0 || shipsinRows.length === 0) {
      return {
        success: false,
        error: '자료가 없음 (사주 원천 DB 데이터를 찾을 수 없습니다.)'
      }
    }

    const iljuDbMap = new Map(iljuRows.map(row => [row.ganzhi, row]))
    const iljuStaticMap = new Map(SAJU_ILJU_DATA.map(row => [row.ganzhi, row]))
    const shipsinDbMap = new Map(shipsinRows.map(row => [row.name, row]))
    const ilganDbMap = new Map(ilganRows.map(row => [row.stem, row]))

    const relationType = getBranchRelation(zodiac.branchIdx, todayGanzhi.branchIdx)
    const relTemplate = BRANCH_RELATION_DATA[relationType]

    const daySeed = todayGanzhi.stemIdx * 12 + todayGanzhi.branchIdx + zodiac.branchIdx
    const baseSummary = relTemplate.summaryVariants[daySeed % relTemplate.summaryVariants.length] || relTemplate.summaryVariants[0]!
    const caution = relTemplate.cautionVariants[(daySeed + 1) % relTemplate.cautionVariants.length] || relTemplate.cautionVariants[0]!

    const stemElemBonus =
      (todayGanzhi.stemElemIdx + 1) % 5 === zodiac.elementIdx
        ? 4
        : todayGanzhi.stemElemIdx === zodiac.elementIdx
          ? 2
          : (todayGanzhi.stemElemIdx + 2) % 5 === zodiac.elementIdx
            ? -3
            : 1
    const score = Math.max(55, Math.min(98, relTemplate.baseScore + stemElemBonus))

    const luckyElemIdx = (zodiac.elementIdx + 4) % 5
    const lucky = LUCKY_BY_ELEMENT[luckyElemIdx] || LUCKY_BY_ELEMENT[0]!

    const todayIljuDb = iljuDbMap.get(todayGanzhi.fullName)
    const todayIlganDb = ilganDbMap.get(todayGanzhi.stem)

    // 띠 대표 4대 세분화 운세 (오늘 일진 DB + 띠 지지 DB 조합)
    const firstYearShipsins = yearGanzhiList.map(yg => getTenGodName(yg.stemIdx, todayGanzhi.stemIdx))
    const primaryShipsinKey = firstYearShipsins[2] || firstYearShipsins[0] || '비견'
    const primaryMod = SHIPSIN_DAILY_MODIFIER[primaryShipsinKey] || SHIPSIN_DAILY_MODIFIER['비견']!

    const categoryFortunes = {
      wealth: `${primaryMod.wealth} ${todayIljuDb ? `오늘 ${todayGanzhi.fullName}일진의 재물 흐름은 ${todayIljuDb.wealthFortune}` : ''}`.trim(),
      health: `${primaryMod.health} ${todayIljuDb ? `특히 ${todayIljuDb.healthFortune}` : ''}`.trim(),
      work: `${primaryMod.work} ${todayIlganDb ? `오늘 천간 ${todayGanzhi.stem}(${todayIlganDb.element}) 기운은 ${todayIlganDb.tendency}` : ''}`.trim(),
      love: `${primaryMod.relation} ${todayIljuDb ? `${todayIljuDb.romanceAdvice}` : ''}`.trim()
    }

    // 출생연도별(만 18세 이상, 2007년생까지) DB 60갑자 + 십신 조합 운세
    const yearFortunes = yearGanzhiList.map((yg) => {
      const dbIlju = iljuDbMap.get(yg.ganzhi)
      const staticIlju = iljuStaticMap.get(yg.ganzhi)
      const shipsinKey = getTenGodName(yg.stemIdx, todayGanzhi.stemIdx)
      const dbShipsin = shipsinDbMap.get(shipsinKey)
      const mod = SHIPSIN_DAILY_MODIFIER[shipsinKey] || SHIPSIN_DAILY_MODIFIER['비견']!

      return {
        year: yg.year,
        ganzhi: yg.ganzhi,
        ganzhiHanja: yg.ganzhiHanja,
        mulsang: staticIlju?.mulsang || '',
        twelveStar: staticIlju?.twelveStar || '',
        shipsin: dbShipsin ? `${dbShipsin.name}` : shipsinKey,
        shipsinMeaning: dbShipsin?.meaning || '자료가 없음',
        summary: dbIlju?.character
          ? `${dbShipsin?.meaning ? `${dbShipsin.name} 기운(${dbShipsin.meaning})이 작용합니다. ` : ''}${dbIlju.character}`
          : '자료가 없음',
        wealth: dbIlju?.wealthFortune
          ? `${mod.wealth} ${dbIlju.wealthFortune}`
          : '자료가 없음',
        health: dbIlju?.healthFortune
          ? `${mod.health} ${dbIlju.healthFortune}`
          : '자료가 없음',
        workAndRelation: dbIlju?.careerFortune
          ? `${mod.work} ${dbIlju.careerFortune}`
          : '자료가 없음'
      }
    })

    return {
      success: true,
      source: 'db',
      zodiac: {
        id: zodiac.id,
        name: zodiac.name,
        animal: zodiac.animal,
        emoji: zodiac.emoji,
        branch: zodiac.branch,
        branchHanja: zodiac.branchHanja,
        elementLabel: zodiac.elementLabel,
        dbDescription: jijiRow.description
      },
      todayDateStr,
      todayGanzhi: {
        fullName: todayGanzhi.fullName,
        stem: todayGanzhi.stem,
        branch: todayGanzhi.branch,
        stemElement: todayGanzhi.stemElement,
        branchElement: todayGanzhi.branchElement
      },
      relationLabel: relTemplate.label,
      grade: relTemplate.grade,
      score,
      summary: `${baseSummary} (${zodiac.name} 본연의 기질: ${jijiRow.description})`,
      caution,
      luckyColor: lucky.color,
      luckyDirection: lucky.direction,
      luckyNumbers: lucky.numbers,
      categoryFortunes,
      yearFortunes
    }
  } catch (error: any) {
    console.error('[Zodiac Fortune API] DB error:', error?.message)
    return {
      success: false,
      error: '자료가 없음 (운세 분석 자료를 불러오는 중 오류가 발생했습니다. 잠시 후 다시 조회해 주세요.)'
    }
  }
})

