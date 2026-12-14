<script setup lang="ts">
import { ref } from 'vue'

interface SubItem {
  subtitle: string
  content: string
}

interface AccordionItem {
  id: string
  title: string
  badge: string
  summary?: string
  quote?: string
  content?: string
  items?: SubItem[]
}

// 초기 상태에서는 모든 아코디언이 닫혀있도록 null 설정
const openAccordionIndex = ref<number | null>(null)

const toggleAccordion = (index: number) => {
  if (openAccordionIndex.value === index) {
    openAccordionIndex.value = null
  } else {
    openAccordionIndex.value = index
  }
}

const historyAccordions: AccordionItem[] = [
  {
    id: 'yisunshin',
    title: '⚔️ 이순신 장군 (조선) — 난중일기에 남은 마음의 평정과 위기 대비',
    badge: '조선 수군 통제사',
    summary: '이순신 장군은 임진왜란 중 가족의 안위나 전황이 걱정될 때, 윷 같은 도구를 던져 나온 조합으로 괘를 보는 \'척자점(擲字占)\'을 쳤으며 『난중일기』에는 총 12차례의 점괘 기록이 남아 있습니다. 이 점법이 주역과 어떻게 이어지는지는 학계에서 하나로 정리되지 않았으나, 위기 앞에서 점을 대하던 장군의 태도는 매우 시사적입니다.',
    items: [
      {
        subtitle: '• 아들 면(葂)의 병세를 걱정하며 친 점괘 (1594년 7월 13일)',
        content: '상황: 『난중일기』 갑오년 7월 13일 기록에 따르면, 비가 계속 내리던 날 이순신 장군은 홀로 앉아 아들 면의 병세를 염려하며 척자점을 쳤습니다.\n점괘: 첫 번째로 \'여견군왕(如見君王·임금을 뵙는 것 같다)\'이 나와 \'아주 좋았다\'고 적었고, 거듭 친 두 번째에서도 \'여야득등(如夜得燈·밤에 등불을 얻은 것 같다)\'이라는 길한 괘를 얻었습니다. 이는 극심한 불안 속에서 마음을 다잡는 데 큰 도움이 되었을 것입니다.'
      },
      {
        subtitle: '• 위기 속에서 마음을 정돈하는 태도',
        content: '장군에게 점은 운명에 모든 것을 맡기는 맹신이 아니라, 생사가 오가는 전장의 극심한 불안 속에서 마음을 가다듬고 냉철한 전략을 이어가기 위한 심리적 버팀목이었습니다.'
      }
    ]
  },
  {
    id: 'confucius',
    title: '📖 공자 (고대 중국) — 점괘의 길흉이 아니라 덕(德)과 의리(義理)를 구하다',
    badge: '유교의 성인',
    summary: '『사기』 공자세가에 따르면 공자는 말년에 『주역』에 깊이 심취하여 책을 묶은 가죽 끈이 세 번이나 끊어질 정도(위편삼절·韋編三絶)로 읽었습니다. 마왕퇴 출토 백서 『요(要)』편에서 제자 자공이 "평소 덕의를 강조하시던 스승님께서 왜 노년에 주역을 좋아하십니까?"라고 묻자 공자는 이런 취지로 답했습니다(의역).',
    quote: '"내가 주역을 좋아하는 것은 점괘의 길흉 때문이 아니라, 그 속에 담긴 덕(德)과 의리(義理)를 구하기 때문이다. 점치는 이들(사무·史巫)과 내가 걷는 길은 같을지 몰라도, 도달하는 귀착점은 완전히 다르다(同塗而殊歸)."',
    content: '공자는 『논어』 자로편에서도 주역 항괘의 구절을 인용한 뒤 "점칠 것도 없다(不占而已矣)"고 했으며, 덕을 닦지 않는 사람에게는 점괘가 해답이 되지 못한다는 취지로 읽는 해석이 많습니다. 공자에게 주역은 미래를 맞추는 요행이 아니라 스스로를 비추어 보는 성찰의 거울이었습니다.'
  },
  {
    id: 'dasan',
    title: '✍️ 다산 정약용 (조선) — 강진 유배지에서 학문으로 승화시킨 주역',
    badge: '조선 실학의 거두',
    summary: '조선 후기 실학의 거두 다산 정약용은 강진 유배 시절(1801~1818), 가문이 폐족이 되는 극한의 시련 속에서 『주역』을 깊이 연구했습니다.',
    items: [
      {
        subtitle: '• 추이·물상·호체·효변(四箋)으로 점서의 원리를 재해석',
        content: '정약용은 주역을 미신으로 치부하지도, 맹목적으로 의존하지도 않았습니다. 대신 고대 점서(占筮)의 원리와 괘효의 변화 법칙을 추이·물상·호체·효변이라는 네 가지 해석법(사전·四箋)으로 철저히 분석하고 체계화했습니다.'
      },
      {
        subtitle: '• 조선 주역학의 대표적 성과 『주역사전』 완성 (1808년)',
        content: '그는 유배지의 고독을 방대한 주역 해석서인 『주역사전(周易四箋)』 집필(1808년 완성 후 지속 개정)로 승화시켰으며, 이는 오늘날 조선 주역 학문의 대표적인 성과로 꼽힙니다.'
      }
    ]
  },
  {
    id: 'summary',
    title: '💡 요약: 위인들에게 \'주역과 점복\'이란?',
    badge: '피흉추길의 지혜',
    summary: '역사 속 위인들이 주역과 점복을 대한 태도는 오늘날의 맹목적인 기복신앙과 결이 다릅니다.',
    content: '이들이 추구한 \'피흉추길(避凶趨吉·재앙을 피하고 길함을 쫓음)\'은 꼼수나 도망이 아니라 \'스스로의 마음을 바르게 다잡고, 지금이 나아갈 때인지 기다릴 때인지 타이밍을 읽는 것\'이었습니다.'
  }
]
</script>

<template>
  <div :class="['mt-6 pt-5 border-t border-amber-500/30', 'dark:border-emerald-500/30']">
    <!-- 헤더 안내 -->
    <div class="flex items-center gap-2 mb-2">
      <span class="text-base sm:text-lg">📜</span>
      <h4 :class="['font-serif-kr font-bold text-sm sm:text-base text-amber-900', 'dark:text-emerald-200']">
        역사 속 위인들의 주역 점괘 활용 사례
      </h4>
      <span :class="['text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-800 border border-amber-500/30 font-semibold ml-auto shrink-0', 'dark:bg-emerald-900/60 dark:text-emerald-200 dark:border-emerald-500/40']">
        위인의 지혜
      </span>
    </div>
    <p :class="['text-xs text-amber-900/80 mb-4 leading-relaxed font-medium', 'dark:text-emerald-100/90']">
      성인들은 주역을 단순 미신이 아닌 위기 상황에서 마음을 정돈하고 미래 전략을 구상하는 지혜의 나침반으로 삼았습니다. 아래 제목을 클릭하시면 세부 이야기를 보실 수 있습니다.
    </p>

    <!-- 아코디언 항목 목록 -->
    <div class="space-y-2.5">
      <div
        v-for="(item, idx) in historyAccordions"
        :key="item.id"
        :class="[
          'rounded-xl border transition-all duration-300 overflow-hidden',
          openAccordionIndex === idx 
            ? ['border-amber-500/50 bg-amber-500/10 shadow-md', 'dark:bg-emerald-950/80 dark:border-emerald-400/60'] 
            : ['border-amber-500/20 bg-white/60 hover:border-amber-500/40 hover:bg-amber-500/5', 'dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40']
        ]"
      >
        <!-- 아코디언 버튼 -->
        <button
          type="button"
          class="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer select-none"
          @click="toggleAccordion(idx)"
        >
          <div class="flex items-center gap-2 min-w-0">
            <span :class="['font-serif-kr font-bold text-xs sm:text-sm text-gray-900 truncate', 'dark:text-emerald-50']">
              {{ item.title }}
            </span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span :class="['hidden sm:inline-block text-[10px] sm:text-[11px] px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-900 font-semibold', 'dark:bg-emerald-900/80 dark:text-emerald-200 dark:border-emerald-500/40']">
              {{ item.badge }}
            </span>
            <UIcon
              name="i-heroicons-chevron-down"
              :class="[
                'w-4 h-4 sm:w-5 sm:h-5 text-amber-600 transition-transform duration-300',
                'dark:text-emerald-300',
                openAccordionIndex === idx ? 'rotate-180' : 'rotate-0'
              ]"
            />
          </div>
        </button>

        <!-- 펼쳐지는 영역 -->
        <div
          v-show="openAccordionIndex === idx"
          :class="['px-3.5 sm:px-4 pb-4 pt-1 text-xs sm:text-sm leading-relaxed border-t border-amber-500/20 space-y-3', 'dark:border-emerald-500/30']"
        >
          <!-- 하이라이트 요약 박스 -->
          <p v-if="item.summary" :class="['font-medium text-amber-950 bg-amber-500/10 p-3 rounded-lg border border-amber-500/30 shadow-xs', 'dark:text-emerald-100 dark:bg-emerald-900/70 dark:border-emerald-500/40']">
            {{ item.summary }}
          </p>

          <!-- 세부 사건 리스트 (이순신 장군 / 다산 정약용 등) -->
          <div v-if="item.items" class="space-y-2.5 pt-1">
            <div
              v-for="(sub, sIdx) in item.items"
              :key="sIdx"
              :class="['p-3 rounded-lg bg-white/80 border border-amber-500/20 shadow-xs', 'dark:bg-emerald-950/80 dark:border-emerald-500/30']"
            >
              <h5 :class="['font-bold text-xs sm:text-sm text-amber-800 mb-1.5 flex items-center gap-1.5', 'dark:text-emerald-200']">
                {{ sub.subtitle }}
              </h5>
              <p :class="['whitespace-pre-line text-xs sm:text-sm text-gray-700 leading-relaxed font-medium', 'dark:text-emerald-100/95']">
                {{ sub.content }}
              </p>
            </div>
          </div>

          <!-- 명언 / 인용구 영역 -->
          <blockquote
            v-if="item.quote"
            :class="['p-3 my-2 border-l-4 border-amber-500 bg-amber-500/10 italic text-xs sm:text-sm font-serif-kr text-amber-950 rounded-r-lg font-medium shadow-xs', 'dark:bg-emerald-900/70 dark:text-emerald-100 dark:border-emerald-400']"
          >
            {{ item.quote }}
          </blockquote>

          <!-- 본문 상세 및 결론 -->
          <p v-if="item.content" :class="['text-xs sm:text-sm text-gray-700 leading-relaxed font-medium pt-1', 'dark:text-emerald-100/95']">
            {{ item.content }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
