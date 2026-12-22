import { acquisition, consolidation, eligible, AudioSteps } from './session.js'
import { read, encounter, assess } from './progress.js'

const $ = id => document.getElementById(id)
const languages = {en:['English','en-US'], de:['German','de-DE']}
const filters = {level:'Level', topic:'Topic', grammar:'Grammar construction'}
const audio = new AudioSteps()
let rows = [], queue = [], review = false, running = false, finished = false
let index, step, measured, elapsed, started, limit, counted, revealed
const sequence = () => review ? consolidation : acquisition
const current = () => queue[index]
const phase = () => sequence()[step]

function screen(id) {
  for (const page of ['setup','player','prefs']) $(page).hidden = page !== id
  $('settings').hidden = id === 'prefs'
  window.scrollTo(0,0)
}
let previous
$('settings').onclick = () => {
  previous = $('setup').hidden ? 'player' : 'setup'
  if (running) pause()
  screen('prefs')
}
$('done').onclick = () => {
  screen(previous)
  if (previous === 'player') render()
}
$('rate').oninput = $('factor').oninput = () => {
  for (const key of ['rate','factor']) $(key+'Value').value = $(key).value + '×'
}
$('rate').oninput()

function matches() {
  return rows.filter(row => eligible(read(row.id), review, $('status').value) &&
    Object.keys(filters).every(k => !$(k).value || $(k).value === row[k]))
}
function refresh() {
  $('group').hidden = !review
  $('acquire').setAttribute('aria-pressed', !review)
  $('review').setAttribute('aria-pressed', review)
  const target = languages[$('target').value][0]
  const source = languages[$('source').value][0]
  $('hint').textContent = review ? source+' → Recall → '+target+' → Repeat' :
    target+' → '+source+' → '+target
  const n = matches().length
  $('count').textContent = n ? n + (n === 1 ? ' sentence' : ' sentences') + ' available' :
    review ? 'No matches. Try Acquisition or change the filters.' : 'No new matches. Try Consolidation or change the filters.'
  $('start').disabled = !n
  $('start').textContent = 'Start session'
}
$('acquire').onclick = () => { review = false; refresh() }
$('review').onclick = () => { review = true; refresh() }
$('setup').onchange = refresh
$('reset').onclick = () => {
  for (const key of Object.keys(filters)) $(key).value = ''
  $('status').value = ''
  refresh()
}
for (const key of ['source','target']) {
  for (const [code,[name]] of Object.entries(languages)) $(key).add(new Option(name,code))
  $(key).onchange = () => {
    const other = key === 'target' ? 'source' : 'target'
    $(other).value = Object.keys(languages).find(code => code !== $(key).value)
  }
}
$('target').value = 'de'
for (let i=0; i<35; i++) {
  const bar = document.createElement('span')
  bar.style.height = 9 + Math.abs(Math.sin(i*1.7))*48*Math.sin(i*Math.PI/35) + 'px'
  $('wave').append(bar)
}
const labels = {speak:'Repeat aloud', recall:'Recall aloud', rate:'How did it go?'}
function render() {
  const row = current()
  $('meta').textContent = row.level + ' · ' + row.topic
  for (const [id,key,visible] of [['answer','target',$('show').checked && (!review || revealed)],
    ['meaning','source',$('translate').checked]]) {
    $(id).lang = $(key).value
    $(id).textContent = visible ? row[$(key).value] : ''
  }
  $('stage').textContent = finished ? 'Session complete' : !running ? 'Paused' :
    labels[phase()] || languages[$(phase()).value][0]
  $('position').textContent = (index+1) + ' / ' + queue.length
  $('progress').value = finished ? 1 : (index + step/sequence().length)/queue.length
  $('toggle').textContent = finished ? '✓' : running ? 'Ⅱ' : '▶'
  $('toggle').setAttribute('aria-label', finished ? 'Done' : running ? 'Pause' : 'Play')
  $('prev').disabled = !index || finished
  $('next').disabled = finished
  $('rating').hidden = finished || phase() !== 'rate'
}
function pause() {
  if (running) elapsed += performance.now()-started
  running = false
  audio.stop()
  render()
}
function advance() {
  if (step + 1 < sequence().length) {
    step++
    play()
  } else move(index+1)
}
function play() {
  if (!running) started = performance.now()
  running = true
  render()
  const key = phase()
  if (key === 'rate') return audio.wait(4000, advance)
  if (labels[key]) return audio.wait(Math.max(1000, measured * $('factor').value), advance)
  const lang = $(key).value
  audio.say(current()[lang], languages[lang][1], Number($('rate').value), ms => {
    measured = Math.max(800, ms)
    if (key === 'target' && !counted) {
      encounter(current().id)
      counted = true
    }
    advance()
  }, () => {
    pause()
    $('feedback').textContent = 'Speech interrupted. Check your device voices and press Play to retry.'
  }, () => { if (key === 'target') { revealed = true; render() } })
}
function move(to) {
  const resume = running
  pause()
  $('feedback').textContent = ''
  if (to >= queue.length || elapsed >= limit) {
    finished = true
    return render()
  }
  index = to
  step = 0
  counted = revealed = false
  if (resume) play()
  else render()
}
$('prev').onclick = () => move(index-1)
$('next').onclick = () => move(index+1)
$('toggle').onclick = () => {
  if (finished) return $('exit').click()
  $('feedback').textContent = ''
  if (running) pause()
  else play()
}
$('exit').onclick = () => { pause(); screen('setup'); refresh() }
for (const id of ['known','unknown']) $(id).onclick = () => {
  if (phase() !== 'rate') return
  assess(current().id, id === 'known')
  $('feedback').textContent = 'Saved · ' + $(id).textContent
}
$('start').disabled = true
$('start').onclick = () => {
  queue = matches()
  if (!queue.length) return refresh()
  limit = Number($('duration').value)*60000 || Infinity
  elapsed = index = step = 0
  counted = revealed = finished = false
  $('feedback').textContent = ''
  screen('player')
  play()
}
window.addEventListener('pagehide', () => { if (running) pause() })
async function init() {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
    throw Error('Speech synthesis unavailable. Try a browser with speech support.')
  const response = await fetch('data/sentences.json')
  if (!response.ok) throw Error('Missing sentence database')
  rows = await response.json()
  for (const [key,name] of Object.entries(filters)) {
    const label = document.createElement('label')
    label.textContent = name
    const select = document.createElement('select')
    select.id = key
    select.add(new Option('All',''))
    for (const value of [...new Set(rows.map(row => row[key]))].sort())
      select.add(new Option(value,value))
    label.append(select)
    $('basic').append(label)
  }
  refresh()
}
init().catch(error => { $('notice').textContent = error.message })
