/**
 * Phase 1 Tests - Deterministic TextWorld and Source-faithful Hand.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { TextWorld } from '../textworld'
import { HandExecutor, GuardContext } from '../hands/protocol'
import { CoordinateResolver } from '../hands/resolver'
import { Retriever } from '../hands/retriever'
import { Renderer, MockLLMGenerator } from '../hands/renderer'
import { ReaderCore } from '../reader/core'
import { TextProcessors } from '../text_processors'
import { ChannelRegistry, createDefaultChannels } from '../context/channels'
import { AnonymousCollector } from '../context/collector'
import { ProfileStore } from '../context/profiles'
import { WorldMapBuilder } from '../context/map'
import { ActionSelector } from '../reader/actions'
import { v4 as uuidv4 } from 'uuid'

describe('Phase 1: Deterministic TextWorld and Source-faithful Hand', () => {
  let textWorld: TextWorld
  let handExecutor: HandExecutor
  let resolver: CoordinateResolver
  let retriever: Retriever
  let renderer: Renderer
  let reader: ReaderCore
  let actionSelector: ActionSelector

  beforeEach(() => {
    textWorld = new TextWorld()
    handExecutor = new HandExecutor(textWorld)
    resolver = new CoordinateResolver(textWorld)
    retriever = new Retriever(textWorld)
    renderer = new Renderer()
    renderer.setLLMGenerator(new MockLLMGenerator())

    // Setup reader for action selection
    const textProcessors = new TextProcessors()
    const channelRegistry = new ChannelRegistry()
    createDefaultChannels(channelRegistry)
    const collector = new AnonymousCollector(12345)
    const profileStore = new ProfileStore()
    const worldMap = new WorldMapBuilder(10, 0.01)
    reader = new ReaderCore({ seed: 12345 })
    reader.setTextWorld(textWorld)
    reader.setTextProcessors(textProcessors)
    reader.setChannelRegistry(channelRegistry)
    reader.setCollector(collector)
    reader.setProfileStore(profileStore)
    reader.setWorldMap(worldMap)
    actionSelector = new ActionSelector(reader.getStateManager(), worldMap)
  })

  it('should resolve continue action to next paragraph', () => {
    const doc = textWorld.addDocument('Test', 'First paragraph.\n\nSecond paragraph.\n\nThird paragraph.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const result = resolver.resolve({
      requestId: 'test-1',
      actionId: 'act-1',
      actionType: 'continue',
      targetAnchorId: null,
      readerContext: {
        currentPassageId: passages[0].passageId,
        visitedPassages: [passages[0].passageId],
        pressure: 0.5,
        uncertainty: 0.3
      },
      timestamp: Date.now()
    })

    expect(result.status).toBe('resolved')
    expect(result.resolvedAnchorId).toBe(passages[1].passageId)
    expect(result.source).toBeDefined()
    expect(result.source?.text).toBe('Second paragraph.')
    expect(result.confidence).toBe(1.0)
  })

  it('should resolve structural neighbor correctly', () => {
    const doc = textWorld.addDocument('Test', 'Para 1.\n\nPara 2.\n\nPara 3.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const result = resolver.resolve({
      requestId: 'test-2',
      actionId: 'act-2',
      actionType: 'structural_neighbor',
      targetAnchorId: passages[2].passageId,
      readerContext: {
        currentPassageId: passages[0].passageId,
        visitedPassages: [passages[0].passageId],
        pressure: 0.5,
        uncertainty: 0.3
      },
      timestamp: Date.now()
    })

    expect(result.status).toBe('resolved')
    expect(result.resolvedAnchorId).toBe(passages[2].passageId)
    expect(result.source?.text).toBe('Para 3.')
  })

  it('should return empty for end of document', () => {
    const doc = textWorld.addDocument('Test', 'Only paragraph.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const result = resolver.resolve({
      requestId: 'test-3',
      actionId: 'act-3',
      actionType: 'continue',
      targetAnchorId: null,
      readerContext: {
        currentPassageId: passages[0].passageId,
        visitedPassages: [passages[0].passageId],
        pressure: 0.5,
        uncertainty: 0.3
      },
      timestamp: Date.now()
    })

    expect(result.status).toBe('empty')
    expect(result.resolvedAnchorId).toBeNull()
  })

  it('should retrieve exact source text', () => {
    const doc = textWorld.addDocument('Test', 'Exact source text retrieval test.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const passage = retriever.fetch(passages[0].passageId)
    expect(passage).toBeDefined()
    expect(passage?.text).toBe('Exact source text retrieval test.')
    expect(passage?.span).toEqual(passages[0].span)
    expect(passage?.documentId).toBe(doc.documentId)
  })

  it('should retrieve with provenance', () => {
    const doc = textWorld.addDocument('Test', 'Provenance test.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const result = retriever.fetchWithProvenance(passages[0].passageId)
    expect(result.status).toBe('success')
    expect(result.passage).toBeDefined()
    expect(result.passage?.text).toBe('Provenance test.')
    expect(result.provenance.requestedPassageId).toBe(passages[0].passageId)
  })

  it('should render verbatim without modification', async () => {
    const doc = textWorld.addDocument('Test', 'Verbatim rendering test.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const passage = retriever.fetch(passages[0].passageId)
    const render = await renderer.render({
      requestId: 'render-1',
      passage: passage!,
      mode: 'verbatim',
      options: { includeMetadata: true },
      timestamp: Date.now()
    })

    expect(render.mode).toBe('verbatim')
    expect(render.content).toBe('Verbatim rendering test.')
    expect(render.isGenerated).toBe(false)
    expect(render.provenance.originalText).toBe('Verbatim rendering test.')
  })

  it('should hand-execute with guard validation', () => {
    const doc = textWorld.addDocument('Test', 'Hand execution test.\n\nSecond paragraph.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    // Perceive first to set up reader state
    reader.perceive(passages[0].passageId)
    const choice = reader.chooseAction()
    
    expect(choice).toBeDefined()
    
    const guardContext: GuardContext = {
      textWorld,
      currentPassageId: passages[0].passageId,
      visitedPassages: new Set(reader.getVisitedPassages()),
      sessionDuration: 1000,
      actionCount: 1
    }

    const handResponse = handExecutor.execute(choice!, guardContext)
    expect(handResponse.status).toBe('resolved')
    expect(handResponse.resolvedAnchorId).toBeDefined()
  })

  it('should handle ambiguous resolution', () => {
    const result = resolver.resolve({
      requestId: 'test-ambiguous',
      actionId: 'act-amb',
      actionType: 'structural_neighbor',
      targetAnchorId: 'non-existent-passage',
      readerContext: {
        currentPassageId: null,
        visitedPassages: [],
        pressure: 0.5,
        uncertainty: 0.3
      },
      timestamp: Date.now()
    })

    expect(result.status).toBe('empty')
  })

  it('should be deterministic - same resolution twice yields same result', () => {
    const doc = textWorld.addDocument('Test', 'Determinism test.\n\nSecond para.')
    const passages = textWorld.getPassagesByDocument(doc.documentId).filter(p => p.level === 'paragraph')
    
    const req = {
      requestId: 'test-det',
      actionId: 'act-det',
      actionType: 'continue',
      targetAnchorId: null,
      readerContext: {
        currentPassageId: passages[0].passageId,
        visitedPassages: [passages[0].passageId],
        pressure: 0.5,
        uncertainty: 0.3
      },
      timestamp: Date.now()
    }

    const result1 = resolver.resolve(req)
    const result2 = resolver.resolve(req)
    
    expect(result1.status).toBe(result2.status)
    expect(result1.resolvedAnchorId).toBe(result2.resolvedAnchorId)
    expect(result1.confidence).toBe(result2.confidence)
  })
})