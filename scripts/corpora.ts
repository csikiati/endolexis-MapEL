/** Corpora for the observation runs (observer-side tooling, not part of the app). */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { SAMPLE_DOCS } from '../src/sample_docs'

const ROOT = join(__dirname, '..')

/**
 * Hungarian literature unrelated to Olvasó (public domain, supplied by Attila):
 * the five parts of Gárdonyi's Egri csillagok (the ending joined to the fifth;
 * name lists and glossary left out) and Petőfi's János vitéz.
 */
function literature() {
  const dir = join(ROOT, 'corpus', 'hu')
  const egri = readFileSync(join(dir, 'gardonyi_egri_csillagok.txt'), 'utf-8')
  const parts = egri.split(/^\*\*\* (?=[A-ZÁÉÍÓÖŐÚÜŰ])/m).slice(2)
  const docs: Array<{ title: string; content: string; metadata: Record<string, unknown> }> = []
  for (const part of parts) {
    const title = part.slice(0, part.indexOf(' +++')).trim()
    if (/NÉVSORA|NÉVTELENEK|TÖRÖK SZAVAK/.test(title)) continue
    const body = part.slice(part.indexOf('+++') + 3).replace(/^\*\*\* \d+ \+\+\+$/gm, '').replace(/\n{3,}/g, '\n\n').trim()
    if (title === 'BEFEJEZÉS' && docs.length) docs[docs.length - 1].content += '\n\n' + body
    else docs.push({ title: `Egri csillagok – ${title}`, content: body, metadata: { source: 'gardonyi_egri_csillagok.txt' } })
  }
  const vitez = readFileSync(join(dir, 'petofi_janos_vitez.txt'), 'utf-8')
  docs.push({ title: 'János vitéz', content: vitez.replace(/^\d+$/gm, '').replace(/\n{3,}/g, '\n\n').trim(), metadata: { source: 'petofi_janos_vitez.txt' } })
  return docs
}

export function corpus(name: string) {
  if (name === 'sample') return SAMPLE_DOCS
  if (name === 'literature') return literature()
  // 'references': Attila's own Hungarian notes on Olvasó: a larger, real, heading-structured corpus.
  const dir = join(ROOT, 'References')
  return readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => ({
    title: f.replace(/\.md$/, ''),
    content: readFileSync(join(dir, f), 'utf-8'),
    metadata: { source: f }
  }))
}

