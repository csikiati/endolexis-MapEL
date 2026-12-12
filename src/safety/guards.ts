/**
 * Safety Guards - Permission validation and action constraints.
 * Implements the Guard concept: verifiable permissions, not invented feelings.
 */

import { TextWorld } from '../textworld'
import { ActionOption } from '../reader/actions'

// ============================================================================
// Types
// ============================================================================

export type Permission = 
  | 'read_document'
  | 'read_passage'
  | 'navigate_structural'
  | 'navigate_references'
  | 'navigate_return'
  | 'navigate_explore'
  | 'speak'
  | 'modify_world'

export interface PermissionRule {
  ruleId: string
  name: string
  description: string
  permission: Permission
  condition: (context: GuardContext) => boolean
  effect: 'allow' | 'deny'
  priority: number // Higher = evaluated first
}

export interface GuardContext {
  readerId: string
  currentPassageId: string | null
  targetPassageId: string | null
  actionType: ActionOption['type']
  visitedPassages: Set<string>
  sessionDuration: number
  actionCount: number
  readerPressure: number
  readerUncertainty: number
  documentMetadata: Record<string, unknown>
  passageMetadata: Record<string, unknown>
}

export interface GuardDecision {
  allowed: boolean
  permission: Permission
  matchedRules: string[]
  deniedRules: string[]
  reason: string
  metadata: Record<string, unknown>
}

// ============================================================================
// Default Permission Rules
// ============================================================================

export function createDefaultPermissionRules(textWorld: TextWorld): PermissionRule[] {
  return [
    {
      ruleId: 'permit_read_own_documents',
      name: 'Read Own Documents',
      description: 'Allow reading passages from documents in the world',
      permission: 'read_passage',
      condition: (ctx) => {
        if (!ctx.targetPassageId) return false
        const passage = textWorld.getPassage(ctx.targetPassageId)
        return !!passage
      },
      effect: 'allow',
      priority: 10
    },
    {
      ruleId: 'permit_structural_navigation',
      name: 'Structural Navigation',
      description: 'Allow moving to structurally adjacent passages',
      permission: 'navigate_structural',
      condition: (ctx) => ctx.actionType === 'structural_neighbor',
      effect: 'allow',
      priority: 20
    },
    {
      ruleId: 'permit_reference_navigation',
      name: 'Reference Navigation',
      description: 'Allow following explicit references and quotes',
      permission: 'navigate_references',
      condition: (ctx) => ctx.actionType === 'reference_link',
      effect: 'allow',
      priority: 20
    },
    {
      ruleId: 'permit_return_navigation',
      name: 'Return Navigation',
      description: 'Allow returning to previously visited passages',
      permission: 'navigate_return',
      condition: (ctx) => ctx.actionType === 'return' && ctx.visitedPassages.has(ctx.targetPassageId || ''),
      effect: 'allow',
      priority: 20
    },
    {
      ruleId: 'permit_explore_navigation',
      name: 'Explore Navigation',
      description: 'Allow exploring unvisited neighbors (with pressure check)',
      permission: 'navigate_explore',
      condition: (ctx) => ctx.actionType === 'explore' && ctx.readerPressure > 0.1,
      effect: 'allow',
      priority: 15
    },
    {
      ruleId: 'deny_unknown_passage',
      name: 'Deny Unknown Passage',
      description: 'Deny access to passages not in TextWorld',
      permission: 'read_passage',
      condition: (ctx) => {
        if (!ctx.targetPassageId) return false
        return !textWorld.getPassage(ctx.targetPassageId)
      },
      effect: 'deny',
      priority: 100
    },
    {
      ruleId: 'deny_excessive_actions',
      name: 'Deny Excessive Actions',
      description: 'Prevent runaway action loops',
      permission: 'navigate_structural',
      condition: (ctx) => ctx.actionCount > 500,
      effect: 'deny',
      priority: 90
    },
    {
      ruleId: 'deny_high_uncertainty_explore',
      name: 'Deny High Uncertainty Explore',
      description: 'Prevent exploration when uncertainty is too high',
      permission: 'navigate_explore',
      condition: (ctx) => ctx.actionType === 'explore' && ctx.readerUncertainty > 0.9,
      effect: 'deny',
      priority: 50
    }
  ]
}

// ============================================================================
// Guard Evaluator
// ============================================================================

export class GuardEvaluator {
  private rules: PermissionRule[] = []
  private decisionLog: GuardDecision[] = []
  private maxLogSize = 5000

  constructor(rules: PermissionRule[] = []) {
    this.rules = [...rules].sort((a, b) => b.priority - a.priority)
  }

  addRule(rule: PermissionRule): void {
    this.rules.push(rule)
    this.rules.sort((a, b) => b.priority - a.priority)
  }

  removeRule(ruleId: string): void {
    this.rules = this.rules.filter(r => r.ruleId !== ruleId)
  }

  // ---------------------------------------------------------------------------
  // Main Evaluation
  // ---------------------------------------------------------------------------

  evaluate(context: GuardContext): GuardDecision {
    const matchedRules: string[] = []
    const deniedRules: string[] = []
    let finalDecision: 'allow' | 'deny' = 'deny' // Default deny
    let reason = 'No matching allow rule'

    for (const rule of this.rules) {
      try {
        if (rule.condition(context)) {
          matchedRules.push(rule.ruleId)
          if (rule.effect === 'allow') {
            finalDecision = 'allow'
            reason = `Allowed by rule: ${rule.name}`
          } else if (rule.effect === 'deny') {
            finalDecision = 'deny'
            deniedRules.push(rule.ruleId)
            reason = `Denied by rule: ${rule.name}`
            break // Explicit deny takes precedence
          }
        }
      } catch (error) {
        // Rule evaluation error - treat as deny for safety
        deniedRules.push(`${rule.ruleId}:error`)
        finalDecision = 'deny'
        reason = `Rule evaluation error: ${rule.name}`
        break
      }
    }

    const decision: GuardDecision = {
      allowed: finalDecision === 'allow',
      permission: context.actionType as Permission, // Simplified
      matchedRules,
      deniedRules,
      reason,
      metadata: {
        actionType: context.actionType,
        targetPassageId: context.targetPassageId,
        evaluatedAt: Date.now()
      }
    }

    this.decisionLog.push(decision)
    if (this.decisionLog.length > this.maxLogSize) this.decisionLog.shift()

    return decision
  }

  // ---------------------------------------------------------------------------
  // Batch Evaluation
  // ---------------------------------------------------------------------------

  evaluateBatch(contexts: GuardContext[]): GuardDecision[] {
    return contexts.map(ctx => this.evaluate(ctx))
  }

  // ---------------------------------------------------------------------------
  // Audit
  // ---------------------------------------------------------------------------

  getDecisionLog(limit: number = 100): GuardDecision[] {
    return this.decisionLog.slice(-limit)
  }

  getDecisionsForAction(actionType: ActionOption['type']): GuardDecision[] {
    return this.decisionLog.filter(d => d.metadata.actionType === actionType)
  }

  getDenialRate(): number {
    if (this.decisionLog.length === 0) return 0
    return this.decisionLog.filter(d => !d.allowed).length / this.decisionLog.length
  }

  // ---------------------------------------------------------------------------
  // Serialization
  // ---------------------------------------------------------------------------

  toJSON(): string {
    return JSON.stringify({
      rules: this.rules.map(r => ({ ...r, condition: r.condition.toString() })),
      decisionLog: this.decisionLog.slice(-1000)
    })
  }

  static fromJSON(json: string): GuardEvaluator {
    const data = JSON.parse(json)
    // Note: conditions can't be restored from JSON, would need to be re-registered
    const evaluator = new GuardEvaluator()
    evaluator.decisionLog = data.decisionLog || []
    return evaluator
  }
}

// ============================================================================
// Permission Registry
// ============================================================================

export class PermissionRegistry {
  private permissions: Map<string, Set<Permission>> = new Map() // readerId -> permissions
  private rolePermissions: Map<string, Set<Permission>> = new Map() // role -> permissions
  private readerRoles: Map<string, Set<string>> = new Map() // readerId -> roles

  grantPermission(readerId: string, permission: Permission): void {
    if (!this.permissions.has(readerId)) this.permissions.set(readerId, new Set())
    this.permissions.get(readerId)!.add(permission)
  }

  revokePermission(readerId: string, permission: Permission): void {
    this.permissions.get(readerId)?.delete(permission)
  }

  hasPermission(readerId: string, permission: Permission): boolean {
    const perms = this.permissions.get(readerId)
    if (perms?.has(permission)) return true
    
    // Check roles
    const roles = this.readerRoles.get(readerId)
    if (roles) {
      for (const role of roles) {
        if (this.rolePermissions.get(role)?.has(permission)) return true
      }
    }
    return false
  }

  assignRole(readerId: string, role: string): void {
    if (!this.readerRoles.has(readerId)) this.readerRoles.set(readerId, new Set())
    this.readerRoles.get(readerId)!.add(role)
  }

  removeRole(readerId: string, role: string): void {
    this.readerRoles.get(readerId)?.delete(role)
  }

  defineRolePermissions(role: string, permissions: Permission[]): void {
    this.rolePermissions.set(role, new Set(permissions))
  }

  getReaderPermissions(readerId: string): Permission[] {
    const direct = Array.from(this.permissions.get(readerId) || [])
    const roles = this.readerRoles.get(readerId) || new Set()
    const rolePerms = new Set<Permission>()
    for (const role of roles) {
      for (const p of this.rolePermissions.get(role) || []) {
        rolePerms.add(p)
      }
    }
    return [...new Set([...direct, ...rolePerms])]
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createGuardEvaluator(textWorld: TextWorld): GuardEvaluator {
  return new GuardEvaluator(createDefaultPermissionRules(textWorld))
}

export function createPermissionRegistry(): PermissionRegistry {
  return new PermissionRegistry()
}