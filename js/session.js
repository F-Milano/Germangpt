export function eligible(record, review, status) {
  return review ? !!record && (!status || String(record.known) === status) : !record
}

export function expose(record, id) {
  return {id, known:record?.known ?? null, exposures:(record?.exposures || 0)+1,
    lastPractice:new Date().toISOString()}
}

export const acquisition = ['target','speak','source','target','speak']
export const consolidation = ['source','recall','target','speak','rate']

// Invalidate outstanding callbacks before cancel(), which may itself fire an error.
export class AudioSteps {
  token = 0
  stop() {
    this.token++
    clearTimeout(this.timer)
    window.speechSynthesis?.cancel()
  }
  wait(ms, done) {
    this.timer = setTimeout(done, ms)
  }
  say(text, lang, rate, done, failed) {
    const token = ++this.token
    const utterance = this.voice = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = rate
    let start = performance.now()
    utterance.onstart = () => start = performance.now()
    const finish = callback => {
      if (token !== this.token) return
      clearTimeout(this.timer)
      this.token++
      callback()
    }
    utterance.onend = () => finish(() => done(performance.now()-start))
    utterance.onerror = () => finish(failed)
    this.timer = setTimeout(() => finish(failed), 60000)
    speechSynthesis.speak(utterance)
  }
}