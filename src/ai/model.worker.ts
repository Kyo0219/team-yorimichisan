import { CreateMLCEngine } from '@mlc-ai/web-llm'
import { instructions, interpret, modelId, schema, type ModelMessage } from './interpret'

// 「モデルを取得して探す」を押した後だけ生成される専用 Worker。
// 相談文はこの中だけで処理し、外部への問い合わせや履歴保存はしない。
function report(message: ModelMessage) {
  self.postMessage(message)
}

self.onmessage = async ({ data }: MessageEvent<string>) => {
  let stage: 'loading' | 'inference' = 'loading'
  try {
    const engine = await CreateMLCEngine(modelId, {
      initProgressCallback({ progress, text }) {
        report({ type: 'progress', percent: Math.min(100, Math.round(progress * 100)), loading: text.startsWith('Loading') })
      },
    }, { context_window_size: 2048 })
    stage = 'inference'
    report({ type: 'inferring' })
    const response = await engine.chat.completions.create({
      messages: [{ role: 'system', content: instructions }, { role: 'user', content: data }],
      temperature: 0,
      max_tokens: 100,
      extra_body: { enable_thinking: false },
      response_format: { type: 'json_object', schema },
    })
    const content = response.choices[0].message.content ?? ''
    report({ type: 'result', criteria: interpret(data, content) })
  } catch {
    report({ type: 'error', stage })
  }
}
