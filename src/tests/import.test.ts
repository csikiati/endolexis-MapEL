import { describe, it, expect } from 'vitest'
import { decodeText, textToDocuments } from '../textworld/import'

describe('Importing text files', () => {
  it('reads UTF-8, and Latin-2 when the bytes are not UTF-8', () => {
    expect(decodeText(new TextEncoder().encode('Gárdonyi Géza\r\nEgri'))).toBe('Gárdonyi Géza\nEgri')
    // "Gárdonyi Géza" in ISO-8859-2: á = 0xE1, é = 0xE9; ő = 0xF5
    const latin2 = new Uint8Array([0x47, 0xe1, 0x72, 0x64, 0x6f, 0x6e, 0x79, 0x69, 0x20, 0x47, 0xe9, 0x7a, 0x61, 0x20, 0xf5])
    expect(decodeText(latin2)).toBe('Gárdonyi Géza ő')
  })

  it('makes one document of a plain text', () => {
    const docs = textToDocuments('Petofi_Sandor_Janos_Vitez.txt', 'Első versszak.\n\n\n\nMásodik versszak.')
    expect(docs).toHaveLength(1)
    expect(docs[0].title).toBe('Petofi Sandor Janos Vitez')
    expect(docs[0].content).toBe('Első versszak.\n\nMásodik versszak.')
  })

  it('splits MEK-style books into parts and drops chapter numbers and contents', () => {
    const text = '*** TARTALOM +++\nELSŐ RÉSZ\n\n*** ELSŐ RÉSZ - A +++\n\n*** 1 +++\n\nEgy.\n\n*** 2 +++\n\nKettő.\n\n*** MÁSODIK RÉSZ - B +++\n\nHárom.'
    const docs = textToDocuments('b49c1807-Egri_Csillagok.txt', text)
    expect(docs.map(d => d.title)).toEqual(['Egri Csillagok – ELSŐ RÉSZ - A', 'Egri Csillagok – MÁSODIK RÉSZ - B'])
    expect(docs[0].content).toBe('Egy.\n\nKettő.')
  })
})
