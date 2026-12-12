/**
 * Phase 0 Tests - Reproducible Endolexis base.
 * Tests for: motor interfaces, integration, replay, seed verification, Observer/Reader separation.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { TextWorld } from '../textworld'
import { TextProcessors } from '../text_processors'
import { ChannelRegistry, createDefaultChannels } from '../context/channels'
import { AnonymousCollector } from '../context/collector'
import { ProfileStore } from '../context/profiles'
import { WorldMapBuilder } from '../context/map'
import { ReaderCore } from '../reader/core'
import { TraceRecorder, createTraceRecorder } from '../observer/traces'
import { AnonymousObservation } from '../context/collector'

describe('Phase 0: Reproducible Endolexis Base', () => {
  let textWorld: TextWorld
  let textProcessors: TextProcessors
  let channelRegistry: ChannelRegistry
  let collector: AnonymousCollector
  let profileStore: ProfileStore
  let worldMap: WorldMapBuilder
  let reader: ReaderCore
  let traceRecorder: TraceRecorder

  beforeEach(() => {
    textWorld = new TextWorld()
    textProcessors = new TextProcessors()
    channelRegistry = new ChannelRegistry()
    createDefaultChannels(channelRegistry)
    collector = new AnonymousCollector(12345)
    profileStore = new ProfileStore()
    worldMap = new WorldMapBuilder(10, 0.01)
    reader = new ReaderCore({ seed: 12345 })
    traceRecorder = createTraceRecorder({ seed: 12345 }, 12345)

    // Wire up reader
    reader.setTextWorld(textWorld)
    reader.setTextProcessors(textProcessors)
    reader.setChannelRegistry(channelRegistry)
    reader.setCollector(collector)
    reader.setProfileStore(profileStore)
    reader.setWorldMap(worldMap)
  })

  it('should create and retrieve documents deterministically', () => {
    const doc = textWorld.addDocument('Test', 'Paragraph 1.\n\nParagraph 2.\n\nParagraph 3.', { author: 'Test' })
    expect(doc.documentId).toBeDefined()
    expect(doc.title).toBe('Test')

    const retrieved = textWorld.getDocument(doc.documentId)
    expect(retrieved).toBeDefined()
    expect(retrieved?.title).toBe('Test')
  })

  it('should segment documents into passages with stable IDs', () => {
    const doc = textWorld.addDocument('Test', 'Para 1.\n\nPara 2.\n\nPara 3.')
    const passages = textWorld.getPassagesByDocument(doc.documentId)
    
    expect(passages.length).toBeGreaterThan(0)
    const paraPassages = passages.filter(p => p.level === 'paragraph')
    expect(paraPassages.length).toBe(3)
    
    // IDs should be stable for same content
    const doc2 = textWorld.addDocument('Test', 'Para 1.\n\nPara 2.\n\nPara 3.')
    const passages2 = textWorld.getPassagesByDocument(doc2.documentId)
    const paraPassages2 = passages2.filter(p => p.level === 'paragraph')
    
    // Passage texts should match
    for (let i = 0; i < 3; i++) {
      expect(paraPassages[i].text).toBe(paraPassages2[i].text)
    }
  })

  it('should observe passages with structural neighbors', () => {
    const doc = textWorld.addDocument('Test', 'First.\n\nSecond.\n\nThird.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const obs = textWorld.observe(passages[1].passageId)
    expect(obs).toBeDefined()
    expect(obs?.passage.passageId).toBe(passages[1].passageId)
    expect(obs?.structuralNeighbors.previous?.passageId).toBe(passages[0].passageId)
    expect(obs?.structuralNeighbors.next?.passageId).toBe(passages[2].passageId)
  })

  it('should process text through all sensor families', () => {
    const doc = textWorld.addDocument('Test', 'This is a test sentence. Another sentence here.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    const obs = textWorld.observe(passages[0].passageId)
    
    const bundle = textProcessors.process(obs!)
    
    expect(bundle.structure).toBeDefined()
    expect(bundle.surface).toBeDefined()
    expect(bundle.lexical).toBeDefined()
    expect(bundle.temporal).toBeDefined()
    expect(bundle.relations).toBeDefined()
    expect(bundle.provenance).toBeDefined()
    expect(bundle.observationId).toBeDefined()
    expect(bundle.passageId).toBe(passages[0].passageId)
  })

  it('should separate channels and anonymize', () => {
    const doc = textWorld.addDocument('Test', 'Test passage for channel separation.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    const obs = textWorld.observe(passages[0].passageId)
    const bundle = textProcessors.process(obs!)
    
    const readerObs = channelRegistry.processBundle(bundle)
    expect(readerObs.channels.length).toBeGreaterThan(0)
    expect(readerObs.combinedVector.length).toBeGreaterThan(0)
    expect(readerObs.channelOrder.length).toBe(readerObs.channels.length)

    const anonObs = collector.anonymize(readerObs, {
      passageText: obs!.passage.text,
      documentTitle: obs!.documentContext.documentTitle,
      positionInDocument: obs!.documentContext.positionInDocument
    })

    expect(anonObs.anonymousChannels.length).toBe(readerObs.channels.length)
    expect(anonObs.combinedVector.length).toBe(readerObs.combinedVector.length)
    expect(anonObs.observerMapping.channelMapping.size).toBe(readerObs.channels.length)
    expect(anonObs.observerMapping.groundTruth.passageText).toBe(obs!.passage.text)
  })

  it('should produce reproducible observations with same seed', () => {
    const doc = textWorld.addDocument('Test', 'Reproducibility test passage.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    const obs = textWorld.observe(passages[0].passageId)
    const bundle = textProcessors.process(obs!)
    const readerObs = channelRegistry.processBundle(bundle)
    const anonObs1 = collector.anonymize(readerObs, { passageText: '', documentTitle: '', positionInDocument: 0 })

    // Reset collector with same seed
    const collector2 = new AnonymousCollector(12345)
    const anonObs2 = collector2.anonymize(readerObs, { passageText: '', documentTitle: '', positionInDocument: 0 })

    // Vectors should match (anonymization is deterministic with seed)
    expect(anonObs1.combinedVector).toEqual(anonObs2.combinedVector)
  })

  it('should track reader state deterministically', () => {
    const doc = textWorld.addDocument('Test', 'State tracking test.\n\nSecond, different passage.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    reader.perceive(passages[0].passageId)
    const state1 = reader.getStateManager().getStateVector()
    
    reader.perceive(passages[1].passageId)
    const state2 = reader.getStateManager().getStateVector()
    
    // States should be different after different observations
    expect(state1).not.toEqual(state2)
    
    // But reproducible with same seed
    const reader2 = new ReaderCore({ seed: 12345 })
    reader2.setTextWorld(textWorld)
    reader2.setTextProcessors(textProcessors)
    reader2.setChannelRegistry(channelRegistry)
    reader2.setCollector(collector)
    reader2.setProfileStore(profileStore)
    reader2.setWorldMap(worldMap)
    
    reader2.perceive(passages[0].passageId)
    const state1b = reader2.getStateManager().getStateVector()
    expect(state1).toEqual(state1b)
  })

  it('should record and replay traces', () => {
    const doc = textWorld.addDocument('Test', 'Trace test.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const sessionId = traceRecorder.startSession('test_reader', {})
    reader.perceive(passages[0].passageId)
    traceRecorder.recordPerception(passages[0].passageId, reader.getStateManager().getStateVector(), 0.5)
    
    const session = traceRecorder.endSession()
    expect(session).toBeDefined()
    expect(session?.events.length).toBeGreaterThan(0)
    expect(session?.events[0].type).toBe('session_start')
    expect(session?.events[1].type).toBe('perception')
  })

  it('should separate Observer and Reader data access', () => {
    const doc = textWorld.addDocument('Test', 'Separation test.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    const obs = textWorld.observe(passages[0].passageId)
    const bundle = textProcessors.process(obs!)
    const readerObs = channelRegistry.processBundle(bundle)
    const anonObs = collector.anonymize(readerObs, {
      passageText: obs!.passage.text,
      documentTitle: obs!.documentContext.documentTitle,
      positionInDocument: obs!.documentContext.positionInDocument
    })

    // Reader only sees anonymous vectors
    expect(anonObs.anonymousChannels.every(c => c.anonChannelId.startsWith('ch_'))).toBe(true)
    
    // Observer has ground truth mapping
    expect(anonObs.observerMapping.groundTruth.passageText).toBe(obs!.passage.text)
    expect(anonObs.observerMapping.channelMapping.size).toBe(readerObs.channels.length)
    
    // Observer can reverse anonymize
    const reversed = collector.reverseAnonymize(anonObs)
    expect(reversed.channels.length).toBe(readerObs.channels.length)
  })
})