const el = id => document.getElementById(id)
const click = id => el(id).click()
const check = (v,msg) => { if (!v) throw Error(msg) }
let voice, timer
Object.defineProperty(window,'speechSynthesis',{value:{cancel(){}, speak(u){voice=u}}})
window.SpeechSynthesisUtterance = class { constructor(text){this.text=text} }
function speak(lang) {
  check(voice.lang === lang,'expected '+lang)
  voice.onstart()
  voice.onend()
}
const ready = setInterval(()=>{
  if (!el('level')) return
  clearInterval(ready)
  try {
    window.setTimeout = fn => { timer = fn }
    check(el('count').textContent.startsWith('30 '),'count')
    check(document.querySelectorAll('#basic select').length===3 && !el('advanced'),'three filters')
    el('grammar').value='weil'
    el('grammar').dispatchEvent(new Event('change',{bubbles:true}))
    check(el('count').textContent.startsWith('2 '),'grammar')
    el('level').value='B1'
    el('topic').value='Work'
    el('topic').dispatchEvent(new Event('change',{bubbles:true}))
    check(el('count').textContent.startsWith('1 '),'combined filters')
    click('reset')
    check(el('count').textContent.startsWith('30 '),'reset')
    el('level').value='B1'
    el('topic').value='Work'
    click('start')
    check(el('position').textContent==='1 / 8','filter')
    const stale = voice
    click('toggle')
    stale.onend()
    check(!localStorage.length,'paused')
    click('toggle')
    speak('de-DE')
    speak('en-US')
    speak('de-DE')
    check(el('position').textContent==='2 / 8','auto')
    click('prev')
    click('next')
    click('exit')
    click('review')
    el('status').value='null'
    click('start')
    speak('en-US')
    timer()
    check(!el('answer').textContent,'hidden')
    speak('de-DE')
    check(el('answer').textContent,'revealed')
    timer()
    click('unknown')
    click('known')
    timer()
    const record = JSON.parse(localStorage.getItem('germangpt.v3.DE-101'))
    check(record.known && record.exposures===2,'record')
    check(el('stage').textContent==='Session complete','finished')
    document.body.textContent='PASS'
  } catch(e) { document.body.textContent=e.stack }
},50)
