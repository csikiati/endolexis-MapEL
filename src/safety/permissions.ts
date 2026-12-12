/**
 * Permissions System - Document and operation access control.
 */

import { TextWorld } from '../textworld'

// ============================================================================
// Types
// ============================================================================

export interface AccessPolicy {
  policyId: string
  name: string
  description: string
  // Document-level rules
  documentRules: DocumentAccessRule[]
  // Operation-level rules
  operationRules: OperationAccessRule[]
  // Default behavior
  defaultAllow: boolean
}

export interface DocumentAccessRule {
  ruleId: string
  documentPattern: string // Glob pattern or exact documentId
  permissions: DocumentPermission[]
  conditions: AccessCondition[]
}

export interface OperationAccessRule {
  ruleId: string
  operation: 'read' | 'write' | 'delete' | 'navigate' | 'speak'
  targetType: 'document' | 'passage' | 'relation' | 'version'
  permissions: OperationPermission[]
  conditions: AccessCondition[]
}

export type DocumentPermission = 'read' | 'write' | 'delete' | 'version' | 'metadata'
export type OperationPermission = 'allow' | 'deny' | 'require_approval'

export interface AccessCondition {
  type: 'time' | 'ip' | 'role' | 'attribute' | 'custom'
  operator: 'equals' | 'not_equals' | 'contains' | 'matches' | 'gt' | 'lt'
  attribute: string
  value: unknown
}

export interface AccessRequest {
  requestId: string
  readerId: string
  operation: OperationAccessRule['operation']
  targetType: OperationAccessRule['targetType']
  targetId: string // documentId, passageId, etc.
  timestamp: number
  context: Record<string, unknown>
}

export interface AccessDecision {
  requestId: string
  allowed: boolean
  decision: 'allow' | 'deny' | 'require_approval'
  matchedPolicy: string | null
  matchedRules: string[]
  reason: string
  expiresAt: number | null
}

// ============================================================================
// Access Control Manager
// ============================================================================

export class AccessControlManager {
  private policies: Map<string, AccessPolicy> = new Map()
  private defaultPolicy: AccessPolicy
  private decisionLog: AccessDecision[] = []
  private maxLogSize = 10000

  constructor() {
    this.defaultPolicy = this.createDefaultPolicy()
  }

  private createDefaultPolicy(): AccessPolicy {
    return {
      policyId: 'default',
      name: 'Default Policy',
      description: 'Allow all read operations, deny write/delete',
      documentRules: [
        {
          ruleId: 'default_read_all',
          documentPattern: '*',
          permissions: ['read'],
          conditions: []
        }
      ],
      operationRules: [
        {
          ruleId: 'default_read_ops',
          operation: 'read',
          targetType: 'document',
          permissions: ['allow'],
          conditions: []
        },
        {
          ruleId: 'default_read_passage',
          operation: 'read',
          targetType: 'passage',
          permissions: ['allow'],
          conditions: []
        },
        {
          ruleId: 'default_navigate',
          operation: 'navigate',
          targetType: 'passage',
          permissions: ['allow'],
          conditions: []
        },
        {
          ruleId: 'default_write_deny',
          operation: 'write',
          targetType: 'document',
          permissions: ['deny'],
          conditions: []
        }
      ],
      defaultAllow: true
    }
  }

  // ---------------------------------------------------------------------------
  // Policy Management
  // ---------------------------------------------------------------------------

  addPolicy(policy: AccessPolicy): void {
    this.policies.set(policy.policyId, policy)
  }

  removePolicy(policyId: string): boolean {
    if (policyId === 'default') return false
    return this.policies.delete(policyId)
  }

  getPolicy(policyId: string): AccessPolicy | undefined {
    return this.policies.get(policyId)
  }

  // ---------------------------------------------------------------------------
  // Access Evaluation
  // ---------------------------------------------------------------------------

  evaluate(request: AccessRequest): AccessDecision {
    // Check policies in order (most specific first)
    const policies = [this.defaultPolicy, ...Array.from(this.policies.values())]
      .sort((a, b) => b.documentRules.length - a.documentRules.length)

    for (const policy of policies) {
      // Check document rules
      for (const docRule of policy.documentRules) {
        if (this.matchPattern(request.targetId, docRule.documentPattern)) {
          if (this.checkConditions(request, docRule.conditions)) {
            if (docRule.permissions.includes('read') && request.operation === 'read') {
              return this.createDecision(request, 'allow', policy.policyId, [docRule.ruleId], 'Document rule allows read')
            }
          }
        }
      }

      // Check operation rules
      for (const opRule of policy.operationRules) {
        if (opRule.operation === request.operation && opRule.targetType === request.targetType) {
          if (this.checkConditions(request, opRule.conditions)) {
            for (const perm of opRule.permissions) {
              if (perm === 'allow') {
                return this.createDecision(request, 'allow', policy.policyId, [opRule.ruleId], 'Operation rule allows')
              } else if (perm === 'deny') {
                return this.createDecision(request, 'deny', policy.policyId, [opRule.ruleId], 'Operation rule denies')
              } else if (perm === 'require_approval') {
                return this.createDecision(request, 'require_approval', policy.policyId, [opRule.ruleId], 'Requires approval')
              }
            }
          }
        }
      }
    }

    // Default
    return this.createDecision(request, this.defaultPolicy.defaultAllow ? 'allow' : 'deny', 'default', [], 'Default policy')
  }

  private matchPattern(target: string, pattern: string): boolean {
    if (pattern === '*') return true
    if (pattern === target) return true
    // Simple glob support
    const regex = pattern
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.')
    return new RegExp(`^${regex}$`).test(target)
  }

  private checkConditions(request: AccessRequest, conditions: AccessCondition[]): boolean {
    for (const condition of conditions) {
      const contextValue = request.context[condition.attribute]
      if (contextValue === undefined) return false

      let match = false
      switch (condition.operator) {
        case 'equals':
          match = contextValue === condition.value
          break
        case 'not_equals':
          match = contextValue !== condition.value
          break
        case 'contains':
          match = String(contextValue).includes(String(condition.value))
          break
        case 'matches':
          match = new RegExp(String(condition.value)).test(String(contextValue))
          break
        case 'gt':
          match = Number(contextValue) > Number(condition.value)
          break
        case 'lt':
          match = Number(contextValue) < Number(condition.value)
          break
      }
      if (!match) return false
    }
    return true
  }

  private createDecision(
    request: AccessRequest,
    decision: AccessDecision['decision'],
    policyId: string,
    rules: string[],
    reason: string
  ): AccessDecision {
    const allowed = decision === 'allow'
    const result: AccessDecision = {
      requestId: request.requestId,
      allowed,
      decision,
      matchedPolicy: policyId,
      matchedRules: rules,
      reason,
      expiresAt: null
    }
    this.decisionLog.push(result)
    if (this.decisionLog.length > this.maxLogSize) this.decisionLog.shift()
    return result
  }

  // ---------------------------------------------------------------------------
  // Batch Evaluation
  // ---------------------------------------------------------------------------

  evaluateBatch(requests: AccessRequest[]): AccessDecision[] {
    return requests.map(req => this.evaluate(req))
  }

  // ---------------------------------------------------------------------------
  // Audit
  // ---------------------------------------------------------------------------

  getDecisionLog(limit: number = 100): AccessDecision[] {
    return this.decisionLog.slice(-limit)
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
      policies: Array.from(this.policies.entries()),
      defaultPolicy: this.defaultPolicy,
      decisionLog: this.decisionLog.slice(-1000)
    })
  }

  static fromJSON(json: string): AccessControlManager {
    const data = JSON.parse(json)
    const manager = new AccessControlManager()
    manager.policies = new Map(data.policies || [])
    manager.defaultPolicy = data.defaultPolicy || manager.defaultPolicy
    manager.decisionLog = data.decisionLog || []
    return manager
  }
}

// ============================================================================
// Document-Level Permissions
// ============================================================================

export class DocumentPermissions {
  private textWorld: TextWorld
  private permissions: Map<string, Map<string, Set<string>>> = new Map() // documentId -> readerId -> permissions
  private publicDocuments: Set<string> = new Set()

  constructor(textWorld: TextWorld) {
    this.textWorld = textWorld
    // All documents public by default
    for (const doc of textWorld.getAllDocuments()) {
      this.publicDocuments.add(doc.documentId)
    }
  }

  grant(readerId: string, documentId: string, permission: string): void {
    if (!this.permissions.has(documentId)) {
      this.permissions.set(documentId, new Map())
    }
    if (!this.permissions.get(documentId)!.has(readerId)) {
      this.permissions.get(documentId)!.set(readerId, new Set())
    }
    this.permissions.get(documentId)!.get(readerId)!.add(permission)
  }

  revoke(readerId: string, documentId: string, permission: string): void {
    this.permissions.get(documentId)?.get(readerId)?.delete(permission)
  }

  check(readerId: string, documentId: string, permission: string): boolean {
    // Public documents allow read
    if (this.publicDocuments.has(documentId) && permission === 'read') {
      return true
    }
    return this.permissions.get(documentId)?.get(readerId)?.has(permission) || false
  }

  makePublic(documentId: string): void {
    this.publicDocuments.add(documentId)
  }

  makePrivate(documentId: string): void {
    this.publicDocuments.delete(documentId)
  }

  getDocumentReaders(documentId: string): Map<string, Set<string>> {
    return this.permissions.get(documentId) || new Map()
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createAccessControlManager(): AccessControlManager {
  return new AccessControlManager()
}

export function createDocumentPermissions(textWorld: TextWorld): DocumentPermissions {
  return new DocumentPermissions(textWorld)
}