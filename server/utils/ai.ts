import { recordAiUsageLog } from './stats'

export interface AiResponse {
  text: string;
  isAiGenerated: boolean;
  model?: string;
  latencyMs?: number;
}

export async function callAiModel(prompt: string, serviceType: string = 'general'): Promise<AiResponse> {
  // useRuntimeConfig()를 사용해야 Nuxt 프로덕션에서도 환경변수가 올바르게 주입됨
  const config = useRuntimeConfig()
  const aiapiflowBaseUrl = String(config.aiapiflowBaseUrl || process.env.AIAPIFLOW_BASE_URL || 'https://aiapiflow.com/v1').replace(/\/$/, '')
  const aiapiflowApiKey = String(config.aiapiflowApiKey || process.env.AIAPIFLOW_API_KEY || '').trim()
  const aiapiflowServiceModel = String(config.aiapiflowServiceModel || process.env.AIAPIFLOW_SERVICE_MODEL || 'claude-haiku-4-5-20251001').trim()
  const claudeEndPoint = String(config.claudeApiEndPoint || process.env.CLAUDE_API_END_POINT || 'https://api.anthropic.com').replace(/\/$/, '')
  const claudeApiKey = config.claudeApiKey || process.env.CLAUDE_API_KEY
  const claudeModel = config.claudeModel || process.env.CLAUDE_MODEL || 'claude-haiku-4-5-20251001'
  const geminiApiKey = config.geminiApiKey || process.env.GEMINI_API_KEY

  const timeout = Number(config.aiApiTimeoutMs) || Number(process.env.AI_API_TIMEOUT_MS) || 90000
  const maxTokens = Number(process.env.GEMINI_MAX_OUTPUT_TOKENS) || 3500

  // Helper: fetch with timeout
  const fetchWithTimeout = async (url: string, opts: any, timeoutMs: number) => {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await $fetch(url, { ...opts, signal: controller.signal })
      clearTimeout(timeoutId)
      return res
    } catch (error: any) {
      clearTimeout(timeoutId)
      if (error.name === 'AbortError' || error.code === 'ABORT_ERR') {
        throw new Error(`Request timeout after ${timeoutMs}ms`)
      }
      throw error
    }
  }

  // Helper: text quality check
  const isValidAiText = (text: string): boolean => {
    if (!text || text.trim().length < 40) return false
    // 단순 쉼표, 기호 또는 빈 마크다운 찌꺼기 방지
    const clean = text.replace(/```json[\s\S]*?```/gi, '').replace(/[,\s\n\r`]/g, '')
    return clean.length > 20
  }

  // 1. AIApiFlow API (1순위 - OpenAI 호환 게이트웨이: saju / iching / match 공통)
  if (aiapiflowApiKey) {
    const aiapiflowModels = [aiapiflowServiceModel, 'claude-sonnet-4-6']
      .filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx)

    for (const model of aiapiflowModels) {
      const startTime = Date.now()
      const endpoint = `${aiapiflowBaseUrl}/chat/completions`
      try {
        console.log('[AIApiFlow API] Request starting:', {
          endpoint,
          model,
          maxTokens,
          promptLength: prompt.length,
          timeout
        })

        const isReasoningModel = /claude-(sonnet|opus)-5/i.test(model)
        const requestBody: Record<string, any> = {
          model,
          max_tokens: maxTokens,
          messages: [{ role: 'user', content: prompt }]
        }
        if (!isReasoningModel) {
          requestBody.temperature = 0.7
        }

        const response: any = await fetchWithTimeout(
          endpoint,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${aiapiflowApiKey}`,
              'content-type': 'application/json'
            },
            body: requestBody
          },
          timeout
        )

        const elapsed = Date.now() - startTime
        const rawContent = response?.choices?.[0]?.message?.content
        const text = Array.isArray(rawContent)
          ? rawContent.map((p: any) => p?.text || '').join('\n').trim()
          : String(rawContent || '').trim()

        console.log('[AIApiFlow API] Response received:', {
          model: response?.model || model,
          elapsed: `${elapsed}ms`,
          textLength: text.length,
          finishReason: response?.choices?.[0]?.finish_reason,
          usage: response?.usage
        })

        if (isValidAiText(text)) {
          console.log(`[AIApiFlow API] ✅ Success using model: ${model} (${elapsed}ms)`)
          recordAiUsageLog({
            serviceType,
            provider: 'aiapiflow',
            model,
            status: 'success',
            statusCode: '200',
            latencyMs: elapsed
          }).catch(() => {})
          return { text, isAiGenerated: true, model, latencyMs: elapsed }
        }

        console.warn(`[AIApiFlow API] ⚠️ No valid text content using model: ${model}`)
        recordAiUsageLog({
          serviceType,
          provider: 'aiapiflow',
          model,
          status: 'error',
          statusCode: '204',
          errorMessage: 'No valid text content generated',
          latencyMs: elapsed
        }).catch(() => {})
      } catch (flowError: any) {
        const elapsed = Date.now() - startTime
        const errorMsg = flowError?.message || flowError?.data?.error?.message || String(flowError)
        const statusCode = flowError?.statusCode ||
                           flowError?.status ||
                           flowError?.response?.status ||
                           flowError?.data?.error?.code ||
                           'Unknown'

        const isRetryable = [429, 500, 503, 404].includes(Number(statusCode)) ||
                            /\b(429|500|503|404)\b/.test(String(errorMsg))

        console.error(`[AIApiFlow API Error] ❌ Model ${model} failed`, {
          elapsed: `${elapsed}ms`,
          message: errorMsg,
          statusCode,
          errorType: flowError?.name
        })

        recordAiUsageLog({
          serviceType,
          provider: 'aiapiflow',
          model,
          status: 'error',
          statusCode: String(statusCode),
          errorMessage: errorMsg,
          latencyMs: elapsed
        }).catch(() => {})

        if (isRetryable) {
          console.warn(`[AIApiFlow API] ⚠️ 모델 ${model} 오류(${statusCode}) 감지. 다음 예비 AIApiFlow 모델로 자동 전환합니다.`)
          continue
        }
      }
    }
    console.warn('[AIApiFlow API] ⚠️ AIApiFlow 시도 종료. 2순위 Gemini API로 전환하여 처리합니다.')
  } else {
    console.warn('[AIApiFlow API] ⚠️ AIAPIFLOW_API_KEY 미설정, 2순위 Gemini API로 진행합니다.')
  }

  // 2. Gemini API (2순위 fallback)
  if (geminiApiKey) {
    const configuredModel = (config.geminiModel || process.env.GEMINI_MODEL || '').trim()
    const defaultModels = [
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3.6-flash',
      'gemini-3.1-flash-lite'
    ]
    const models = configuredModel
      ? [configuredModel, ...defaultModels.filter(m => m !== configuredModel)]
      : defaultModels

    for (const model of models) {
      const startTime = Date.now()
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
        console.log('[Gemini API] Request starting:', {
          model,
          maxTokens: maxTokens,
          promptLength: prompt.length,
          timeout
        })

        const response: any = await fetchWithTimeout(
          endpoint,
          {
            method: 'POST',
            headers: {
              'x-goog-api-key': geminiApiKey,
              'content-type': 'application/json'
            },
            body: {
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: maxTokens
              }
            }
          },
          timeout
        )

        const elapsed = Date.now() - startTime
        const text = response?.candidates?.[0]?.content?.parts?.[0]?.text || ''

        console.log('[Gemini API] Response received:', {
          model,
          elapsed: `${elapsed}ms`,
          hasCandidates: !!response?.candidates?.length,
          textLength: text.length,
          finishReason: response?.candidates?.[0]?.finishReason
        })

        if (isValidAiText(text)) {
          console.log(`[Gemini API] ✅ Success using model: ${model} (${elapsed}ms)`)
          recordAiUsageLog({
            serviceType,
            provider: 'gemini',
            model,
            status: 'success',
            statusCode: '200',
            latencyMs: elapsed
          }).catch(() => {})
          return { text, isAiGenerated: true, model, latencyMs: elapsed }
        }
        console.warn(`[Gemini API] ⚠️ No valid text content using model: ${model}`)
        recordAiUsageLog({
          serviceType,
          provider: 'gemini',
          model,
          status: 'error',
          statusCode: '204',
          errorMessage: 'No valid text content generated',
          latencyMs: elapsed
        }).catch(() => {})
      } catch (geminiError: any) {
        const elapsed = Date.now() - startTime
        const errorMsg = geminiError?.message || geminiError?.data?.error?.message || String(geminiError)
        const statusCode = geminiError?.statusCode ||
                           geminiError?.status ||
                           geminiError?.response?.status ||
                           geminiError?.data?.error?.code ||
                           'Unknown'

        const is503 = statusCode === 503 || /\b503\b/.test(String(errorMsg))
        const is429 = statusCode === 429 || /\b429\b/.test(String(errorMsg))
        const is404 = statusCode === 404 || /\b404\b/.test(String(errorMsg))

        console.error(`[Gemini API Error] ❌ Model ${model} failed`, {
          elapsed: `${elapsed}ms`,
          message: errorMsg,
          statusCode,
          errorType: geminiError?.name,
          hint: is404 ? 'Model not found (404)' :
                is429 ? 'Rate limit exceeded (429)' :
                is503 ? 'Service Unavailable (503)' :
                (statusCode === 400 || /\b400\b/.test(String(errorMsg))) ? 'Invalid request format (400)' :
                geminiError?.name === 'AbortError' ? 'Request timeout' : undefined
        })

        // DB에 실패 로그 저장
        recordAiUsageLog({
          serviceType,
          provider: 'gemini',
          model,
          status: 'error',
          statusCode: String(statusCode),
          errorMessage: errorMsg,
          latencyMs: elapsed
        }).catch(() => {})

        // 503(서버 과부하), 429(요청 제한), 404 발생 시 다음 예비 Gemini 모델로 자동 폴백
        if (is503 || is429 || is404) {
          console.warn(`[Gemini API] ⚠️ 모델 ${model} 오류(${statusCode}) 감지. 다음 예비 Gemini 모델로 자동 전환합니다.`)
          continue
        }
      }
    }
    console.warn('[Gemini API] ⚠️ Gemini 시도 종료. 3순위 Claude API로 전환하여 처리합니다.')
  } else {
    console.warn('[Gemini API] ⚠️ GEMINI_API_KEY 미설정, 3순위 Claude API로 진행합니다.')
  }

  // 3. Claude API (3순위 fallback)
  if (claudeApiKey) {
    const startTime = Date.now()
    try {
      const endpoint = `${claudeEndPoint}/v1/messages`
      console.log('[Claude API] Request starting:', {
        endpoint,
        model: claudeModel,
        maxTokens: maxTokens,
        promptLength: prompt.length,
        timeout
      })

      const response: any = await fetchWithTimeout(endpoint, {
        method: 'POST',
        headers: {
          'x-api-key': claudeApiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        },
        body: {
          model: claudeModel,
          max_tokens: maxTokens,
          messages: [{ role: 'user', content: prompt }]
        }
      }, timeout)

      const elapsed = Date.now() - startTime
      console.log('[Claude API] Response received:', {
        elapsed: `${elapsed}ms`,
        hasContent: !!response?.content,
        contentLength: response?.content?.length,
        textLength: response?.content?.[0]?.text?.length,
        usage: response?.usage
      })

      const text = response?.content?.[0]?.text || ''
      if (isValidAiText(text)) {
        console.log(`[Claude API] ✅ Success - Valid text generated (${elapsed}ms)`)
        recordAiUsageLog({
          serviceType,
          provider: 'claude',
          model: claudeModel,
          status: 'success',
          statusCode: '200',
          latencyMs: elapsed
        }).catch(() => {})
        return { text, isAiGenerated: true, model: claudeModel, latencyMs: elapsed }
      }
      console.warn('[Claude API] ⚠️ Invalid or insufficient text content in response')
      recordAiUsageLog({
        serviceType,
        provider: 'claude',
        model: claudeModel,
        status: 'error',
        statusCode: '204',
        errorMessage: 'Invalid or insufficient text content in response',
        latencyMs: elapsed
      }).catch(() => {})
    } catch (claudeError: any) {
      const elapsed = Date.now() - startTime
      const errorMsg = claudeError?.message || claudeError?.data?.error?.message || String(claudeError)
      const statusCode = claudeError?.statusCode ||
                         claudeError?.status ||
                         claudeError?.response?.status ||
                         claudeError?.data?.error?.code ||
                         'Unknown'
      const errorData = claudeError?.data || claudeError?.response?.data

      console.error('[Claude API Error] ❌ Claude API failed', {
        elapsed: `${elapsed}ms`,
        endpoint: `${claudeEndPoint}/v1/messages`,
        message: errorMsg,
        statusCode,
        errorType: claudeError?.name,
        errorData: errorData ? JSON.stringify(errorData).slice(0, 200) : undefined,
        hint: (statusCode === 403 || /\b403\b/.test(String(errorMsg))) ? 'Dynamic IP blocked' :
              (statusCode === 429 || /\b429\b/.test(String(errorMsg))) ? 'Rate limit exceeded' :
              (statusCode === 401 || /\b401\b/.test(String(errorMsg))) ? 'Invalid API key' :
              claudeError?.name === 'AbortError' ? 'Request timeout' : undefined
      })

      recordAiUsageLog({
        serviceType,
        provider: 'claude',
        model: claudeModel,
        status: 'error',
        statusCode: String(statusCode),
        errorMessage: errorMsg,
        latencyMs: elapsed
      }).catch(() => {})
    }
  } else {
    console.warn('[Claude API] ⚠️ No API key configured')
  }

  console.error('[AI Models] ❌ All AI services failed or unavailable')
  return { text: '', isAiGenerated: false }
}
