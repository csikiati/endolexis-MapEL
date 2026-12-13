/**
 * Visualization - Three.js based context landscape renderer.
 * Implements the visualization concept: terrain, orb, light-trail, text objects.
 */

import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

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

/**
 * One observed place projected into the landscape. Height is the third selected
 * dimension; value/hue/saturation are the next three. All colour channels are
 * already in [0, 1]. The surface is interpolated from these samples only, so it
 * carries sensor structure instead of procedural noise.
 */
export interface SurfaceSample {
  x: number
  z: number
  height: number
  value: number
  hue: number
  saturation: number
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

  // Data-driven surface. Samples are the projected observations; the mesh and
  // every object height are interpolated from them, never from noise.
  private surfaceSamples: SurfaceSample[] = []
  private surfaceSignature = ''
  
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
      terrainSize: 48,
      terrainResolution: 128,
      terrainHeightScale: 12,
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
    const { terrainSize, terrainResolution } = this.config

    this.terrainGeometry = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainResolution - 1, terrainResolution - 1)
    this.terrainGeometry.rotateX(-Math.PI / 2)

    // The mesh starts flat and neutral; setSurfaceSamples() lifts it once the
    // session projection is known.
    const positions = this.terrainGeometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      positions.setY(i, 0)
      this.state.terrainData[i] = 0
    }
    this.terrainGeometry.computeVertexNormals()

    const terrainMaterial = new THREE.MeshStandardMaterial({
      // White base lets the data palette (vertex colours) show through.
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.95
    })

    const colors = new Float32Array(positions.count * 3)
    const base = new THREE.Color(0x24324a)
    for (let i = 0; i < positions.count; i++) {
      colors[i * 3] = base.r
      colors[i * 3 + 1] = base.g
      colors[i * 3 + 2] = base.b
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
    // The Reader's vertical coordinate is the surface under it, plus the orb
    // radius. This keeps the orb visually on the terrain at every step.
    const ground = this.heightAt(position.x, position.z)
    const grounded = new THREE.Vector3(position.x, ground + this.config.orbSize, position.z)

    this.state.readerPosition.copy(grounded)
    if (velocity) this.state.readerVelocity.copy(velocity)

    // Update orb
    if (this.orbMesh) {
      this.orbMesh.position.lerp(grounded, 0.1)
      this.orbPointLight.position.copy(this.orbMesh.position)
    }

    // Add to trail only when the Reader actually moved; repeated UI updates at
    // the same position must not stack duplicate points.
    const last = this.state.trailPoints[this.state.trailPoints.length - 1]
    if (!last || last.distanceToSquared(grounded) > 0.0001) {
      this.addTrailPoint(grounded.clone())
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

    const { textObjectSize } = this.config
    const sample = this.interpolateSurface(position.x, position.z)
    const color = new THREE.Color().setHSL(
      sample.weight > 1e-4 ? sample.hue : 0.13,
      Math.max(0.25, sample.saturation),
      Math.max(0.28, sample.value * 0.6 + 0.25)
    )
    const y = this.heightAt(position.x, position.z) + 0.9

    // Main object (octahedron for text)
    const geometry = new THREE.OctahedronGeometry(textObjectSize, 0)
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.5,
      metalness: 0.5,
      roughness: 0.3
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(position.x, y, position.z)
    mesh.castShadow = true
    mesh.userData = { passageId }

    // Glow
    const glowGeometry = new THREE.SphereGeometry(textObjectSize * 2, 16, 16)
    const glowMaterial = new THREE.MeshBasicMaterial({
      color,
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
      position: new THREE.Vector3(position.x, y, position.z),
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
      glowMat.opacity = updates.visited ? 0.12 : 0.2
    }

    if (updates.current !== undefined) {
      obj.isCurrent = updates.current
      obj.mesh.scale.setScalar(updates.current ? 1.5 : 1.0)
      ;(obj.glowMesh.material as THREE.MeshBasicMaterial).opacity = updates.current ? 0.5 : 0.2
    }

    if (updates.position) {
      const y = this.heightAt(updates.position.x, updates.position.z) + 0.9
      obj.position.set(updates.position.x, y, updates.position.z)
      obj.mesh.position.set(updates.position.x, y, updates.position.z)

      // Keep the object's colour tied to the surface value/hue/saturation at
      // its place.
      const sample = this.interpolateSurface(updates.position.x, updates.position.z)
      if (sample.weight > 1e-4) {
        const color = new THREE.Color().setHSL(
          sample.hue,
          Math.max(0.25, sample.saturation),
          Math.max(0.28, sample.value * 0.6 + 0.25)
        )
        ;(obj.mesh.material as THREE.MeshStandardMaterial).color.copy(color)
        ;(obj.mesh.material as THREE.MeshStandardMaterial).emissive.copy(color)
        ;(obj.glowMesh.material as THREE.MeshBasicMaterial).color.copy(color)
      }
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

  /**
   * Rebuild the landscape surface from projected observations.
   *
   * Each sample contributes a Gaussian-weighted height and colour. That makes
   * the relief a smooth function of the sensor data: nearby observations blend
   * into hills and valleys, with no procedural noise anywhere.
   */
  setSurfaceSamples(samples: SurfaceSample[]): void {
    if (!this.terrainGeometry || !this.terrainMesh) return

    const signature = samples
      .map(s => `${s.x.toFixed(3)},${s.z.toFixed(3)},${s.height.toFixed(3)},${s.value.toFixed(3)},${s.hue.toFixed(3)},${s.saturation.toFixed(3)}`)
      .join('|')
    if (signature === this.surfaceSignature) return
    this.surfaceSignature = signature
    this.surfaceSamples = samples.map(s => ({ ...s }))

    const positions = this.terrainGeometry.attributes.position
    const colors = this.terrainGeometry.attributes.color.array as Float32Array
    const color = new THREE.Color()

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const z = positions.getZ(i)
      const sample = this.interpolateSurface(x, z)

      positions.setY(i, sample.height)
      this.state.terrainData[i] = sample.height

      if (sample.weight > 1e-4) {
        color.setHSL(sample.hue, Math.max(0.15, sample.saturation), Math.max(0.18, sample.value * 0.75 + 0.08))
      } else {
        color.setHex(0x24324a)
      }
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    this.terrainGeometry.attributes.position.needsUpdate = true
    this.terrainGeometry.attributes.color.needsUpdate = true
    this.terrainGeometry.computeVertexNormals()

    // Keep already placed objects on the new surface.
    for (const obj of this.textObjects.values()) {
      const y = this.heightAt(obj.mesh.position.x, obj.mesh.position.z) + 0.9
      obj.position.y = y
      obj.mesh.position.y = y
    }
    if (this.orbMesh) {
      const y = this.heightAt(this.state.readerPosition.x, this.state.readerPosition.z) + this.config.orbSize
      this.orbMesh.position.y = y
    }
  }

  /** Surface height at a world (x, z) position. */
  heightAt(x: number, z: number): number {
    return this.interpolateSurface(x, z).height
  }

  private interpolateSurface(x: number, z: number): {
    height: number
    value: number
    hue: number
    saturation: number
    weight: number
  } {
    const samples = this.surfaceSamples
    if (samples.length === 0) return { height: 0, value: 0, hue: 0.58, saturation: 0, weight: 0 }

    // Gaussian kernel: C-infinity, so the surface stays smooth between samples.
    const sigma = Math.max(this.config.terrainSize * 0.20, 8)
    const denom = 2 * sigma * sigma

    let total = 0
    let height = 0
    let value = 0
    let saturation = 0
    let hueSin = 0
    let hueCos = 0

    for (const sample of samples) {
      const dx = x - sample.x
      const dz = z - sample.z
      const w = Math.exp(-(dx * dx + dz * dz) / denom)
      if (w < 1e-9) continue

      total += w
      height += sample.height * w
      value += sample.value * w
      saturation += sample.saturation * w
      const angle = sample.hue * Math.PI * 2
      hueSin += Math.sin(angle) * w
      hueCos += Math.cos(angle) * w
    }

    if (total < 1e-9) return { height: 0, value: 0, hue: 0.58, saturation: 0, weight: 0 }

    const hue = ((Math.atan2(hueSin, hueCos) / (Math.PI * 2)) + 1) % 1
    return {
      height: height / total,
      value: value / total,
      hue,
      saturation: saturation / total,
      weight: Math.min(1, total)
    }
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

  /** Show or hide this view; a hidden view stops its animation loop. */
  setActive(active: boolean): void {
    this.renderer.domElement.style.display = active ? 'block' : 'none'
    if (!active && this.animationId !== null) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    } else if (active && this.animationId === null) {
      this.lastTime = performance.now()
      this.animate()
    }
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createVisualization(container: HTMLElement, config?: Partial<VisualizationConfig>): ContextLandscapeVisualization {
  return new ContextLandscapeVisualization({ container, ...config })
}