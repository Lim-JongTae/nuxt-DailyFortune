export default defineNuxtPlugin((nuxtApp) => {
  // 1. SSR 환경 대응: 서버 렌더링 시 'Failed to resolve directive: reveal' 경고 원천 차단
  if (import.meta.server) {
    nuxtApp.vueApp.directive('reveal', {
      getSSRProps() {
        return {}
      }
    })
    return
  }

  // 2. 클라이언트 환경 (IntersectionObserver 스크롤 리빌)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const fallbackTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>()

  const showElement = (el: HTMLElement) => {
    const timer = fallbackTimers.get(el)
    if (timer) {
      clearTimeout(timer)
      fallbackTimers.delete(el)
    }
    el.classList.add('is-visible')
    io.unobserve(el)
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          showElement(e.target as HTMLElement)
        }
      }
    },
    { threshold: 0.01, rootMargin: '0px' }
  )

  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement, { value }) {
      el.classList.add('reveal')
      if (value?.delay) el.style.transitionDelay = `${value.delay}ms`
      if (reduceMotion || el.getBoundingClientRect().top < window.innerHeight * 1.1) {
        el.classList.add('is-visible')
        return
      }
      io.observe(el)
      const timer = setTimeout(() => {
        showElement(el)
      }, 1200)
      fallbackTimers.set(el, timer)
    },
    unmounted(el: HTMLElement) {
      const timer = fallbackTimers.get(el)
      if (timer) {
        clearTimeout(timer)
        fallbackTimers.delete(el)
      }
      io.unobserve(el)
    }
  })
})
