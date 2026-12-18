import type { ModelMessage } from './interpret'

export async function supportsModel() {
  if (!window.isSecureContext || !navigator.gpu || !window.Worker) return false
  try {
    const adapter = await navigator.gpu.requestAdapter()
    return !!adapter?.features.has('shader-f16')
  } catch {
    return false
  }
}

export function consult(text: string, update: (message: ModelMessage) => void) {
  const worker = new Worker(new URL('./model.worker.ts', import.meta.url), { type: 'module' })
  let timeout: number
  let stopped = false
  function cancel() {
    stopped = true
    window.clearTimeout(timeout)
    worker.terminate()
  }
  function fail(timeout = false) {
    if (!stopped) {
      cancel()
      update({ type: 'error', stage: timeout ? 'timeout' : 'loading' })
    }
  }
  function waitForProgress() {
    window.clearTimeout(timeout)
    timeout = window.setTimeout(() => fail(true), 120_000)
  }
  worker.onmessage = ({ data }: MessageEvent<ModelMessage>) => {
    if (stopped) return
    if (data.type === 'result' || data.type === 'error') cancel()
    else waitForProgress()
    update(data)
  }
  worker.onerror = () => fail()
  worker.onmessageerror = () => fail()
  waitForProgress()
  worker.postMessage(text)
  return cancel
}
