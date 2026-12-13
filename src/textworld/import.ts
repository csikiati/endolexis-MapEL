/**
 * Turning text files into documents for the text world.
 *
 * - Encoding: UTF-8 if the bytes are valid UTF-8, otherwise Latin-2
 *   (ISO-8859-2), which older Hungarian texts often use.
 * - Line ends are normalized and single line breaks inside a paragraph are
 *   kept; paragraphs are separated by blank lines, as the text world expects.
 * - Texts in the Hungarian Electronic Library (MEK) format, with part markers
 *   like `*** ELSŐ RÉSZ - ... +++`, are split into one document per part.
 *   Numbered chapter markers (`*** 12 +++`) and the table of contents are
 *   dropped. Any other text becomes one document.
 */

export interface ImportedDocument {
  title: string
  content: string
  metadata: Record<string, unknown>
}

export function decodeText(bytes: Uint8Array): string {
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    text = new TextDecoder('iso-8859-2').decode(bytes)
  }
  return text.replace(/^﻿/, '').replace(/\r\n?/g, '\n')
}

const PART = /^\*\*\* (.+?) \+\+\+\s*$/gm

export function textToDocuments(fileName: string, text: string): ImportedDocument[] {
  const base = fileName.replace(/\.[^.]+$/, '').replace(/^[0-9a-f]{8}-/, '').replace(/_/g, ' ').trim() || 'Szöveg'
  const tidy = (body: string) => body
    .replace(/^\*\*\* \d+ \+\+\+\s*$/gm, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const markers = Array.from(text.matchAll(PART)).filter(m => !/^\d+$/.test(m[1].trim()))
  if (markers.length < 2) {
    const content = tidy(text)
    return content ? [{ title: base, content, metadata: { source: fileName } }] : []
  }

  const docs: ImportedDocument[] = []
  markers.forEach((m, i) => {
    const title = m[1].trim()
    if (/^TARTALOM$/i.test(title)) return
    const start = (m.index ?? 0) + m[0].length
    const end = i + 1 < markers.length ? markers[i + 1].index ?? text.length : text.length
    const content = tidy(text.slice(start, end))
    if (content) docs.push({ title: `${base} – ${title}`, content, metadata: { source: fileName, part: i } })
  })
  return docs
}
