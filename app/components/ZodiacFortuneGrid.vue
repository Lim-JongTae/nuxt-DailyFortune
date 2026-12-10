<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { getKstTodayDateString } from '~/utils/saju'
import {
  getAllZodiacDailySummaries,
  type ZodiacDailyFortune
} from '~/utils/zodiacFortune'

interface ZodiacDbYearFortune {
  year: number
  ganzhi: string
  ganzhiHanja: string
  mulsang: string
  twelveStar: string
  shipsin: string
  shipsinMeaning: string
  summary: string
  wealth: string
  health: string
  workAndRelation: string
}

interface ZodiacDbApiResponse {
  success: boolean
  source?: string
  error?: string
  zodiac?: {
    id: string
    name: string
    animal: string
    emoji: string
    branch: string
    branchHanja: string
    elementLabel: string
    dbDescription: string
  }
  todayDateStr?: string
  todayGanzhi?: {
    fullName: string
    stem: string
    branch: string
    stemElement: string
    branchElement: string
  }
  relationLabel?: string
  grade?: '대길' | '길' | '평온' | '신중'
  score?: number
  summary?: string
  caution?: string
  luckyColor?: string
  luckyDirection?: string
  luckyNumbers?: string
  categoryFortunes?: {
    wealth: string
    health: string
    work: string
    love: string
  }
  yearFortunes?: ZodiacDbYearFortune[]
}

// KST 오늘 날짜 및 선택된 띠 상태 관리 (디폴트: 아무 띠도 선택되지 않음)
const todayDateStr = ref<string>(getKstTodayDateString())
const selectedZodiacId = ref<string | null>(null)
const detailSectionRef = ref<HTMLElement | null>(null)

// DB 조합 API 응답 상태 (날짜+띠 키 기반 클라이언트 메모리 캐시)
const dbFortuneCache = new Map<string, ZodiacDbApiResponse>()
const activeDbFortune = ref<ZodiacDbApiResponse | null>(null)
const isLoadingDetail = ref<boolean>(false)
const loadErrorMessage = ref<string>('')
// 출생연도별 아코디언 열림 상태 (디폴트: 모두 닫힘)
const expandedYears = ref<number[]>([])

const selectedZodiacMeta = computed(() => {
  return allZodiacs.value.find(item => item.zodiac.id === selectedZodiacId.value)?.zodiac || null
})

const isYearExpanded = (year: number) => expandedYears.value.includes(year)

const toggleYearAccordion = (year: number) => {
  if (expandedYears.value.includes(year)) {
    expandedYears.value = expandedYears.value.filter(y => y !== year)
  } else {
    expandedYears.value = [...expandedYears.value, year]
  }
}

const allZodiacs = computed<ZodiacDailyFortune[]>(() => getAllZodiacDailySummaries(todayDateStr.value))

const todayHeaderLabel = computed(() => {
  const parts = todayDateStr.value.split('-')
  if (parts.length !== 3) return todayDateStr.value
  return `${parts[0]}년 ${Number(parts[1])}월 ${Number(parts[2])}일`
})

const fetchZodiacDbFortune = async (signId: string) => {
  if (!import.meta.client) return

  // 띠 변경 시 연도 아코디언은 항상 모두 닫힘 상태로 초기화
  expandedYears.value = []

  const cacheKey = `${todayDateStr.value}:${signId}`
  const cached = dbFortuneCache.get(cacheKey)
  if (cached && cached.success) {
    activeDbFortune.value = cached
    loadErrorMessage.value = ''
    isLoadingDetail.value = false
    return
  }

  isLoadingDetail.value = true
  loadErrorMessage.value = ''
  activeDbFortune.value = null
  try {
    const res = await $fetch<ZodiacDbApiResponse>('/api/fortune/zodiac', {
      query: {
        sign: signId,
        date: todayDateStr.value
      }
    })
    if (res && res.success) {
      dbFortuneCache.set(cacheKey, res)
      if (selectedZodiacId.value === signId) {
        activeDbFortune.value = res
      }
    } else {
      if (selectedZodiacId.value === signId) {
        activeDbFortune.value = null
        loadErrorMessage.value = res?.error || '자료가 없음'
      }
    }
  } catch {
    if (selectedZodiacId.value === signId) {
      activeDbFortune.value = null
      loadErrorMessage.value = '운세 분석 자료를 불러오는 중입니다. 잠시 후 다시 조회해 주세요.'
    }
  } finally {
    if (selectedZodiacId.value === signId) {
      isLoadingDetail.value = false
    }
  }
}

const selectZodiac = (id: string, shouldScroll = false) => {
  selectedZodiacId.value = id
  if (import.meta.client) {
    fetchZodiacDbFortune(id)
    if (shouldScroll && detailSectionRef.value) {
      nextTick(() => {
        detailSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }
}

const getGradeBadgeClasses = (grade?: '대길' | '길' | '평온' | '신중') => {
  if (grade === '대길') {
    return ['bg-amber-500/15 text-amber-800 border-amber-400/50', 'dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/40']
  }
  if (grade === '길') {
    return ['bg-emerald-500/15 text-emerald-800 border-emerald-400/50', 'dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/40']
  }
  if (grade === '평온') {
    return ['bg-sky-500/15 text-sky-800 border-sky-400/50', 'dark:bg-sky-400/15 dark:text-sky-300 dark:border-sky-400/40']
  }
  return ['bg-rose-500/15 text-rose-800 border-rose-400/50', 'dark:bg-rose-400/15 dark:text-rose-300 dark:border-rose-400/40']
}

onMounted(() => {
  // 클라이언트 실제 KST 날짜만 동기화 (초기 진입 시 어떤 띠도 자동 선택하지 않음)
  todayDateStr.value = getKstTodayDateString()
})
</script>

<template>
  <section
    aria-label="오늘의 12띠별 운세 바둑판"
    :class="[
      'rounded-3xl border p-5 sm:p-7 lg:p-8 shadow-sm transition-colors',
      'bg-white/95 border-amber-200/80',
      'dark:bg-[#11162B]/95 dark:border-[#FFDE9E]/20'
    ]"
  >
    <!-- 상단 타이틀 영역 -->
    <div :class="['flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 mb-6 border-b', 'border-amber-200/60', 'dark:border-slate-800']">
      <div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border pg-border mb-2.5" :class="['bg-amber-500/10 text-amber-800', 'dark:bg-amber-400/10 dark:text-amber-300']">
          <span>🐾</span>
          <span>생년월일 입력 없이 원클릭 · 정통 사주 조합</span>
        </div>
        <h2 :class="['text-xl sm:text-2xl font-serif-kr font-bold tracking-tight', 'text-slate-900', 'dark:text-[#FFDE9E]']">
          오늘의 띠별 운세 (12지신 바둑판)
        </h2>
        <p :class="['mt-1.5 text-xs sm:text-sm', 'text-slate-600', 'dark:text-slate-300']">
          내 띠를 클릭하면 <strong>{{ todayHeaderLabel }}</strong>
          <span v-if="activeDbFortune?.todayGanzhi"> ({{ activeDbFortune.todayGanzhi.fullName }}일진)</span>
          기준 <strong>재물·건강·일·출생연도별 맞춤 운세</strong>를 바로 확인하실 수 있습니다.
        </p>
      </div>
      <div class="shrink-0">
        <NuxtLink
          to="/"
          :class="[
            'inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full border transition-colors',
            'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100',
            'dark:bg-[#1B2240] dark:border-amber-500/30 dark:text-amber-300 dark:hover:bg-[#232C52]'
          ]"
        >
          <UIcon name="i-heroicons-arrow-left" class="w-3.5 h-3.5" />
          <span>메인으로 돌아가기</span>
        </NuxtLink>
      </div>
    </div>

    <!-- 12지신 바둑판 그리드 (모바일 3x4, 데스크톱 4x3) -->
    <div class="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3.5 mb-7" role="tablist" aria-label="12지신 띠 선택">
      <button
        v-for="(item, idx) in allZodiacs"
        :key="item.zodiac.id"
        type="button"
        role="tab"
        :aria-selected="selectedZodiacId === item.zodiac.id"
        @click="selectZodiac(item.zodiac.id, true)"
        :class="[
          'relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition-all duration-200 cursor-pointer group',
          selectedZodiacId === item.zodiac.id
            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-400/40 shadow-md -translate-y-0.5'
            : 'bg-slate-50/80 border-slate-200 hover:bg-amber-50/40 hover:border-amber-300',
          selectedZodiacId === item.zodiac.id
            ? 'dark:bg-[#21294D] dark:border-[#FFDE9E] dark:ring-[#FFDE9E]/30'
            : 'dark:bg-[#161C36] dark:border-slate-800 dark:hover:bg-[#1C2445] dark:hover:border-amber-500/40'
        ]"
      >
        <!-- 우상단 기운 등급 배지 -->
        <span
          class="absolute top-2 right-2 px-1.5 py-0.5 rounded-md text-[10px] font-bold border leading-none"
          :class="getGradeBadgeClasses(item.grade)"
        >
          {{ item.grade }}
        </span>

        <!-- 동물 이모지 (시차 파도타기 둥실·까딱 애니메이션 + 선택 시 통통 강조) -->
        <span
          class="inline-block text-2xl sm:text-3xl mb-1.5 transition-transform duration-200 group-hover:scale-115"
          :class="selectedZodiacId === item.zodiac.id ? 'zodiac-emoji-active' : 'zodiac-emoji-idle'"
          :style="selectedZodiacId === item.zodiac.id ? undefined : { animationDelay: `${idx * 0.25}s` }"
          aria-hidden="true"
        >
          {{ item.zodiac.emoji }}
        </span>

        <!-- 띠 이름 & 한자 -->
        <div :class="['text-xs sm:text-sm font-bold font-serif-kr', 'text-slate-900', 'dark:text-slate-100']">
          {{ item.zodiac.name }}
        </div>
        <div :class="['text-[10px] sm:text-[11px] mt-0.5', 'text-slate-500', 'dark:text-slate-400']">
          {{ item.zodiac.branchHanja }} · {{ item.zodiac.elementLabel }}
        </div>
      </button>
    </div>

    <!-- 상세 운세 영역 (상단 고정 헤더에 가리지 않도록 scroll-mt 여백 확보) -->
    <div ref="detailSectionRef" class="scroll-mt-24 sm:scroll-mt-28">
      <!-- 로딩 상태 (띠 전환 시에도 항상 표시) -->
      <div
        v-if="isLoadingDetail"
        :class="['rounded-2xl border p-8 sm:p-10 flex flex-col items-center justify-center gap-3 text-center', 'bg-amber-50/40 border-amber-200/80 text-slate-700', 'dark:bg-[#0D1224]/90 dark:border-amber-500/25 dark:text-slate-200']"
      >
        <div class="relative flex items-center justify-center w-12 h-12">
          <span :class="['absolute inset-0 rounded-full border-2 border-t-transparent animate-spin', 'border-amber-500', 'dark:border-[#FFDE9E]']" />
          <span class="text-xl">{{ selectedZodiacMeta?.emoji || '☯' }}</span>
        </div>
        <div class="space-y-1">
          <p :class="['text-sm sm:text-base font-serif-kr font-bold', 'text-slate-900', 'dark:text-[#FFDE9E]']">
            {{ selectedZodiacMeta ? `${selectedZodiacMeta.name}(${selectedZodiacMeta.branchHanja})` : '선택한 띠' }} 오늘의 운세를 불러오는 중입니다...
          </p>
          <p :class="['text-xs', 'text-slate-500', 'dark:text-slate-400']">
            정통 사주 DB의 60갑자·십신 자료를 조합하고 있습니다.
          </p>
        </div>
      </div>

      <!-- DB 조회 실패 / 자료 없음 상태 -->
      <div
        v-else-if="loadErrorMessage"
        :class="['rounded-2xl border p-6 text-center text-sm', 'bg-rose-50/60 border-rose-200 text-rose-800', 'dark:bg-rose-950/30 dark:border-rose-800/60 dark:text-rose-200']"
      >
        {{ loadErrorMessage }}
      </div>

      <!-- DB 조합 결과 정상 렌더링 -->
      <div
        v-else-if="activeDbFortune && activeDbFortune.zodiac"
        :class="[
          'rounded-2xl border p-4 sm:p-6 transition-all',
          'bg-amber-50/40 border-amber-200/80',
          'dark:bg-[#0D1224]/90 dark:border-amber-500/25'
        ]"
      >
        <!-- 총운 헤더 -->
        <div :class="['flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b', 'border-amber-200/70', 'dark:border-slate-800']">
          <div class="flex items-start sm:items-center gap-3.5">
            <div :class="['w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-3xl border shrink-0 shadow-xs', 'bg-white border-amber-200', 'dark:bg-[#171E3A] dark:border-amber-500/30']">
              {{ activeDbFortune.zodiac.emoji }}
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <h3 :class="['text-lg sm:text-xl font-serif-kr font-bold', 'text-slate-900', 'dark:text-[#FFDE9E]']">
                  {{ activeDbFortune.zodiac.name }}({{ activeDbFortune.zodiac.branchHanja }}) 오늘의 운세
                </h3>
                <span
                  class="px-2 py-0.5 rounded-full text-xs font-bold border"
                  :class="getGradeBadgeClasses(activeDbFortune.grade)"
                >
                  {{ activeDbFortune.grade }} · {{ activeDbFortune.score }}점
                </span>
              </div>
              <p :class="['text-xs sm:text-sm font-medium', 'text-amber-800', 'dark:text-amber-300']">
                오늘 일진 {{ activeDbFortune.todayGanzhi?.fullName }}일 · {{ activeDbFortune.relationLabel }}
              </p>
            </div>
          </div>

          <!-- 행운 포인트 3종 -->
          <div class="flex flex-wrap gap-2 text-xs">
            <div :class="['px-3 py-1.5 rounded-xl border', 'bg-white border-amber-200/80 text-slate-700', 'dark:bg-[#161D38] dark:border-slate-700 dark:text-slate-200']">
              <span class="opacity-70 mr-1">행운색</span>
              <strong>{{ activeDbFortune.luckyColor }}</strong>
            </div>
            <div :class="['px-3 py-1.5 rounded-xl border', 'bg-white border-amber-200/80 text-slate-700', 'dark:bg-[#161D38] dark:border-slate-700 dark:text-slate-200']">
              <span class="opacity-70 mr-1">길방위</span>
              <strong>{{ activeDbFortune.luckyDirection }}</strong>
            </div>
            <div :class="['px-3 py-1.5 rounded-xl border', 'bg-white border-amber-200/80 text-slate-700', 'dark:bg-[#161D38] dark:border-slate-700 dark:text-slate-200']">
              <span class="opacity-70 mr-1">행운수</span>
              <strong>{{ activeDbFortune.luckyNumbers }}</strong>
            </div>
          </div>
        </div>

        <!-- 오늘의 총운 해설 & 주의 포인트 -->
        <div class="space-y-3 mb-6">
          <p :class="['text-sm sm:text-[15px] leading-relaxed', 'text-slate-800', 'dark:text-slate-200']">
            {{ activeDbFortune.summary }}
          </p>
          <div :class="['flex items-start gap-2 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm', 'bg-white/90 border-amber-200/70 text-slate-700', 'dark:bg-[#151C36] dark:border-slate-700/80 dark:text-slate-300']">
            <span class="shrink-0 mt-0.5">💡</span>
            <span><strong>오늘의 처세 팁:</strong> {{ activeDbFortune.caution }}</span>
          </div>
        </div>

        <!-- 오늘의 4대 세분화 운세 (재물 / 건강 / 일·직업 / 대인·애정) -->
        <div v-if="activeDbFortune.categoryFortunes" class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
          <div :class="['p-4 rounded-xl border', 'bg-white border-amber-200/70', 'dark:bg-[#141A32] dark:border-slate-800']">
            <div :class="['text-xs sm:text-sm font-bold mb-1.5 flex items-center gap-1.5', 'text-amber-800', 'dark:text-amber-300']">
              <span>💰</span>
              <span>오늘의 재물운</span>
            </div>
            <p :class="['text-xs sm:text-sm leading-relaxed', 'text-slate-700', 'dark:text-slate-300']">
              {{ activeDbFortune.categoryFortunes.wealth }}
            </p>
          </div>
          <div :class="['p-4 rounded-xl border', 'bg-white border-emerald-200/70', 'dark:bg-[#141A32] dark:border-slate-800']">
            <div :class="['text-xs sm:text-sm font-bold mb-1.5 flex items-center gap-1.5', 'text-emerald-800', 'dark:text-emerald-300']">
              <span>🌿</span>
              <span>오늘의 건강운</span>
            </div>
            <p :class="['text-xs sm:text-sm leading-relaxed', 'text-slate-700', 'dark:text-slate-300']">
              {{ activeDbFortune.categoryFortunes.health }}
            </p>
          </div>
          <div :class="['p-4 rounded-xl border', 'bg-white border-sky-200/70', 'dark:bg-[#141A32] dark:border-slate-800']">
            <div :class="['text-xs sm:text-sm font-bold mb-1.5 flex items-center gap-1.5', 'text-sky-800', 'dark:text-sky-300']">
              <span>💼</span>
              <span>오늘의 일·직업운</span>
            </div>
            <p :class="['text-xs sm:text-sm leading-relaxed', 'text-slate-700', 'dark:text-slate-300']">
              {{ activeDbFortune.categoryFortunes.work }}
            </p>
          </div>
          <div :class="['p-4 rounded-xl border', 'bg-white border-rose-200/70', 'dark:bg-[#141A32] dark:border-slate-800']">
            <div :class="['text-xs sm:text-sm font-bold mb-1.5 flex items-center gap-1.5', 'text-rose-800', 'dark:text-rose-300']">
              <span>💞</span>
              <span>오늘의 대인·애정운</span>
            </div>
            <p :class="['text-xs sm:text-sm leading-relaxed', 'text-slate-700', 'dark:text-slate-300']">
              {{ activeDbFortune.categoryFortunes.love }}
            </p>
          </div>
        </div>

        <!-- 출생연도별 오늘의 운세 아코디언 (만 18세 이상, 디폴트 모두 닫힘) -->
        <div v-if="activeDbFortune.yearFortunes && activeDbFortune.yearFortunes.length > 0">
          <div class="flex items-center justify-between mb-3">
            <h4 :class="['text-sm sm:text-base font-bold font-serif-kr flex items-center gap-1.5', 'text-slate-900', 'dark:text-amber-200']">
              <span>📅</span>
              <span>{{ activeDbFortune.zodiac.name }} 출생연도별 상세 운세</span>
            </h4>
            <span :class="['text-[11px]', 'text-slate-500', 'dark:text-slate-400']">연도를 클릭해 펼쳐보세요</span>
          </div>

          <div class="space-y-2.5">
            <article
              v-for="yf in activeDbFortune.yearFortunes"
              :key="yf.year"
              :class="[
                'rounded-xl border transition-colors overflow-hidden',
                'bg-white border-slate-200/90 hover:border-amber-300',
                'dark:bg-[#151B33] dark:border-slate-800 dark:hover:border-amber-500/40'
              ]"
            >
              <!-- 아코디언 헤더 버튼 -->
              <button
                type="button"
                @click="toggleYearAccordion(yf.year)"
                :aria-expanded="isYearExpanded(yf.year)"
                :class="[
                  'w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors',
                  isYearExpanded(yf.year) ? 'bg-amber-50/60' : 'hover:bg-slate-50/80',
                  isYearExpanded(yf.year) ? 'dark:bg-[#1B2342]' : 'dark:hover:bg-[#19203B]'
                ]"
              >
                <div class="flex flex-wrap items-center gap-2 min-w-0">
                  <span :class="['px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-bold shrink-0', 'bg-amber-100 text-amber-900', 'dark:bg-amber-500/20 dark:text-amber-200']">
                    {{ yf.year }}년생
                  </span>
                  <span :class="['text-xs font-semibold shrink-0', 'text-slate-600', 'dark:text-slate-300']">
                    {{ yf.ganzhi }}({{ yf.ganzhiHanja }})
                  </span>
                  <span v-if="yf.twelveStar" :class="['text-[11px] px-2 py-0.5 rounded-md border shrink-0', 'bg-slate-50 border-slate-200 text-slate-600', 'dark:bg-[#1B2340] dark:border-slate-700 dark:text-slate-300']">
                    12운성 · {{ yf.twelveStar }}
                  </span>
                  <span :class="['text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0', 'bg-amber-50 border-amber-200 text-amber-800', 'dark:bg-amber-500/15 dark:border-amber-400/30 dark:text-amber-300']">
                    오늘 십신: {{ yf.shipsin }}
                  </span>
                </div>
                <UIcon
                  name="i-heroicons-chevron-down"
                  :class="[
                    'w-4 h-4 shrink-0 transition-transform duration-200',
                    isYearExpanded(yf.year) ? 'rotate-180 text-amber-700' : 'text-slate-400',
                    isYearExpanded(yf.year) ? 'dark:text-[#FFDE9E]' : 'dark:text-slate-500'
                  ]"
                />
              </button>

              <!-- 아코디언 펼쳐지는 상세 본문 -->
              <div
                v-if="isYearExpanded(yf.year)"
                :class="['px-4 pb-4 pt-3 border-t', 'border-slate-100', 'dark:border-slate-800']"
              >
                <p :class="['text-xs sm:text-sm leading-relaxed mb-3', 'text-slate-800', 'dark:text-slate-200']">
                  {{ yf.summary }}
                </p>

                <!-- 연도별 재물 / 건강 / 일 세분화 -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div :class="['p-2.5 rounded-lg', 'bg-amber-50/50 text-slate-700', 'dark:bg-[#10162B] dark:text-slate-300']">
                    <div :class="['font-bold mb-1', 'text-amber-800', 'dark:text-amber-300']">💰 재물운</div>
                    <p class="leading-relaxed">{{ yf.wealth }}</p>
                  </div>
                  <div :class="['p-2.5 rounded-lg', 'bg-emerald-50/50 text-slate-700', 'dark:bg-[#10162B] dark:text-slate-300']">
                    <div :class="['font-bold mb-1', 'text-emerald-800', 'dark:text-emerald-300']">🌿 건강운</div>
                    <p class="leading-relaxed">{{ yf.health }}</p>
                  </div>
                  <div :class="['p-2.5 rounded-lg', 'bg-sky-50/50 text-slate-700', 'dark:bg-[#10162B] dark:text-slate-300']">
                    <div :class="['font-bold mb-1', 'text-sky-800', 'dark:text-sky-300']">💼 일·직업운</div>
                    <p class="leading-relaxed">{{ yf.workAndRelation }}</p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>

        <!-- 하단 심층 AI 사주 연결 CTA -->
        <div :class="['mt-6 pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3', 'border-amber-200/60', 'dark:border-slate-800']">
          <p :class="['text-xs', 'text-slate-600', 'dark:text-slate-400']">
            생년월일시 전체(사주팔자 8글자)로 더 정밀한 맞춤 풀이를 원하신다면?
          </p>
          <NuxtLink
            to="/saju"
            :class="[
              'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs',
              'bg-amber-600 text-white hover:bg-amber-700',
              'dark:bg-amber-400 dark:text-[#0F1226] dark:hover:bg-amber-300'
            ]"
          >
            <span>내 생년월일로 정밀 사주 보기</span>
            <UIcon name="i-heroicons-sparkles" class="w-4 h-4" />
          </NuxtLink>
        </div>
      </div>

      <!-- 아직 띠를 선택하지 않은 초기 상태 -->
      <div
        v-else-if="!selectedZodiacId"
        :class="[
          'rounded-2xl border border-dashed p-6 sm:p-8 text-center',
          'bg-amber-50/30 border-amber-300/70 text-slate-600',
          'dark:bg-[#0D1224]/60 dark:border-amber-500/25 dark:text-slate-300'
        ]"
      >
        <p class="text-sm sm:text-base font-serif-kr font-semibold">
          👆 위 12지신 바둑판에서 나의 띠를 선택해 보세요.
        </p>
        <p :class="['mt-1 text-xs', 'text-slate-500', 'dark:text-slate-400']">
          띠를 클릭하면 오늘의 총운과 출생연도별 재물·건강·일운이 바로 표시됩니다.
        </p>
      </div>

      <!-- 데이터 누락 시 -->
      <div v-else class="p-6 text-center text-sm pg-text-muted">
        자료가 없음
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes zodiacIdleFloat {
  0%, 100% {
    transform: translateY(0) rotate(0deg) scale(1);
  }
  25% {
    transform: translateY(-4px) rotate(-6deg) scale(1.04);
  }
  50% {
    transform: translateY(0) rotate(0deg) scale(1);
  }
  75% {
    transform: translateY(-3px) rotate(6deg) scale(1.03);
  }
}

@keyframes zodiacActiveHop {
  0%, 100% {
    transform: translateY(0) scale(1.08);
  }
  40% {
    transform: translateY(-7px) scale(1.16) rotate(-5deg);
  }
  70% {
    transform: translateY(-2px) scale(1.1) rotate(5deg);
  }
}

.zodiac-emoji-idle {
  animation: zodiacIdleFloat 3.2s ease-in-out infinite;
  will-change: transform;
}

.zodiac-emoji-active {
  animation: zodiacActiveHop 1.4s ease-in-out infinite;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .zodiac-emoji-idle,
  .zodiac-emoji-active {
    animation: none;
  }
}
</style>
