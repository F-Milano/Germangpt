import { expose } from './session.js'

const key = 'germangpt.v3.'
const memory = new Map()
function warn() {
  document.querySelector('#notice').textContent = 'Storage unavailable. Changes may be lost on reload.'
}
export function read(id) {
  if (memory.has(id)) return memory.get(id)
  try {
    return JSON.parse(localStorage.getItem(key + id))
  } catch { warn() }
}
function save(record) {
  memory.set(record.id, record)
  try {
    localStorage.setItem(key + record.id, JSON.stringify(record))
  } catch { warn() }
}
export function encounter(id) { save(expose(read(id), id)) }
export function assess(id, known) { save({...read(id), known}) }
