/**
 * World Map - Relational/geometric representation of text world.
 * Builds and maintains the Reader's learned map of the text world.
 */

import { Passage, Relation } from '../textworld'
import { ReaderInput } from './collector'
import { SensorProfile } from './profiles'
import { VisualizationProjection } from '../visualization/projection'
import { v4 as uuidv4 } from 'uuid'

// ============================================================================
// Types
// ============================================================================

export interface MapNode {
  nodeId: string
  passageId: string
  profileId: string
  position: number[] // Coordinates in map space (learned)
  visitCount: number
  lastVisitTime: number
  firstVisitTime: number
  // Learned properties
  clusterId: string | null
  centrality: number
}

export interface MapEdge {
  edgeId: string
  sourceId: string
  targetId: string
  weight: number // Connection strength
  relationTypes: string[] // Types of relations supporting this edge
  traversalCount: number
  lastTraversalTime: number
  // Learned properties
  isBidirectional: boolean
  predictiveness: number // How well this edge predicts next state
}

export interface WorldMap {
  nodes: Map<string, MapNode>
  edges: Map<string, MapEdge>
  // Map metadata
  dimensionCount: number
  isGeometric: boolean // Whether positions are geometric coordinates
  lastUpdated: number
  version: number
  projection: VisualizationProjection | null // Per-session projection for landscape
}

export interface NavigationContext {
  currentNodeId: string | null
  candidateNodes: MapNode[]
  edgeWeights: Map<string, number> // edgeId -> weight
  uncertainty: number
}

// ============================================================================
// World Map Builder
// ============================================================================

export class WorldMapBuilder {
  private map: WorldMap
  /** Lookups for large worlds: nodes by passage, and each node's edges in the order they were made. */
  private byPassage = new Map<string, MapNode>()
  private edgesOf = new Map<string, MapEdge[]>()
  private readonly initialDimensions: number
  private readonly learningRate: number

  constructor(initialDimensions: number = 10, learningRate: number = 0.01) {
    this.initialDimensions = initialDimensions
    this.learningRate = learningRate
    this.map = {
      nodes: new Map(),
      edges: new Map(),
      dimensionCount: initialDimensions,
      isGeometric: false,
      lastUpdated: Date.now(),
      version: 0,
      projection: null
    }
  }

  setProjection(projection: VisualizationProjection): void {
    this.map.projection = projection
  }

  getMap(): WorldMap {
    return this.map
  }

  // ============================================================================
  // Node Management
  // ============================================================================

  ensureNode(passageId: string, profileId: string, observation: ReaderInput): MapNode {
    let node = this.byPassage.get(passageId)
    
    if (!node) {
      // Initialize position from observation vector (first N dimensions)
      const position = observation.combinedVector.slice(0, this.initialDimensions)
      // Pad if needed
      while (position.length < this.initialDimensions) position.push(0)

      node = {
        nodeId: `node_${uuidv4().slice(0, 8)}`,
        passageId,
        profileId,
        position,
        visitCount: 0,
        lastVisitTime: 0,
        firstVisitTime: Date.now(),
        clusterId: null,
        centrality: 0
      }
      this.addNode(node)
    }

    // Update visit info
    node.visitCount++
    node.lastVisitTime = Date.now()
    node.profileId = profileId // Update to latest profile

    return node
  }

  private addNode(node: MapNode): void {
    this.map.nodes.set(node.nodeId, node)
    this.byPassage.set(node.passageId, node)
  }

  private addEdge(edge: MapEdge): void {
    this.map.edges.set(edge.edgeId, edge)
    for (const id of new Set([edge.sourceId, edge.targetId])) {
      const list = this.edgesOf.get(id)
      if (list) list.push(edge)
      else this.edgesOf.set(id, [edge])
    }
  }

  getNodeByPassage(passageId: string): MapNode | undefined {
    return this.byPassage.get(passageId)
  }

  /**
   * Register a structurally known but not yet perceived passage.
   * The placeholder position is a deterministic offset from a reference node,
   * so the map stays stable between runs and the reader still has to visit
   * the place before it gets a position derived from its own sensing.
   */
  ensureStructuralNode(passageId: string, referencePosition: number[] | null = null): MapNode {
    const existing = this.getNodeByPassage(passageId)
    if (existing) return existing

    const position = new Array(this.initialDimensions).fill(0)
    if (referencePosition) {
      for (let i = 0; i < Math.min(referencePosition.length, position.length); i++) {
        position[i] = referencePosition[i] || 0
      }
    }

    let hash = 2166136261
    for (let i = 0; i < passageId.length; i++) {
      hash ^= passageId.charCodeAt(i)
      hash = Math.imul(hash, 16777619)
    }
    const angle = ((hash >>> 0) % 1000) / 1000 * Math.PI * 2
    const radius = 0.5 + (((hash >>> 10) % 100) / 100)
    position[0] += Math.cos(angle) * radius
    position[1] += Math.sin(angle) * radius
    position[2] += Math.sin(angle * 1.7) * radius * 0.5

    const node: MapNode = {
      nodeId: `node_${uuidv4().slice(0, 8)}`,
      passageId,
      profileId: '',
      position,
      visitCount: 0,
      lastVisitTime: 0,
      firstVisitTime: Date.now(),
      clusterId: null,
      centrality: 0
    }
    this.addNode(node)
    return node
  }

  getNode(nodeId: string): MapNode | undefined {
    return this.map.nodes.get(nodeId)
  }

  // ============================================================================
  // Edge Management
  // ============================================================================

  ensureEdge(sourceId: string, targetId: string, relationTypes: string[] = [], weight: number = 1): MapEdge {
    // Check if edge exists (either direction)
    let edge = this.getAllEdges(sourceId).find(
      e => (e.sourceId === sourceId && e.targetId === targetId) ||
           (e.sourceId === targetId && e.targetId === sourceId)
    )

    if (!edge) {
      edge = {
        edgeId: `edge_${uuidv4().slice(0, 8)}`,
        sourceId,
        targetId,
        weight,
        relationTypes: [...relationTypes],
        traversalCount: 0,
        lastTraversalTime: 0,
        isBidirectional: false,
        predictiveness: 0
      }
      this.addEdge(edge)
    } else {
      // Update existing edge
      edge.weight = Math.max(edge.weight, weight)
      for (const rt of relationTypes) {
        if (!edge.relationTypes.includes(rt)) {
          edge.relationTypes.push(rt)
        }
      }
    }

    return edge
  }

  recordTraversal(sourceId: string, targetId: string): void {
    const edge = this.getAllEdges(sourceId).find(
      e => e.sourceId === sourceId && e.targetId === targetId
    )
    if (edge) {
      edge.traversalCount++
      edge.lastTraversalTime = Date.now()
    }
  }

  getEdgesFrom(nodeId: string): MapEdge[] {
    return Array.from(this.map.edges.values()).filter(e => e.sourceId === nodeId)
  }

  getEdgesTo(nodeId: string): MapEdge[] {
    return Array.from(this.map.edges.values()).filter(e => e.targetId === nodeId)
  }

  getAllEdges(nodeId: string): MapEdge[] {
    return this.edgesOf.get(nodeId)?.slice() ?? []
  }

  // ============================================================================
  // Map Learning
  // ============================================================================

  updatePositionsFromObservation(nodeId: string, observation: ReaderInput): void {
    const node = this.map.nodes.get(nodeId)
    if (!node) return

    // Simple position update: move toward observation vector
    const targetPos = observation.combinedVector.slice(0, this.initialDimensions)
    while (targetPos.length < this.initialDimensions) targetPos.push(0)

    for (let i = 0; i < this.initialDimensions; i++) {
      const diff = targetPos[i] - node.position[i]
      node.position[i] += diff * this.learningRate
    }
  }

  // Force-directed layout for geometric map (simplified)
  computeForceLayout(iterations: number = 50): void {
    const nodes = Array.from(this.map.nodes.values())
    const edges = Array.from(this.map.edges.values())
    
    if (nodes.length < 2) return

    const k = 100 // Optimal distance
    const repulsion = 10000
    const damping = 0.9

    for (let iter = 0; iter < iterations; iter++) {
      const forces = new Map<string, number[]>()
      
      // Initialize forces
      for (const node of nodes) {
        forces.set(node.nodeId, new Array(this.initialDimensions).fill(0))
      }

      // Repulsion between all nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]
          const b = nodes[j]
          const force = forces.get(a.nodeId)!
          
          for (let d = 0; d < this.initialDimensions; d++) {
            const diff = a.position[d] - b.position[d]
            const dist = Math.abs(diff) || 0.01
            const f = repulsion / (dist * dist)
            force[d] += diff > 0 ? f : -f
            
            const forceB = forces.get(b.nodeId)!
            forceB[d] -= diff > 0 ? f : -f
          }
        }
      }

      // Attraction along edges
      for (const edge of edges) {
        const source = this.map.nodes.get(edge.sourceId)
        const target = this.map.nodes.get(edge.targetId)
        if (!source || !target) continue

        const forceS = forces.get(source.nodeId)!
        const forceT = forces.get(target.nodeId)!
        
        for (let d = 0; d < this.initialDimensions; d++) {
          const diff = target.position[d] - source.position[d]
          const dist = Math.abs(diff) || 0.01
          const f = (dist * dist) / k * edge.weight
          forceS[d] += diff > 0 ? f : -f
          forceT[d] -= diff > 0 ? f : -f
        }
      }

      // Apply forces
      for (const node of nodes) {
        const force = forces.get(node.nodeId)!
        for (let d = 0; d < this.initialDimensions; d++) {
          node.position[d] += force[d] * damping
        }
      }
    }

    this.map.isGeometric = true
    this.map.lastUpdated = Date.now()
    this.map.version++
  }

  // Cluster detection (simple connected components)
  detectClusters(): void {
    const visited = new Set<string>()
    let clusterId = 0

    for (const node of this.map.nodes.values()) {
      if (visited.has(node.nodeId)) continue

      const cluster = `cluster_${clusterId++}`
      const queue = [node.nodeId]
      
      while (queue.length > 0) {
        const currentId = queue.shift()!
        if (visited.has(currentId)) continue
        visited.add(currentId)
        
        const currentNode = this.map.nodes.get(currentId)
        if (currentNode) {
          currentNode.clusterId = cluster
        }

        // Add neighbors
        for (const edge of this.getAllEdges(currentId)) {
          const neighborId = edge.sourceId === currentId ? edge.targetId : edge.sourceId
          if (!visited.has(neighborId)) {
            queue.push(neighborId)
          }
        }
      }
    }
  }

  // Compute centrality (simplified PageRank)
  computeCentrality(iterations: number = 20, damping: number = 0.85): void {
    const nodes = Array.from(this.map.nodes.values())
    const nodeIds = nodes.map(n => n.nodeId)
    const scores = new Map(nodeIds.map(id => [id, 1 / nodeIds.length]))
    const outEdges = new Map<string, string[]>()

    for (const edge of this.map.edges.values()) {
      if (!outEdges.has(edge.sourceId)) outEdges.set(edge.sourceId, [])
      outEdges.get(edge.sourceId)!.push(edge.targetId)
    }

    for (let i = 0; i < iterations; i++) {
      const newScores = new Map<string, number>()
      const baseScore = (1 - damping) / nodeIds.length

      for (const nodeId of nodeIds) {
        let score = baseScore
        // Sum contributions from incoming edges
        for (const edge of this.map.edges.values()) {
          if (edge.targetId === nodeId) {
            const sourceScore = scores.get(edge.sourceId) || 0
            const outCount = outEdges.get(edge.sourceId)?.length || 1
            score += damping * sourceScore / outCount
          }
        }
        newScores.set(nodeId, score)
      }

      // Normalize
      const sum = Array.from(newScores.values()).reduce((a, b) => a + b, 0)
      for (const [id, score] of newScores) {
        scores.set(id, score / sum)
      }
    }

    // Apply to nodes
    for (const node of nodes) {
      node.centrality = scores.get(node.nodeId) || 0
    }
  }

  // ============================================================================
  // Navigation Support
  // ============================================================================

  getNavigationContext(currentNodeId: string | null): NavigationContext {
    if (!currentNodeId) {
      return {
        currentNodeId: null,
        candidateNodes: Array.from(this.map.nodes.values()),
        edgeWeights: new Map(),
        uncertainty: 1.0
      }
    }

    const currentNode = this.map.nodes.get(currentNodeId)
    if (!currentNode) {
      return {
        currentNodeId: null,
        candidateNodes: Array.from(this.map.nodes.values()),
        edgeWeights: new Map(),
        uncertainty: 1.0
      }
    }

    // Get neighbor nodes via edges
    const edges = this.getAllEdges(currentNodeId)
    const candidateNodes: MapNode[] = []
    const edgeWeights = new Map<string, number>()

    for (const edge of edges) {
      const neighborId = edge.sourceId === currentNodeId ? edge.targetId : edge.sourceId
      const neighbor = this.map.nodes.get(neighborId)
      if (neighbor) {
        candidateNodes.push(neighbor)
        edgeWeights.set(edge.edgeId, edge.weight)
      }
    }

    // Uncertainty based on visit count and edge predictiveness
    const avgPredictiveness = edges.length > 0
      ? edges.reduce((sum, e) => sum + e.predictiveness, 0) / edges.length
      : 0
    const uncertainty = Math.max(0, 1 - currentNode.visitCount * 0.1 - avgPredictiveness)

    return {
      currentNodeId,
      candidateNodes,
      edgeWeights,
      uncertainty
    }
  }

  // ============================================================================
  // Serialization
  // ============================================================================

  toJSON(): string {
    return JSON.stringify({
      nodes: Array.from(this.map.nodes.entries()),
      edges: Array.from(this.map.edges.entries()),
      dimensionCount: this.map.dimensionCount,
      isGeometric: this.map.isGeometric,
      lastUpdated: this.map.lastUpdated,
      version: this.map.version
    })
  }

  static fromJSON(json: string): WorldMapBuilder {
    const data = JSON.parse(json)
    const builder = new WorldMapBuilder(data.dimensionCount)
    for (const [, node] of data.nodes as Array<[string, MapNode]>) builder.addNode(node)
    for (const [, edge] of data.edges as Array<[string, MapEdge]>) builder.addEdge(edge)
    builder.map.isGeometric = data.isGeometric
    builder.map.lastUpdated = data.lastUpdated
    builder.map.version = data.version
    return builder
  }
}