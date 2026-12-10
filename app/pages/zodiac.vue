<script setup lang="ts">
const runtimeConfig = useRuntimeConfig()
const siteUrl = runtimeConfig.public?.siteUrl || 'https://sajuapp.co.kr'
const pageUrl = `${siteUrl}/zodiac`

useSeoMeta({
  title: '오늘의 띠별 운세 (12지신 · 출생연도별 무료 풀이)',
  description: '생년월일 입력 없이 내 띠를 클릭해 바로 확인하는 오늘의 띠별 운세! 쥐·소·호랑이·토끼·용·뱀·말·양·원숭이·닭·개·돼지띠 출생연도별 정통 명리학 일진 풀이를 매일 무료로 제공합니다.',
  ogTitle: '오늘의 띠별 운세 (12지신 · 출생연도별) | 사주앱',
  ogDescription: '12지신 바둑판에서 내 띠를 클릭하면 오늘의 일진과 출생연도별 십신 맞춤 운세를 즉시 확인할 수 있습니다.',
  ogType: 'website',
  ogUrl: pageUrl,
  ogImage: `${siteUrl}/seo-newyear-2027.jpg`,
  twitterCard: 'summary_large_image',
  twitterImage: `${siteUrl}/seo-newyear-2027.jpg`
})

useHead({
  link: [{ rel: 'canonical', href: pageUrl }]
})
</script>

<template>
  <div class="min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-10">
    <!-- 상단 페이지 헤더 -->
    <header class="text-center space-y-3">
      <div class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold border pg-border" :class="['bg-amber-500/10 text-amber-800', 'dark:bg-amber-400/10 dark:text-amber-300']">
        <span>☯</span>
        <span>정통 명리 12지신 일진(日辰) 분석</span>
      </div>
      <h1 :class="['text-xl sm:text-4xl font-serif-kr font-bold tracking-tight', 'text-slate-900', 'dark:text-[#FFDE9E]']">
        오늘의 띠별 운세 &amp; 출생연도별 풀이
      </h1>
      <p :class="['text-xs sm:text-base max-w-2xl mx-auto leading-relaxed', 'text-slate-600', 'dark:text-slate-300']">
        매일 바뀌는 오늘의 60갑자 일진을 바탕으로, 12지신의 합·충·형·파·해와 출생연도별 십신(十神) 작용을 정통 명리학 원리로 즉시 계산.
      </p>
    </header>

    <!-- 12띠 바둑판 및 출생연도별 운세 메인 컴포넌트 -->
    <ZodiacFortuneGrid />

    <!-- 띠별 운세 원리 안내 섹션 -->
    <section
      :class="[
        'p-5 sm:p-7 rounded-2xl border space-y-4',
        'bg-slate-50/90 border-slate-200',
        'dark:bg-[#11162B]/80 dark:border-slate-800'
      ]"
    >
      <h2 :class="['text-base sm:text-lg font-serif-kr font-bold', 'text-slate-900', 'dark:text-[#FFDE9E]']">
        같은 띠라도 출생연도별로 오늘의 운세가 다른 이유
      </h2>
      <p :class="['text-xs sm:text-sm leading-relaxed', 'text-slate-600', 'dark:text-slate-300']">
        전통 명리학에서 띠는 태어난 해의 <strong>지지(地支 · 12지신)</strong>를 의미하지만, 각 출생연도에는 하늘의 기운인 <strong>천간(天干 · 10천간)</strong>이 함께 결합되어 고유한 60갑자를 이룹니다. 예를 들어 같은 뱀띠(巳)라도 1953년은 계사(癸巳·수), 1965년은 을사(乙巳·목), 1977년은 정사(丁巳·화), 1989년은 기사(己巳·토), 2001년은 신사(辛巳·금)로 타고난 천간 오행이 서로 다릅니다.
      </p>
      <p :class="['text-xs sm:text-sm leading-relaxed', 'text-slate-600', 'dark:text-slate-300']">
        본 띠별 운세는 오늘의 일진 지지와 띠 지지의 합·충 조화로 <strong>띠 전체의 흐름</strong>을 살피고, 각 출생연도의 천간과 오늘 일진 천간의 <strong>십신(비견·겁재·식신·상관·편재·정재·편관·정관·편인·정인)</strong> 관계를 결합하여 세대별로 세분화된 하루 처세 가이드를 제공합니다.
      </p>
    </section>
  </div>
</template>

