<script setup lang="ts">
const runtimeConfig = useRuntimeConfig()
const pageUrl = `${runtimeConfig.public?.siteUrl || ''}/about`

useSeoMeta({
  title: '사이트 소개 - 일일운세 ✦ 天命',
  description: '전통 동양 철학(사주명리 및 주역 64괘)과 AI 맞춤 조언이 융합된 sajuapp.co.kr 일일운세 서비스를 소개합니다.',
  ogTitle: '사이트 소개 | 일일운세 ✦ 天命',
  ogDescription: '전통 동양 철학(사주명리 및 주역 64괘)과 AI 맞춤 조언이 융합된 sajuapp.co.kr 일일운세 서비스를 소개합니다.',
  ogUrl: pageUrl
})

useHead({
  link: [{ rel: 'canonical', href: pageUrl }]
})
</script>

<template>
  <div class="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
    <div :class="['p-6 sm:p-10 rounded-2xl border shadow-lg backdrop-blur-md', 'bg-white/90 border-amber-200/60', 'dark:bg-[#161B33]/90 dark:border-[#FFDE9E]/20']">
      
      <!-- 상단 브랜드 헤더 -->
      <div :class="['text-center mb-10 pb-6 border-b', 'border-amber-200/40', 'dark:border-slate-700/50']">
        <span class="inline-block seal-stamp text-xs px-2.5 py-1 mb-3">天命印</span>
        <h1 :class="['text-3xl sm:text-4xl font-serif-kr font-bold', 'text-amber-900', 'dark:text-[#FFDE9E]']">
          일일운세 ✦ 天命 (sajuapp.co.kr)
        </h1>
        <p :class="['mt-3 text-sm sm:text-base', 'text-slate-600', 'dark:text-slate-300']">
          수천 년 전통 동양 철학의 처세 지혜를 현대적인 AI 분석으로 다시 조명합니다.
        </p>
      </div>

      <div :class="['space-y-8 text-sm sm:text-base leading-relaxed', 'text-slate-700', 'dark:text-slate-300']">
        
        <!-- 서비스 개요 -->
        <section :class="['p-5 sm:p-6 rounded-xl border', 'bg-amber-50/50 border-amber-200/60', 'dark:bg-[#0F1226]/60 dark:border-amber-900/30']">
          <h2 :class="['text-xl font-serif-kr font-bold mb-3 flex items-center gap-2', 'text-amber-900', 'dark:text-[#FFDE9E]']">
            <UIcon name="i-heroicons-sparkles" :class="['w-5 h-5', 'text-amber-600', 'dark:text-[#FFDE9E]']" />
            <span>서비스 철학 및 특징</span>
          </h2>
          <p class="mb-3">
            <strong>sajuapp.co.kr</strong>은 동양의 정통 <strong>사주명리학(四柱命理學)</strong>과 <strong>주역 64괘(周易)</strong>의 원리를 현대적 감각으로 구현한 무료 일일 운세 서비스입니다.
          </p>
          <p>
            맹목적인 맹신이 아닌, 오늘 하루 나를 찾아오는 에너지 흐름(오행과 일진)을 이해하고 지혜롭게 마음을 다잡을 수 있도록 돕는 따뜻한 삶의 길잡이를 지향합니다.
          </p>
        </section>

        <!-- 주요 서비스 모듈 -->
        <section class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div :class="['p-5 rounded-xl border', 'bg-white border-amber-200/60', 'dark:bg-[#1A203C] dark:border-slate-700']">
            <h3 :class="['text-lg font-serif-kr font-bold mb-2 flex items-center gap-2', 'text-amber-800', 'dark:text-[#FFDE9E]']">
              <span class="text-amber-600">☯</span> 오늘의 사주명리
            </h3>
            <p :class="['text-xs sm:text-sm', 'text-slate-600', 'dark:text-slate-300']">
              사용자의 생년월일시로 계산된 <strong>일간(日干)</strong>과 오늘 날짜의 <strong>일진(日辰)</strong>이 만드는 십신(十神) 및 오행(木·火·土·金·水)의 생극제화 조화를 미세하게 분석합니다.
            </p>
          </div>

          <div :class="['p-5 rounded-xl border', 'bg-white border-amber-200/60', 'dark:bg-[#1A203C] dark:border-slate-700']">
            <h3 :class="['text-lg font-serif-kr font-bold mb-2 flex items-center gap-2', 'text-amber-800', 'dark:text-[#FFDE9E]']">
              <span class="text-amber-600">☰</span> 오늘의 주역 비결
            </h3>
            <p :class="['text-xs sm:text-sm', 'text-slate-600', 'dark:text-slate-300']">
              전통 3변 점대 드로우 방식으로 <strong>하괘 ➔ 상괘 ➔ 동효(動爻)</strong>를 도출하여 주역 64괘 중 오늘 나에게 건네는 변효의 지혜와 운세 총평을 생성합니다.
            </p>
          </div>
        </section>

        <!-- 학술적 원전 및 분석 근거 (EEAT 전문성 고지) -->
        <section :class="['p-5 sm:p-6 rounded-xl border', 'bg-white border-amber-200/60', 'dark:bg-[#1A203C] dark:border-slate-700']">
          <h2 :class="['text-xl font-serif-kr font-bold mb-3 flex items-center gap-2', 'text-amber-900', 'dark:text-[#FFDE9E]']">
            <UIcon name="i-heroicons-academic-cap" :class="['w-5 h-5', 'text-amber-600', 'dark:text-[#FFDE9E]']" />
            <span>동양철학 정통 학술 원전 및 분석 체계</span>
          </h2>
          <p class="mb-3 text-xs sm:text-sm">
            sajuapp.co.kr의 모든 운세 알고리즘과 백과사전 해설은 수백 년간 전해 내려온 정통 동양철학 고전(古典) 원전을 엄격히 준용합니다.
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div :class="['p-3 rounded-lg border', 'bg-amber-50/40 border-amber-200/50', 'dark:bg-[#0F1226]/50 dark:border-slate-700/60']">
              <div :class="['font-bold mb-1', 'text-amber-800', 'dark:text-amber-300']">📜 사주명리학(四柱命理學) 원전</div>
              <ul :class="['list-disc pl-4 space-y-0.5', 'text-slate-600', 'dark:text-slate-300']">
                <li>《연해자평(淵海子平)》 정통 자평명리 규격</li>
                <li>《자평진전(子平眞詮)》 격국과 상신·구신 체계</li>
                <li>《적천수(滴天髓)》 오행 생극제화와 한난조습</li>
                <li>12운성 양생음사(陽生陰死) 및 화토동궁(火土同宮) 표준 적용</li>
              </ul>
            </div>
            <div :class="['p-3 rounded-lg border', 'bg-amber-50/40 border-amber-200/50', 'dark:bg-[#0F1226]/50 dark:border-slate-700/60']">
              <div :class="['font-bold mb-1', 'text-amber-800', 'dark:text-amber-300']">📜 주역(周易) 64괘 원전</div>
              <ul :class="['list-disc pl-4 space-y-0.5', 'text-slate-600', 'dark:text-slate-300']">
                <li>《역경(易經)》 본문 괘사(卦辭) 및 384효 효사(爻辭)</li>
                <li>공자 십익(十翼) 중 단전(彖傳)·상전(象傳)·계사전(繫辭傳)</li>
                <li>변효(動爻) 중심의 현대적 실전 처세 조언</li>
                <li>3변 점대 드로우에 기반한 정통 괘상 도출</li>
              </ul>
            </div>
          </div>
        </section>

        <!-- 콘텐츠 편찬 및 학술 검수 원칙 (Editorial Principles & EEAT) -->
        <section :class="['p-5 sm:p-6 rounded-xl border', 'bg-white border-amber-200/60', 'dark:bg-[#1A203C] dark:border-slate-700']">
          <h2 :class="['text-xl font-serif-kr font-bold mb-3 flex items-center gap-2', 'text-amber-900', 'dark:text-[#FFDE9E]']">
            <UIcon name="i-heroicons-document-check" :class="['w-5 h-5', 'text-amber-600', 'dark:text-[#FFDE9E]']" />
            <span>콘텐츠 편찬 및 학술 검수 원칙</span>
          </h2>
          <div :class="['space-y-2.5 text-xs sm:text-sm', 'text-slate-600', 'dark:text-slate-300']">
            <p>
              sajuapp.co.kr은 이용자에게 신뢰할 수 있는 철학적 가이드를 제공하기 위해 다음과 같은 엄격한 편집 원칙을 준수합니다.
            </p>
            <ul :class="['list-disc pl-5 space-y-1.5 leading-relaxed', 'text-slate-700', 'dark:text-slate-300']">
              <li><strong>원전(原典) 직접 대조 원칙:</strong> 사주 60일주 및 주역 64괘의 모든 해설은 『주역』 본문·십익, 『이천역전』, 『주역본의』, 『자평진전』, 『적천수』 등 실존하는 고전 서적을 직접 대조하여 편찬하며, 검증되지 않은 가공의 논문명이나 소제목 인용을 배제합니다.</li>
              <li><strong>단식 판단 및 과장 배제:</strong> 살(煞)에 대한 공포 마케팅이나 확정적 미래 예언을 지양하며, 모든 괘와 일주를 '처세와 자기 성찰의 관점'에서 객관적으로 서술합니다.</li>
              <li><strong>의료·재정 독립성 및 면책:</strong> 건강과 재물에 관한 해설은 동양철학의 상징적 비유일 뿐 전문적인 진단이나 투자 권유가 아님을 분명히 밝히며, 질환이나 법률·금융 문제는 반드시 공인된 전문가의 상담을 받도록 안내합니다.</li>
              <li><strong>상시 정정 및 피드백 반영:</strong> 역학적 오류나 해석상 불명확한 점은 고객지원 채널을 통해 상시 접수받아 사실 확인 후 즉각 개정하고 있습니다.</li>
            </ul>
          </div>
        </section>

        <!-- 이용 팁 및 안내 (FAQ) -->
        <section>
          <h2 :class="['text-lg font-bold mb-3', 'text-amber-800', 'dark:text-amber-200']">자주 묻는 질문 (FAQ)</h2>
          <div class="space-y-4 text-xs sm:text-sm">
            <div class="border-l-4 border-amber-500 pl-4 py-1">
              <h4 :class="['font-bold', 'text-slate-900', 'dark:text-white']">Q. 운세는 하루에 몇 번 볼 수 있나요?</h4>
              <p :class="['mt-1', 'text-slate-600', 'dark:text-slate-400']">
                하루의 에너지를 차분하게 마주하실 수 있도록 <strong>매일 KST 자정(00:00)</strong>을 기점으로 운세 조회가 자동 리셋되어, 하루 1회 정성스런 운세 분석을 제공합니다.
              </p>
            </div>
            <div class="border-l-4 border-amber-500 pl-4 py-1">
              <h4 :class="['font-bold', 'text-slate-900', 'dark:text-white']">Q. 개인정보는 저장되나요?</h4>
              <p :class="['mt-1', 'text-slate-600', 'dark:text-slate-400']">
                아닙니다. 생년월일과 고민 등 입력하신 정보는 AI 실시간 분석 후 바로 소멸되며, 서버에 저장되지 않아 안심하고 이용하실 수 있습니다.
              </p>
            </div>
          </div>
        </section>

        <!-- 운영 주체 및 고객지원 (Support & Contact) -->
        <section :class="['p-5 sm:p-6 rounded-xl border', 'bg-amber-50/50 border-amber-200/60', 'dark:bg-[#0F1226]/60 dark:border-amber-900/30']">
          <h2 :class="['text-lg font-serif-kr font-bold mb-3 flex items-center gap-2', 'text-amber-900', 'dark:text-[#FFDE9E]']">
            <UIcon name="i-heroicons-envelope" :class="['w-5 h-5', 'text-amber-600', 'dark:text-[#FFDE9E]']" />
            <span>운영 주체 및 고객지원 안내</span>
          </h2>
          <div :class="['space-y-2 text-xs sm:text-sm', 'text-slate-600', 'dark:text-slate-300']">
            <p>
              <strong>서비스 명칭:</strong> 일일운세 ✦ 天命 (<a href="https://sajuapp.co.kr" :class="['underline', 'text-amber-700', 'dark:text-amber-300']">sajuapp.co.kr</a>)
            </p>
            <p>
              <strong>운영 목적:</strong> 전통 동양철학(사주명리 및 주역)의 처세 지혜를 대중에게 올바르고 유익하게 보급하고, 일상 속 긍정적인 자기 성찰을 돕는 무료 공공 지식 서비스
            </p>
            <p>
              <strong>공식 문의 및 고객지원:</strong> <a href="mailto:support@sajuapp.co.kr" :class="['font-bold underline', 'text-amber-700', 'dark:text-[#FFDE9E]']">support@sajuapp.co.kr</a>
            </p>
            <p :class="['text-[11px] pt-1', 'text-slate-500', 'dark:text-slate-400']">
              ※ 서비스 개선 제안, 콘텐츠 오류 제보, 기술적 문의 등은 위 고객지원 이메일로 접수해 주시면 영업일 기준 24~48시간 이내에 성심성의껏 답변드립니다.
            </p>
          </div>
        </section>

        <!-- 법적 면책 고지 (Disclaimer) -->
        <section :class="['p-4 rounded-xl border text-[11px] sm:text-xs leading-relaxed', 'bg-slate-50 border-slate-200 text-slate-500', 'dark:bg-[#13172c] dark:border-slate-800 dark:text-slate-400']">
          <p>
            <strong>면책 고지 (Disclaimer):</strong> 본 웹사이트에서 제공하는 사주명리, 주역 64괘 및 인공지능(AI) 생성 운세 결과는 오직 개인의 심리적 안정과 삶의 긍정적 성찰을 돕는 참고용 정보입니다. 본 서비스의 콘텐츠는 법률, 세무, 금융 투자, 의료 진단 등 전문적 판단을 대체할 수 없으며, 모든 최종 결정과 그에 따른 책임은 이용자 본인에게 있습니다.
          </p>
        </section>

      </div>

      <div :class="['mt-10 pt-6 border-t flex justify-center', 'border-amber-200/40', 'dark:border-slate-700/50']">
        <NuxtLink
          to="/"
          :class="[
            'inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-medium text-sm transition-colors shadow-md',
            'bg-emerald-700 text-emerald-100 hover:bg-emerald-800',
            'dark:bg-emerald-800 dark:text-emerald-200 dark:hover:bg-emerald-900'
          ]"
        >
          <UIcon name="i-heroicons-home" class="w-4 h-4" />
          <span>홈으로 가기</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
