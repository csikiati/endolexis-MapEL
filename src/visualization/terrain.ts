/**
 * Visualization - Three.js based context landscape renderer.
 * Implements the visualization concept: terrain, orb, light-trail, text objects.
 */

import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ReaderInput } from '../context/collector'

// ============================================================================
// Types
// ============================================================================

export interface VisualizationConfig {
  container: HTMLElement
  width: number
  height: number
  // Terrain
  terrainSize: number
  terrainResolution: number
  terrainHeightScale: number
  // Orb (Reader)
  orbSize: number
  orbGlowIntensity: number
  // Trail
  trailMaxLength: number
  trailFadeTime: number
  // Text objects
  textObjectSize: number
  textObjectGlowIntensity: number
  // Camera
  cameraDistance: number
  cameraHeight: number
  autoRotate: boolean
}

export interface VisualizationState {
  readerPosition: THREE.Vector3
  readerVelocity: THREE.Vector3
  trailPoints: THREE.Vector3[]
  terrainData: Float32Array
  textObjects: Map<string, TextObject>
  selectedObject: string | null
  time: number
}

export interface TextObject {
  id: string
  passageId: string
  position: THREE.Vector3
  mesh: THREE.Mesh
  glowMesh: THREE.Mesh
  isVisited: boolean
  isCurrent: boolean
  metadata: Record<string, unknown>
}

// ============================================================================
// Main Visualization Class
// ============================================================================

export class ContextLandscapeVisualization {
  private config: VisualizationConfig
  private state: VisualizationState
  
  // Three.js objects
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private controls: OrbitControls | null = null
  
  // Scene objects
  private terrainMesh: THREE.Mesh | null = null
  private terrainGeometry: THREE.PlaneGeometry | null = null
  private orbMesh: THREE.Mesh | null = null
  private orbGlowMesh: THREE.Mesh | null = null
  private trailMesh: THREE.Line | null = null
  private trailGeometry: THREE.BufferGeometry | null = null
  private trailMaterial: THREE.LineBasicMaterial | null = null
  
  // Text objects
  private textObjectGroup: THREE.Group
  private textObjects: Map<string, TextObject> = new Map()
  
  // Animation
  private animationId: number | null = null
  private lastTime: number = 0
  
  // Color scales
  private colorScale: THREE.Color[] = [
    new THREE.Color(0x003366), // Dark blue
    new THREE.Color(0x0066cc), // Blue
    new THREE.Color(0x00ccff), // Cyan
    new THREE.Color(0x66ffcc), // Teal
    new THREE.Color(0xccff66), // Lime
    new THREE.Color(0xffcc00), // Gold
    new THREE.Color(0xff6600), // Orange
    new THREE.Color(0xcc0066)  // Magenta
  ]

  constructor(config: Partial<VisualizationConfig> & { container: HTMLElement }) {
    this.config = {
      width: config.width || config.container.clientWidth || 800,
      height: config.height || config.container.clientHeight || 600,
      terrainSize: 100,
      terrainResolution: 128,
      terrainHeightScale: 10,
      orbSize: 1.5,
      orbGlowIntensity: 2.0,
      trailMaxLength: 200,
      trailFadeTime: 10000,
      textObjectSize: 0.8,
      textObjectGlowIntensity: 1.0,
      cameraDistance: 50,
      cameraHeight: 30,
      autoRotate: true,
      ...config
    }

    this.state = {
      readerPosition: new THREE.Vector3(0, 0, 0),
      readerVelocity: new THREE.Vector3(0, 0, 0),
      trailPoints: [],
      terrainData: new Float32Array(this.config.terrainResolution * this.config.terrainResolution),
      textObjects: new Map(),
      selectedObject: null,
      time: 0
    }

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(60, this.config.width / this.config.height, 0.1, 1000)
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.textObjectGroup = new THREE.Group()

    this.init()
  }

  // ---------------------------------------------------------------------------
  // Initialization
  // ---------------------------------------------------------------------------

  private init(): void {
    // Renderer setup
    this.renderer.setSize(this.config.width, this.config.height)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.config.container.appendChild(this.renderer.domElement)

    // Scene setup
    this.scene.background = new THREE.Color(0x080818)
    this.scene.fog = new THREE.FogExp2(0x080818, 0.015)

    // Camera
    this.camera.position.set(0, this.config.cameraHeight, this.config.cameraDistance)
    this.camera.lookAt(0, 0, 0)

    // Controls
    {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement)
      this.controls.enableDamping = true
      this.controls.dampingFactor = 0.05
      this.controls.minDistance = 10
      this.controls.maxDistance = 200
      this.controls.maxPolarAngle = Math.PI / 2 - 0.1
      this.controls.target.set(0, 0, 0)
    }

    // Lights
    this.setupLights()

    // Build scene objects
    this.buildTerrain()
    this.buildOrb()
    this.buildTrail()
    this.buildTextObjectGroup()

    // Start animation
    this.animate()
  }

  private setupLights(): void {
    // Ambient
    const ambient = new THREE.AmbientLight(0x444466, 0.5)
    this.scene.add(ambient)

    // Directional (sun)
    const sun = new THREE.DirectionalLight(0xffffee, 1.0)
    sun.position.set(50, 100, 50)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 10
    sun.shadow.camera.far = 200
    sun.shadow.camera.left = -100
    sun.shadow.camera.right = 100
    sun.shadow.camera.top = 100
    sun.shadow.camera.bottom = -100
    this.scene.add(sun)

    // Hemisphere for sky/ground color
    const hemi = new THREE.HemisphereLight(0x8888ff, 0x221100, 0.5)
    this.scene.add(hemi)

    // Point light on orb (dynamic)
    this.orbPointLight = new THREE.PointLight(0x67e8f9, 2, 30, 2)
    this.orbPointLight.castShadow = true
    this.scene.add(this.orbPointLight)
  }

  private orbPointLight!: THREE.PointLight

  private buildTerrain(): void {
    const { terrainSize, terrainResolution, terrainHeightScale } = this.config
    
    this.terrainGeometry = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainResolution - 1, terrainResolution - 1)
    this.terrainGeometry.rotateX(-Math.PI / 2)

    // Initialize terrain data with noise
    const positions = this.terrainGeometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const z = positions.getZ(i)
      // Multi-octave noise
      let height = 0
      height += this.noise2D(x * 0.05, z * 0.05) * 1.0
      height += this.noise2D(x * 0.1, z * 0.1) * 0.5
      height += this.noise2D(x * 0.2, z * 0.2) * 0.25
      positions.setY(i, height * terrainHeightScale)
      this.state.terrainData[i] = height * terrainHeightScale
    }

    this.terrainGeometry.computeVertexNormals()

    // Terrain material with height-based coloring
    const terrainMaterial = new THREE.MeshStandardMaterial({
      // White base lets the height palette (vertex colours) show through;
      // a dark base colour multiplied every vertex colour down to near-black.
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.95
    })

    // Add vertex colors based on height
    const colors = new Float32Array(positions.count * 3)
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i)
      const normalized = Math.max(0, Math.min(1, (y + terrainHeightScale) / (terrainHeightScale * 2)))
      const color = this.getHeightColor(normalized)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }
    this.terrainGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    this.terrainMesh = new THREE.Mesh(this.terrainGeometry, terrainMaterial)
    this.terrainMesh.receiveShadow = true
    this.scene.add(this.terrainMesh)
  }

  private buildOrb(): void {
    const { orbSize, orbGlowIntensity } = this.config

    // Main orb
    const orbGeometry = new THREE.SphereGeometry(orbSize, 32, 32)
    const orbMaterial = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x67e8f9,
      emissiveIntensity: 1.0,
      metalness: 0.3,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9
    })
    this.orbMesh = new THREE.Mesh(orbGeometry, orbMaterial)
    this.orbMesh.castShadow = true
    this.scene.add(this.orbMesh)

    // Glow sphere
    const glowGeometry = new THREE.SphereGeometry(orbSize * 1.5, 16, 16)
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.3,
      side: THREE.BackSide,
      depthWrite: false
    })
    this.orbGlowMesh = new THREE.Mesh(glowGeometry, glowMaterial)
    this.orbMesh.add(this.orbGlowMesh)

    // Orb point light
    this.orbPointLight.position.copy(this.orbMesh.position)
  }

  private buildTrail(): void {
    const { trailMaxLength } = this.config
    
    this.trailGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(trailMaxLength * 3)
    const colors = new Float32Array(trailMaxLength * 3)
    const alphas = new Float32Array(trailMaxLength)
    
    this.trailGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    this.trailGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    this.trailGeometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1))
    this.trailGeometry.setDrawRange(0, 0)

    this.trailMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })

    this.trailMesh = new THREE.Line(this.trailGeometry, this.trailMaterial)
    this.scene.add(this.trailMesh)
  }

  private buildTextObjectGroup(): void {
    this.scene.add(this.textObjectGroup)
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  updateReaderPosition(position: THREE.Vector3, velocity?: THREE.Vector3): void {
    this.state.readerPosition.copy(position)
    if (velocity) this.state.readerVelocity.copy(velocity)
    
    // Update orb
    if (this.orbMesh) {
      this.orbMesh.position.lerp(position, 0.1)
      this.orbPointLight.position.copy(this.orbMesh.position)
    }

    // Add to trail only when the Reader actually moved; repeated UI updates at
    // the same position must not stack duplicate points.
    const last = this.state.trailPoints[this.state.trailPoints.length - 1]
    if (!last || last.distanceToSquared(position) > 0.0001) {
      this.addTrailPoint(position.clone())
    }
  }

  private addTrailPoint(point: THREE.Vector3): void {
    const { trailMaxLength } = this.config
    this.state.trailPoints.push(point)
    
    if (this.state.trailPoints.length > trailMaxLength) {
      this.state.trailPoints.shift()
    }

    this.updateTrailGeometry()
  }

  private updateTrailGeometry(): void {
    if (!this.trailGeometry || !this.trailMesh) return

    const points = this.state.trailPoints
    const count = points.length
    if (count < 2) {
      this.trailGeometry.setDrawRange(0, 0)
      return
    }

    const positions = this.trailGeometry.attributes.position.array as Float32Array
    const colors = this.trailGeometry.attributes.color.array as Float32Array
    const alphas = this.trailGeometry.attributes.alpha.array as Float32Array

    for (let i = 0; i < count; i++) {
      const p = points[i]
      positions[i * 3] = p.x
      positions[i * 3 + 1] = p.y + 0.5 // Slightly above terrain
      positions[i * 3 + 2] = p.z

      // Color based on position in trail (older = dimmer). The material does
      // not read the custom alpha attribute, so fade is applied to RGB.
      const t = i / (count - 1)
      const color = this.getHeightColor(t).multiplyScalar(0.2 + t * 0.8)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b

      // Kept for a future shader-based trail material.
      alphas[i] = t * 0.8
    }

    this.trailGeometry.setDrawRange(0, count)
    this.trailGeometry.attributes.position.needsUpdate = true
    this.trailGeometry.attributes.color.needsUpdate = true
    this.trailGeometry.attributes.alpha.needsUpdate = true
  }

  addTextObject(passageId: string, position: THREE.Vector3, metadata: Record<string, unknown> = {}): void {
    if (this.textObjects.has(passageId)) return

    const { textObjectSize, textObjectGlowIntensity } = this.config

    // Main object (octahedron for text)
    const geometry = new THREE.OctahedronGeometry(textObjectSize, 0)
    const material = new THREE.MeshStandardMaterial({
      color: 0xffcc00,
      emissive: 0xffcc00,
      emissiveIntensity: 0.5,
      metalness: 0.5,
      roughness: 0.3
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.copy(position)
    mesh.castShadow = true
    mesh.userData = { passageId }

    // Glow
    const glowGeometry = new THREE.SphereGeometry(textObjectSize * 2, 16, 16)
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffcc00,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
    const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial)
    mesh.add(glowMesh)

    const textObject: TextObject = {
      id: `txt_${Date.now()}`,
      passageId,
      position,
      mesh,
      glowMesh,
      isVisited: false,
      isCurrent: false,
      metadata
    }

    this.textObjects.set(passageId, textObject)
    this.textObjectGroup.add(mesh)
  }

  updateTextObject(passageId: string, updates: { visited?: boolean; current?: boolean; position?: THREE.Vector3 }): void {
    const obj = this.textObjects.get(passageId)
    if (!obj) return

    if (updates.visited !== undefined) {
      obj.isVisited = updates.visited
      const meshMat = obj.mesh.material as THREE.MeshStandardMaterial
      const glowMat = obj.glowMesh.material as THREE.MeshBasicMaterial
      meshMat.emissiveIntensity = updates.visited ? 0.3 : 0.5
      meshMat.color.setHex(updates.visited ? 0x88aa00 : 0xffcc00)
      glowMat.color.setHex(updates.visited ? 0x88aa00 : 0xffcc00)
    }

    if (updates.current !== undefined) {
      obj.isCurrent = updates.current
      obj.mesh.scale.setScalar(updates.current ? 1.5 : 1.0)
      ;(obj.glowMesh.material as THREE.MeshBasicMaterial).opacity = updates.current ? 0.5 : 0.2
    }

    if (updates.position) {
      obj.position.copy(updates.position)
      obj.mesh.position.copy(updates.position)
    }
  }

  getTextObject(passageId: string): TextObject | undefined {
    return this.textObjects.get(passageId)
  }

  getTextObjects(): TextObject[] {
    return Array.from(this.textObjects.values())
  }

  /**
   * Ray-pick a text object under a client-space click. Returns the passage id
   * or null when the click misses every landscape object.
   */
  pickPassageId(clientX: number, clientY: number): string | null {
    if (this.textObjects.size === 0) return null

    const rect = this.renderer.domElement.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null

    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    )
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(ndc, this.camera)

    const meshes = Array.from(this.textObjects.values()).map(obj => obj.mesh)
    const hit = raycaster.intersectObjects(meshes, false)[0]
    const passageId = hit?.object.userData.passageId
    return typeof passageId === 'string' ? passageId : null
  }

  removeTextObject(passageId: string): void {
    const obj = this.textObjects.get(passageId)
    if (!obj) return

    this.textObjectGroup.remove(obj.mesh)
    obj.mesh.geometry.dispose()
    ;(obj.mesh.material as THREE.Material).dispose()
    obj.glowMesh.geometry.dispose()
    ;(obj.glowMesh.material as THREE.Material).dispose()
    this.textObjects.delete(passageId)
  }

  setTerrainFromObservations(observations: ReaderInput[]): void {
    if (!this.terrainGeometry || !this.terrainMesh) return

    const { terrainResolution, terrainHeightScale } = this.config
    const positions = this.terrainGeometry.attributes.position
    const colors = this.terrainGeometry.attributes.color.array as Float32Array

    // Use observation vectors to modulate terrain
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const z = positions.getZ(i)
      
      // Base noise
      let height = 0
      height += this.noise2D(x * 0.05, z * 0.05) * 1.0
      height += this.noise2D(x * 0.1, z * 0.1) * 0.5
      
      // Modulate with observation data if available
      if (observations.length > 0) {
        const obsIdx = Math.floor((i / positions.count) * observations.length)
        const obs = observations[obsIdx]
        // Use first few dimensions of combined vector
        for (let d = 0; d < Math.min(3, obs.combinedVector.length); d++) {
          height += obs.combinedVector[d] * 0.1
        }
      }
      
      positions.setY(i, height * terrainHeightScale)
      
      // Update color
      const normalized = Math.max(0, Math.min(1, (height + 1) / 2))
      const color = this.getHeightColor(normalized)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    this.terrainGeometry.attributes.position.needsUpdate = true
    this.terrainGeometry.attributes.color.needsUpdate = true
    this.terrainGeometry.computeVertexNormals()
    this.terrainMesh.geometry = this.terrainGeometry
  }

  // ---------------------------------------------------------------------------
  // Animation Loop
  // ---------------------------------------------------------------------------

  /** Render one frame immediately (also used by the animation loop). */
  renderFrame(): void {
    if (this.controls) this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate())
    
    const now = performance.now()
    const delta = (now - this.lastTime) / 1000
    this.lastTime = now
    this.state.time += delta

    // Auto-rotate camera
    if (this.config.autoRotate && this.controls) {
      this.controls.target.lerp(this.state.readerPosition, 0.02)
    }

    // Orb animation: chase the target every frame, not only when a new
    // perception arrives, otherwise repeated equal updates leave it behind.
    if (this.orbMesh) {
      const follow = Math.min(1, delta * 4)
      this.orbMesh.rotation.y += delta * 0.2
      this.orbMesh.position.x += (this.state.readerPosition.x - this.orbMesh.position.x) * follow
      this.orbMesh.position.z += (this.state.readerPosition.z - this.orbMesh.position.z) * follow
      this.orbMesh.position.y = this.state.readerPosition.y + Math.sin(this.state.time * 2) * 0.2
      
      // Pulsing glow
      const pulse = 1 + Math.sin(this.state.time * 3) * 0.1
      this.orbGlowMesh!.scale.setScalar(pulse)
      ;(this.orbMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse
    }

    // Orb point light intensity
    this.orbPointLight.intensity = 2 + Math.sin(this.state.time * 2) * 0.5

    // Text object animations
    for (const obj of this.textObjects.values()) {
      if (obj.isCurrent) {
        obj.mesh.rotation.y += delta * 0.5
        obj.glowMesh.scale.setScalar(1 + Math.sin(this.state.time * 4) * 0.1)
      } else if (obj.isVisited) {
        obj.mesh.rotation.y += delta * 0.1
      }
    }

    // Update controls and render
    this.renderFrame()
  }

  // ---------------------------------------------------------------------------
  // Utility
  // ---------------------------------------------------------------------------

  private noise2D(x: number, z: number): number {
    // Simple 2D noise (placeholder for proper simplex/perlin)
    const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453
    return n - Math.floor(n)
  }

  private getHeightColor(normalized: number): THREE.Color {
    const index = normalized * (this.colorScale.length - 1)
    const i = Math.floor(index)
    const t = index - i
    if (i >= this.colorScale.length - 1) return this.colorScale[this.colorScale.length - 1].clone()
    return this.colorScale[i].clone().lerp(this.colorScale[i + 1], t)
  }

  resize(width: number, height: number): void {
    this.config.width = width
    this.config.height = height
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }

  dispose(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
    
    this.renderer.dispose()
    this.scene.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose()
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => m.dispose())
        } else {
          obj.material.dispose()
        }
      }
    })
    
    this.config.container.removeChild(this.renderer.domElement)
  }

  // ---------------------------------------------------------------------------
  // Camera Views
  // ---------------------------------------------------------------------------

  setView(view: 'landscape' | 'path' | 'dimension'): void {
    switch (view) {
      case 'landscape':
        this.camera.position.set(0, this.config.cameraHeight, this.config.cameraDistance)
        break
      case 'path':
        this.camera.position.set(0, this.config.cameraHeight * 0.5, this.config.cameraDistance * 0.5)
        break
      case 'dimension':
        this.camera.position.set(this.config.cameraDistance, this.config.cameraHeight, 0)
        break
    }
    this.camera.lookAt(this.state.readerPosition)
    if (this.controls) this.controls.target.copy(this.state.readerPosition)
  }

  getCanvas(): HTMLCanvasElement {
    return this.renderer.domElement
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createVisualization(container: HTMLElement, config?: Partial<VisualizationConfig>): ContextLandscapeVisualization {
  return new ContextLandscapeVisualization({ container, ...config })
}