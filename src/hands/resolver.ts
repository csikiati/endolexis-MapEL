/**
 * Coordinate Resolver - Resolves opaque action IDs to concrete text anchors.
 * Implements the deterministic resolution logic from the Hand protocol.
 */

import { TextWorld, Passage } from '../textworld'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface ResolutionRequest {
  requestId: string
  actionId: string
  actionType: string
  targetAnchorId: string | null // Opaque identifier from Reader
  readerContext: {
    currentPassageId: string | null
    visitedPassages: string[]
    pressure: number
    uncertainty: number
  }
  timestamp: number
}

export interface ResolutionResult {
  requestId: string
  status: 'resolved' | 'ambiguous' | 'empty' | 'stale' | 'refused' | 'error'
  selectedActionId: string
  resolvedAnchorId: string | null
  source: {
    documentId: string
    version: string
    span: [number, number]
    text: string
    passage: Passage
  } | null
  confidence: number
  provenance: Record<string, unknown>
  // Resolution path for audit
  resolutionPath: ResolutionStep[]
}

export interface ResolutionStep {
  step: number
  description: string
  input: unknown
  output: unknown
  timestamp: number
}

// ============================================================================
// Resolver
// ============================================================================

export class CoordinateResolver {
  private textWorld: TextWorld
  private resolutionLog: ResolutionResult[] = []
  private maxLogSize = 5000

  constructor(textWorld: TextWorld) {
    this.textWorld = textWorld
  }

  // ---------------------------------------------------------------------------
  // Main Resolution
  // ---------------------------------------------------------------------------

  resolve(request: ResolutionRequest): ResolutionResult {
    const path: ResolutionStep[] = []
    const addStep = (desc: string, input: unknown, output: unknown) => {
      path.push({ step: path.length + 1, description: desc, input, output, timestamp: Date.now() })
    }

    addStep('Resolution started', { actionType: request.actionType, targetAnchorId: request.targetAnchorId }, {})

    let result: ResolutionResult

    try {
      switch (request.actionType) {
        case 'continue':
          result = this.resolveContinue(request, addStep)
          break
        case 'look_back':
          result = this.resolveContinue(request, addStep, -1)
          break
        case 'structural_neighbor':
        case 'reference_link':
        case 'return':
        case 'explore':
          result = this.resolveDirectAnchor(request, addStep)
          break
        case 'stop':
        case 'wait':
          result = this.createResult(request, 'resolved', null, null, 1.0, { action: request.actionType }, path)
          break
        default:
          result = this.createResult(request, 'error', null, null, 0, { error: 'Unknown action type' }, path)
      }
    } catch (error) {
      result = this.createResult(request, 'error', null, null, 0, { 
        error: error instanceof Error ? error.message : 'Resolution error' 
      }, path)
    }

    this.resolutionLog.push(result)
    if (this.resolutionLog.length > this.maxLogSize) this.resolutionLog.shift()

    return result
  }

  // ---------------------------------------------------------------------------
  // Resolution Strategies
  // ---------------------------------------------------------------------------

  private resolveContinue(request: ResolutionRequest, addStep: (d: string, i: unknown, o: unknown) => void, step: 1 | -1 = 1): ResolutionResult {
    const currentPassageId = request.readerContext.currentPassageId
    if (!currentPassageId) {
      return this.createResult(request, 'stale', null, null, 0, { reason: 'No current passage' }, [])
    }

    const current = this.textWorld.getPassage(currentPassageId)
    if (!current) {
      return this.createResult(request, 'stale', null, null, 0, { reason: 'Current passage not found' }, [])
    }

    addStep('Find next structural passage', { currentPassageId, level: current.level }, {})

    // Get next paragraph in same document
    const passages = this.textWorld.getPassagesByDocument(current.documentId, current.versionId)
      .filter(p => p.level === 'paragraph')
      .sort((a, b) => a.span[0] - b.span[0])

    const currentIndex = passages.findIndex(p => p.passageId === currentPassageId)
    addStep('Locate current index', { currentIndex, totalPassages: passages.length }, { currentIndex })

    if (currentIndex >= 0 && currentIndex + step >= 0 && currentIndex + step < passages.length) {
      const nextPassage = passages[currentIndex + step]
      addStep('Resolve next passage', { nextPassageId: nextPassage.passageId }, { resolved: true })
      return this.createResult(request, 'resolved', nextPassage.passageId, this.toSource(nextPassage), 1.0, {}, [])
    }

    addStep('No next passage', {}, { atEnd: true })
    return this.createResult(request, 'empty', null, null, 0, { reason: step > 0 ? 'End of document' : 'Start of document' }, [])
  }

  private resolveDirectAnchor(request: ResolutionRequest, addStep: (d: string, i: unknown, o: unknown) => void): ResolutionResult {
    const targetAnchorId = request.targetAnchorId
    if (!targetAnchorId) {
      return this.createResult(request, 'ambiguous', null, null, 0, { reason: 'No target anchor provided' }, [])
    }

    addStep('Direct anchor lookup', { targetAnchorId }, {})

    const passage = this.textWorld.getPassage(targetAnchorId)
    if (!passage) {
      addStep('Anchor not found', { targetAnchorId }, { found: false })
      return this.createResult(request, 'empty', null, null, 0, { reason: 'Target passage not found' }, [])
    }

    addStep('Anchor found', { passageId: passage.passageId }, { found: true })

    // Verify passage still exists in current version
    const currentVersion = this.textWorld.getCurrentVersion(passage.documentId)
    if (currentVersion && passage.versionId !== currentVersion.versionId) {
      addStep('Version mismatch', { passageVersion: passage.versionId, currentVersion: currentVersion.versionId }, { stale: true })
      return this.createResult(request, 'stale', passage.passageId, this.toSource(passage), 0.5, { reason: 'Passage version outdated' }, [])
    }

    return this.createResult(request, 'resolved', passage.passageId, this.toSource(passage), 1.0, {}, [])
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private toSource(passage: Passage): ResolutionResult['source'] {
    return {
      documentId: passage.documentId,
      version: passage.versionId,
      span: passage.span,
      text: passage.text,
      passage
    }
  }

  private createResult(
    request: ResolutionRequest,
    status: ResolutionResult['status'],
    resolvedAnchorId: string | null,
    source: ResolutionResult['source'],
    confidence: number,
    provenance: Record<string, unknown>,
    path: ResolutionStep[]
  ): ResolutionResult {
    return {
      requestId: request.requestId,
      status,
      selectedActionId: request.actionId,
      resolvedAnchorId,
      source,
      confidence,
      provenance: { ...provenance, resolvedAt: Date.now() },
      resolutionPath: path
    }
  }

  // ---------------------------------------------------------------------------
  // Batch Resolution (for testing)
  // ---------------------------------------------------------------------------

  resolveBatch(requests: ResolutionRequest[]): ResolutionResult[] {
    return requests.map(req => this.resolve(req))
  }

  // ---------------------------------------------------------------------------
  // Logs
  // ---------------------------------------------------------------------------

  getResolutionLog(limit: number = 100): ResolutionResult[] {
    return this.resolutionLog.slice(-limit)
  }

  // ---------------------------------------------------------------------------
  // Deterministic Replay
  // ---------------------------------------------------------------------------

  replayResolution(requestId: string): ResolutionResult | null {
    return this.resolutionLog.find(r => r.requestId === requestId) || null
  }

  verifyDeterministic(request: ResolutionRequest, expectedResult: ResolutionResult): boolean {
    const actual = this.resolve(request)
    // Compare key fields (excluding timestamps)
    return actual.status === expectedResult.status &&
           actual.resolvedAnchorId === expectedResult.resolvedAnchorId &&
           actual.confidence === expectedResult.confidence
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createCoordinateResolver(textWorld: TextWorld): CoordinateResolver {
  return new CoordinateResolver(textWorld)
}