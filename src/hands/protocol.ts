/**
 * Hand Protocol - Contract between Reader choice and execution.
 * Implements the Guard concept: validates and executes Reader's chosen action.
 */

import { ActionChoice, ActionOption, ActionOutcome } from '../reader/actions'
import { TextWorld } from '../textworld'
import { Passage } from '../textworld'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export type HandStatus = 'resolved' | 'ambiguous' | 'empty' | 'stale' | 'refused' | 'error'

export interface HandRequest {
  requestId: string
  timestamp: number
  choiceId: string
  actionId: string
  actionType: ActionOption['type']
  targetPassageId: string | null
  // Anonymized context for Guard validation
  readerStateHash: string
  pressure: number
  uncertainty: number
}

export interface HandResponse {
  requestId: string
  status: HandStatus
  selectedActionId: string
  resolvedAnchorId: string | null
  source: {
    documentId: string
    version: string
    span: [number, number]
    text: string
  } | null
  confidence: number
  provenance: Record<string, unknown>
  errorMessage?: string
}

export interface GuardRule {
  ruleId: string
  name: string
  description: string
  validate: (request: HandRequest, context: GuardContext) => GuardResult
}

export interface GuardContext {
  textWorld: TextWorld
  visitedPassages: Set<string>
  currentPassageId: string | null
  sessionDuration: number
  actionCount: number
}

export interface GuardResult {
  allowed: boolean
  reason?: string
  modifiedAction?: Partial<HandRequest>
}

// ============================================================================
// Default Guard Rules
// ============================================================================

export function createDefaultGuards(): GuardRule[] {
  return [
    {
      ruleId: 'guard_valid_action',
      name: 'Valid Action',
      description: 'Action must be from the offered set',
      validate: (request, context) => {
        // In real implementation, check against offered actions
        return { allowed: true }
      }
    },
    {
      ruleId: 'guard_not_stale',
      name: 'Not Stale',
      description: 'Action must reference current passage',
      validate: (request, context) => {
        if (request.actionType === 'continue' || request.actionType === 'look_back' || request.actionType === 'structural_neighbor') {
          if (!context.currentPassageId) {
            return { allowed: false, reason: 'No current passage for relative action' }
          }
        }
        return { allowed: true }
      }
    },
    {
      ruleId: 'guard_session_limit',
      name: 'Session Action Limit',
      description: 'Prevent infinite loops',
      validate: (request, context) => {
        if (context.actionCount > 1000) {
          return { allowed: false, reason: 'Session action limit exceeded' }
        }
        return { allowed: true }
      }
    },
    {
      ruleId: 'guard_pressure_threshold',
      name: 'Pressure Threshold',
      description: 'Require minimum pressure for exploratory actions',
      validate: (request, context) => {
        if ((request.actionType === 'explore' || request.actionType === 'reference_link') && request.pressure < 0.1) {
          return { allowed: false, reason: 'Insufficient pressure for exploratory action' }
        }
        return { allowed: true }
      }
    }
  ]
}

// ============================================================================
// Hand Executor
// ============================================================================

export class HandExecutor {
  private textWorld: TextWorld
  private guards: GuardRule[] = []
  private requestLog: HandRequest[] = []
  private responseLog: HandResponse[] = []
  private maxLogSize = 10000

  constructor(textWorld: TextWorld) {
    this.textWorld = textWorld
    this.guards = createDefaultGuards()
  }

  addGuard(rule: GuardRule): void {
    this.guards.push(rule)
  }

  removeGuard(ruleId: string): void {
    this.guards = this.guards.filter(r => r.ruleId !== ruleId)
  }

  // ---------------------------------------------------------------------------
  // Main Execution
  // ---------------------------------------------------------------------------

  execute(choice: ActionChoice, context: GuardContext): HandResponse {
    const request: HandRequest = {
      requestId: `req_${uuidv4().slice(0, 8)}`,
      timestamp: Date.now(),
      choiceId: choice.choiceId,
      actionId: choice.selectedActionId,
      actionType: choice.selectedOption.type,
      targetPassageId: choice.selectedOption.targetPassageId,
      readerStateHash: this.hashState(choice.stateVector),
      pressure: choice.pressure,
      uncertainty: choice.uncertainty
    }

    // Run guards
    for (const guard of this.guards) {
      const result = guard.validate(request, context)
      if (!result.allowed) {
        const response: HandResponse = {
          requestId: request.requestId,
          status: 'refused',
          selectedActionId: request.actionId,
          resolvedAnchorId: null,
          source: null,
          confidence: 0,
          provenance: { refusedBy: guard.ruleId, reason: result.reason }
        }
        this.logRequest(request)
        this.logResponse(response)
        return response
      }
    }

    // Execute action
    const response = this.executeAction(request, context)
    
    this.logRequest(request)
    this.logResponse(response)
    return response
  }

  private executeAction(request: HandRequest, context: GuardContext): HandResponse {
    const { actionType, targetPassageId } = request

    try {
      let resolvedPassage: Passage | null = null
      let status: HandStatus = 'resolved'
      let confidence = 1.0

      switch (actionType) {
        case 'continue':
          resolvedPassage = this.resolveContinue(context.currentPassageId!)
          break
        case 'look_back':
          resolvedPassage = this.resolveContinue(context.currentPassageId!, -1)
          break
        case 'structural_neighbor':
          resolvedPassage = targetPassageId ? this.textWorld.getPassage(targetPassageId) || null : null
          break
        case 'reference_link':
          resolvedPassage = targetPassageId ? this.textWorld.getPassage(targetPassageId) || null : null
          break
        case 'return':
          resolvedPassage = targetPassageId ? this.textWorld.getPassage(targetPassageId) || null : null
          break
        case 'explore':
          resolvedPassage = targetPassageId ? this.textWorld.getPassage(targetPassageId) || null : null
          break
        case 'stop':
          return this.createResponse(request, 'resolved', null, null, 1.0, { action: 'stop' })
        case 'wait':
          return this.createResponse(request, 'resolved', null, null, 1.0, { action: 'wait' })
        default:
          return this.createResponse(request, 'error', null, null, 0, { error: 'Unknown action type' })
      }

      if (!resolvedPassage) {
        status = 'empty'
        confidence = 0
      } else if (resolvedPassage.passageId !== targetPassageId && targetPassageId) {
        status = 'ambiguous'
        confidence = 0.5
      }

      const source = resolvedPassage ? {
        documentId: resolvedPassage.documentId,
        version: resolvedPassage.versionId,
        span: resolvedPassage.span,
        text: resolvedPassage.text
      } : null

      return this.createResponse(request, status, resolvedPassage?.passageId || null, source, confidence, {
        actionType,
        targetPassageId
      })

    } catch (error) {
      return this.createResponse(request, 'error', null, null, 0, { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      })
    }
  }

  /** The next paragraph in the same document (step 1), or the previous one (step -1). */
  private resolveContinue(currentPassageId: string, step: 1 | -1 = 1): Passage | null {
    const current = this.textWorld.getPassage(currentPassageId)
    if (!current) return null

    // Get next paragraph in same document
    const passages = this.textWorld.getPassagesByDocument(current.documentId, current.versionId)
      .filter(p => p.level === 'paragraph')
      .sort((a, b) => a.span[0] - b.span[0])

    const currentIndex = passages.findIndex(p => p.passageId === currentPassageId)
    const target = currentIndex + step
    if (currentIndex >= 0 && target >= 0 && target < passages.length) {
      return passages[target]
    }

    return null
  }

  private createResponse(
    request: HandRequest,
    status: HandStatus,
    resolvedAnchorId: string | null,
    source: HandResponse['source'],
    confidence: number,
    provenance: Record<string, unknown>
  ): HandResponse {
    return {
      requestId: request.requestId,
      status,
      selectedActionId: request.actionId,
      resolvedAnchorId,
      source,
      confidence,
      provenance
    }
  }

  private hashState(vector: number[]): string {
    // Simple hash for logging
    let hash = 0
    for (const v of vector) {
      hash = ((hash << 5) - hash + Math.round(v * 1000)) | 0
    }
    return hash.toString(16)
  }

  private logRequest(request: HandRequest): void {
    this.requestLog.push(request)
    if (this.requestLog.length > this.maxLogSize) this.requestLog.shift()
  }

  private logResponse(response: HandResponse): void {
    this.responseLog.push(response)
    if (this.responseLog.length > this.maxLogSize) this.responseLog.shift()
  }

  // ---------------------------------------------------------------------------
  // Logs
  // ---------------------------------------------------------------------------

  getRequestLog(limit: number = 100): HandRequest[] {
    return this.requestLog.slice(-limit)
  }

  getResponseLog(limit: number = 100): HandResponse[] {
    return this.responseLog.slice(-limit)
  }

  getGuardRules(): GuardRule[] {
    return [...this.guards]
  }
}

// ============================================================================
// Hand Protocol Facade
// ============================================================================

export interface HandProtocol {
  execute(choice: ActionChoice, context: GuardContext): HandResponse
  addGuard(rule: GuardRule): void
  removeGuard(ruleId: string): void
}

export function createHandProtocol(textWorld: TextWorld): HandProtocol {
  return new HandExecutor(textWorld)
}