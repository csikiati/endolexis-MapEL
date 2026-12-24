/**
 * Crystal view: the context space as a glass cube, watched from outside.
 *
 * Every passage the map knows is a point inside the cube, placed by the first
 * three dimensions of the per-session projection (the same ones the landscape
 * uses for X, Z and height). Links the map knows are drawn between them:
 * structural ones faint, links between documents golden, so contexts that
 * connect become visible as the map grows. Olvasó is the orb inside, with a
 * fading trail of its journey. Asleep, it dims and turns blue.
 *
 * Observer-side only: nothing here is fed back to Olvasó.
 */

import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export interface CrystalNode {
  passageId: string
  /** Position in the unit cube, each coordinate in [-1, 1]. */
  unit: { x: number; y: number; z: number }
  visited: boolean
  /** On Olvasó's map (perceived or seen as a neighbour). */
  known: boolean
  current: boolean
  /** Index of the document the passage belongs to (observer colouring). */
  group: number
  level: 'paragraph' | 'sentence' | string
}

export interface CrystalLink {
  a: string
  b: string
  kind: 'structural' | 'reference'
  /** Olvasó has walked this link. */
  walked: boolean
}

export interface CrystalFrame {
  reader: { x: number; y: number; z: number } | null
  nodes: CrystalNode[]
  links: CrystalLink[]
  asleep: boolean
  /** 0 = at rest, higher = feels worse. Observer view of the body. */
  distress: number
  /** Document titles, by group index, for the legend. */
  groups: string[]
  /** Path events found by the observer, newest last (shown only when enabled). */
  events?: CrystalEvent[]
}

/** One path event, placed where it happened. Observer-side reading of the walk. */
export interface CrystalEvent {
  id: number
  type: 'return' | 'pause' | 'turn' | 'threshold' | 'detour' | 'acceleration' | 'slowing'
  /** Sub-kind, e.g. changed/same return, still/inner-moving pause. */
  kind?: string
  unit: { x: number; y: number; z: number }
  /** 0 = just happened, 1 = oldest shown. */
  age: number
}

const EVENT_MAX = 150

const HALF = 12
const TRAIL_MAX = 400
const GROUP_HUES = [0.53, 0.08, 0.83, 0.33, 0.62, 0.15]

export class CrystalVisualization {
  private container: HTMLElement
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private controls: OrbitControls
  private animationId: number | null = null
  private time = 0
  private lastTime = performance.now()

  private nodeGroup = new THREE.Group()
  private nodeMeshes = new Map<string, THREE.Mesh>()
  private nodeData = new Map<string, CrystalNode>()
  private linkLines: THREE.LineSegments
  private walkedLines: THREE.LineSegments
  private orb: THREE.Mesh
  private orbHalo: THREE.Mesh
  private orbLight: THREE.PointLight
  private orbTarget = new THREE.Vector3()
  private trail: THREE.Line
  private trailPoints: THREE.Vector3[] = []
  private asleep = false
  private legend: HTMLDivElement
  private legendKey = ''
  private distress = 0
  private eventGroup = new THREE.Group()
  /** Simple view: every place is one point, Olvasó a small solid sphere. */
  private simple = false
  private pointCloud = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })
  )
  private pointIds: string[] = []
  private lastFrame: CrystalFrame | null = null
  private lastEvents: CrystalEvent[] = []
  private eventKey = ''
  private showEvents = false
  private lastGroups: string[] = []

  constructor(container: HTMLElement, width: number, height: number) {
    this.container = container
    this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 500)
    this.camera.position.set(30, 22, 34)
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(width, height)
    this.renderer.domElement.style.display = 'block'
    container.appendChild(this.renderer.domElement)

    this.scene.background = new THREE.Color(0x060a18)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.06
    this.controls.autoRotate = true
    this.controls.autoRotateSpeed = 0.35
    this.controls.minDistance = 8
    this.controls.maxDistance = 120

    this.scene.add(new THREE.AmbientLight(0x6070a0, 0.7))
    const key = new THREE.DirectionalLight(0xffffff, 1.1)
    key.position.set(20, 30, 15)
    this.scene.add(key)
    const rim = new THREE.DirectionalLight(0x67e8f9, 0.6)
    rim.position.set(-25, -10, -20)
    this.scene.add(rim)

    this.legend = document.createElement('div')
    this.legend.style.cssText = `position: absolute; left: 12px; bottom: 10px; z-index: 2; pointer-events: none;
      font-size: 0.7rem; line-height: 1.5; color: #a9b7cf; background: rgba(6, 10, 24, 0.6);
      padding: 6px 10px; border-radius: 6px; max-width: 46%; max-height: 60%; overflow: hidden;`
    container.appendChild(this.legend)
    this.legend.style.display = 'block'

    this.buildCrystal()
    this.scene.add(this.nodeGroup)

    const linkMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35, depthWrite: false })
    this.linkLines = new THREE.LineSegments(new THREE.BufferGeometry(), linkMat)
    this.scene.add(this.linkLines)
    const walkedMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false })
    this.walkedLines = new THREE.LineSegments(new THREE.BufferGeometry(), walkedMat)
    this.scene.add(this.walkedLines)

    this.orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0x9ff7ff, emissive: 0x2ee6f0, emissiveIntensity: 1.2, roughness: 0.2 })
    )
    this.orbHalo = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending })
    )
    this.orb.add(this.orbHalo)
    this.orbLight = new THREE.PointLight(0x67e8f9, 2.5, 18)
    this.orb.add(this.orbLight)
    this.orb.visible = false
    this.scene.add(this.orb)

    this.trail = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })
    )
    this.scene.add(this.trail)
    this.eventGroup.visible = false
    this.scene.add(this.eventGroup)
    this.pointCloud.visible = false
    this.scene.add(this.pointCloud)

    this.start()
  }

  // --------------------------------------------------------------------------
  // The glass
  // --------------------------------------------------------------------------

  private buildCrystal(): void {
    const box = new THREE.BoxGeometry(HALF * 2, HALF * 2, HALF * 2)
    const glass = new THREE.Mesh(box, new THREE.MeshPhysicalMaterial({
      color: 0x9fd8ff,
      metalness: 0,
      roughness: 0.05,
      transmission: 0.6,
      thickness: 2,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
      depthWrite: false
    }))
    this.scene.add(glass)
    const front = new THREE.Mesh(box, new THREE.MeshPhysicalMaterial({
      color: 0xbfe8ff, roughness: 0.02, transparent: true, opacity: 0.05,
      side: THREE.FrontSide, depthWrite: false, clearcoat: 1
    }))
    this.scene.add(front)

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(box),
      new THREE.LineBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0.55 })
    )
    this.scene.add(edges)

    // A faint inner lattice at the cube's midplanes, to read depth.
    const lattice: number[] = []
    for (const t of [-HALF / 2, 0, HALF / 2]) {
      lattice.push(-HALF, t, -HALF, HALF, t, -HALF, -HALF, -HALF, t, -HALF, HALF, t, t, -HALF, -HALF, t, HALF, -HALF)
    }
    const latticeGeo = new THREE.BufferGeometry()
    latticeGeo.setAttribute('position', new THREE.Float32BufferAttribute(lattice, 3))
    this.scene.add(new THREE.LineSegments(latticeGeo, new THREE.LineBasicMaterial({ color: 0x3a5a8a, transparent: true, opacity: 0.25 })))
  }

  // --------------------------------------------------------------------------
  // Data
  // --------------------------------------------------------------------------

  private toWorld(u: { x: number; y: number; z: number }): THREE.Vector3 {
    const c = (v: number) => Math.max(-1, Math.min(1, Number.isFinite(v) ? v : 0)) * (HALF - 0.8)
    return new THREE.Vector3(c(u.x), c(u.y), c(u.z))
  }

  private nodeColor(n: CrystalNode): THREE.Color {
    const hue = GROUP_HUES[n.group % GROUP_HUES.length]
    if (n.current) return new THREE.Color().setHSL(hue, 1, 0.75)
    if (n.visited) return new THREE.Color().setHSL(hue, 0.85, 0.6)
    return n.known ? new THREE.Color().setHSL(hue, 0.45, 0.4) : new THREE.Color().setHSL(hue, 0.15, 0.25)
  }

  update(frame: CrystalFrame): void {
    this.lastFrame = frame
    this.asleep = frame.asleep
    this.distress = frame.distress
    this.renderLegend(frame.groups)

    const seen = new Set<string>()
    for (const n of frame.nodes) {
      seen.add(n.passageId)
      this.nodeData.set(n.passageId, n)
      let mesh = this.nodeMeshes.get(n.passageId)
      if (!mesh) {
        const size = n.level === 'paragraph' ? 0.42 : 0.26
        mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(size, 0),
          new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1, transparent: true })
        )
        mesh.userData.passageId = n.passageId
        this.nodeGroup.add(mesh)
        this.nodeMeshes.set(n.passageId, mesh)
      }
      mesh.position.copy(this.toWorld(n.unit))
      const mat = mesh.material as THREE.MeshStandardMaterial
      const col = this.nodeColor(n)
      mat.color.copy(col)
      mat.emissive.copy(col).multiplyScalar(n.current ? 0.9 : n.visited ? 0.45 : n.known ? 0.12 : 0.03)
      mat.opacity = n.visited ? 1 : n.known ? 0.55 : 0.22
      mesh.scale.setScalar(n.current ? 1.8 : n.known || n.visited ? 1 : 0.6)
    }
    for (const [id, mesh] of this.nodeMeshes) {
      if (!seen.has(id)) {
        this.nodeGroup.remove(mesh)
        mesh.geometry.dispose()
        ;(mesh.material as THREE.Material).dispose()
        this.nodeMeshes.delete(id)
        this.nodeData.delete(id)
      }
    }

    // Links: all known ones faint, walked ones bright.
    const all: number[] = [], allCol: number[] = []
    const walked: number[] = [], walkedCol: number[] = []
    const gold = new THREE.Color(0xffc44d), grey = new THREE.Color(0x5f7fae), cyan = new THREE.Color(0x67e8f9)
    for (const l of frame.links) {
      const a = this.nodeMeshes.get(l.a), b = this.nodeMeshes.get(l.b)
      if (!a || !b) continue
      const col = l.kind === 'reference' ? gold : l.walked ? cyan : grey
      const into = l.walked ? walked : all
      const intoCol = l.walked ? walkedCol : allCol
      into.push(a.position.x, a.position.y, a.position.z, b.position.x, b.position.y, b.position.z)
      intoCol.push(col.r, col.g, col.b, col.r, col.g, col.b)
    }
    this.setLines(this.linkLines, all, allCol)
    this.setLines(this.walkedLines, walked, walkedCol)

    if (this.simple) this.updatePoints(frame)
    if (frame.events) this.updateEvents(frame.events)

    if (frame.reader) {
      const p = this.toWorld(frame.reader)
      this.orbTarget.copy(p)
      if (!this.orb.visible) {
        this.orb.position.copy(p)
        this.orb.visible = true
      }
      const last = this.trailPoints[this.trailPoints.length - 1]
      if (!last || last.distanceToSquared(p) > 1e-4) {
        this.trailPoints.push(p.clone())
        if (this.trailPoints.length > TRAIL_MAX) this.trailPoints.shift()
        this.updateTrail()
      }
    }
  }

  /**
   * Event markers along the trail: rings for returns (violet when it read the
   * place differently from its previous arrival there, grey when it did not), halos for pauses (green when it
   * moved inside while standing still), orange sparks for sharp turns, white
   * flashes for thresholds. Older markers fade.
   */
  private updatePoints(frame: CrystalFrame): void {
    const pos: number[] = [], col: number[] = []
    this.pointIds = []
    for (const n of frame.nodes) {
      const p = this.toWorld(n.unit)
      const c = this.nodeColor(n).multiplyScalar(n.current ? 1.4 : n.visited ? 1 : n.known ? 0.6 : 0.28)
      pos.push(p.x, p.y, p.z)
      col.push(c.r, c.g, c.b)
      this.pointIds.push(n.passageId)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    this.pointCloud.geometry.dispose()
    this.pointCloud.geometry = g
  }

  /** Switch between the shaped crystal and the point-only one. */
  setSimple(on: boolean): void {
    this.simple = on
    this.nodeGroup.visible = !on
    this.pointCloud.visible = on
    this.orbHalo.visible = !on
    this.orbLight.visible = !on
    this.orb.scale.setScalar(on ? 0.4 : 1)
    if (this.lastFrame) this.update(this.lastFrame)
    this.eventKey = ''
    this.updateEvents(this.lastEvents)
  }

  isSimple(): boolean { return this.simple }

  private updateEvents(events: CrystalEvent[]): void {
    this.lastEvents = events
    const shown = events.filter(e => e.type === 'return' || e.type === 'pause' || e.type === 'turn' || e.type === 'threshold').slice(-EVENT_MAX)
    const key = shown.length ? `${shown.length}:${shown[shown.length - 1].id}` : '0'
    if (key === this.eventKey) return
    this.eventKey = key
    for (const child of [...this.eventGroup.children]) {
      const m = child as THREE.Mesh
      this.eventGroup.remove(m)
      m.geometry.dispose()
      ;(m.material as THREE.Material).dispose()
    }
    if (this.simple) {
      const pos: number[] = [], col: number[] = []
      const colorOf = (e: CrystalEvent) => e.type === 'return' ? (e.kind === 'changed' ? 0xc084fc : 0x8a94a8)
        : e.type === 'pause' ? (e.kind === 'inner-moving' ? 0x4ade80 : 0x60a5fa)
        : e.type === 'turn' ? 0xfb923c : 0xffffff
      shown.forEach(e => {
        const p = this.toWorld(e.unit)
        const c = new THREE.Color(colorOf(e))
        pos.push(p.x, p.y + 0.35, p.z)
        col.push(c.r, c.g, c.b)
      })
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
      this.eventGroup.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 4, sizeAttenuation: false, vertexColors: true, depthWrite: false })))
      return
    }
    shown.forEach((e, i) => {
      const age = shown.length > 1 ? 1 - i / (shown.length - 1) : 0
      const fade = 0.15 + 0.75 * (1 - age)
      let geo: THREE.BufferGeometry, color: number, wire = false, additive = true
      if (e.type === 'return') {
        geo = new THREE.TorusGeometry(1.0, 0.09, 8, 32)
        color = e.kind === 'changed' ? 0xc084fc : 0x8a94a8
      } else if (e.type === 'pause') {
        geo = new THREE.SphereGeometry(1.25, 16, 12)
        color = e.kind === 'inner-moving' ? 0x4ade80 : 0x60a5fa
      } else if (e.type === 'turn') {
        geo = new THREE.TetrahedronGeometry(0.35, 0)
        color = 0xfb923c
        additive = false
      } else {
        geo = new THREE.IcosahedronGeometry(e.kind === 'new region' ? 1.1 : 1.6, 0)
        color = e.kind === 'new pattern' ? 0xfef08a : 0xffffff
        wire = true
      }
      const mat = new THREE.MeshBasicMaterial({
        color, wireframe: wire, transparent: true, depthWrite: false,
        opacity: (e.type === 'pause' ? 0.22 : 0.85) * fade,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.copy(this.toWorld(e.unit))
      mesh.userData.spin = e.type === 'return' ? 0.6 : e.type === 'turn' ? 2 : 0.3
      this.eventGroup.add(mesh)
    })
  }

  /** Show or hide the path event markers. */
  setShowEvents(on: boolean): void {
    this.showEvents = on
    this.eventGroup.visible = on
    this.renderLegend(this.lastGroups)
  }

  private renderLegend(groups: string[]): void {
    this.lastGroups = groups
    const key = groups.join('|') + (this.asleep ? '|z' : '') + (this.showEvents ? '|e' : '')
    if (key === this.legendKey) return
    this.legendKey = key
    const swatch = (css: string) => `<span style="display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px;background:${css}"></span>`
    const docs = groups.map((g, i) => {
      const c = new THREE.Color().setHSL(GROUP_HUES[i % GROUP_HUES.length], 0.85, 0.6)
      // Parts of one book share a long title: show the part, shortened.
      const part = g.includes(' – ') ? g.slice(g.lastIndexOf(' – ') + 3) : g
      const short = part.length > 34 ? part.slice(0, 33) + '…' : part
      const esc = short.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      return `<div>${swatch('#' + c.getHexString())}${esc}</div>`
    }).join('')
    this.legend.innerHTML = docs +
      `<div style="margin-top:4px">${swatch('#ffc44d')}kapcsolat dokumentumok között · ${swatch('#67e8f9')}bejárt út</div>` +
      `<div style="color:#7f8ba3">fényes: meglátogatott · halvány: a térképén · por: még ismeretlen</div>` +
      (this.showEvents
        ? `<div style="margin-top:4px">${swatch('#c084fc')}visszatérés (más lett) · ${swatch('#8a94a8')}visszatérés (ugyanaz)</div>` +
          `<div>${swatch('#4ade80')}megállás, belül mozog · ${swatch('#60a5fa')}megállás, csend · ${swatch('#fb923c')}fordulat · ${swatch('#ffffff')}küszöb</div>`
        : '') +
      (this.asleep ? `<div style="color:#8fa2ff;margin-top:4px">alszik…</div>` : '')
  }

  private setLines(lines: THREE.LineSegments, pos: number[], col: number[]): void {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    lines.geometry.dispose()
    lines.geometry = g
  }

  /** The journey: a smooth curve through the visited places, fading with age. */
  private updateTrail(): void {
    const pts = this.trailPoints
    if (pts.length < 2) return
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    const samples = Math.min(pts.length * 8, 2400)
    const out = curve.getPoints(samples)
    const pos: number[] = [], col: number[] = []
    const young = new THREE.Color(0xfff3a8), old = new THREE.Color(0x3b2a6e)
    out.forEach((p, i) => {
      pos.push(p.x, p.y, p.z)
      const c = old.clone().lerp(young, Math.pow(i / out.length, 1.6))
      col.push(c.r, c.g, c.b)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    this.trail.geometry.dispose()
    this.trail.geometry = g
  }

  // --------------------------------------------------------------------------
  // Loop
  // --------------------------------------------------------------------------

  private start(): void {
    if (this.animationId !== null) return
    this.lastTime = performance.now()
    const loop = () => {
      this.animationId = requestAnimationFrame(loop)
      this.frame()
    }
    loop()
  }

  private stop(): void {
    if (this.animationId !== null) cancelAnimationFrame(this.animationId)
    this.animationId = null
  }

  setActive(active: boolean): void {
    this.renderer.domElement.style.display = active ? 'block' : 'none'
    this.legend.style.display = active ? 'block' : 'none'
    if (active) this.start(); else this.stop()
  }

  private frame(): void {
    const now = performance.now()
    const dt = Math.min(0.1, (now - this.lastTime) / 1000)
    this.lastTime = now
    this.time += dt

    this.orb.position.lerp(this.orbTarget, Math.min(1, dt * 3))
    const mat = this.orb.material as THREE.MeshStandardMaterial
    const halo = this.orbHalo.material as THREE.MeshBasicMaterial
    if (this.asleep) {
      mat.emissive.setHex(0x2a3a9a)
      halo.color.setHex(0x4060ff)
      const breath = 0.6 + 0.4 * Math.sin(this.time * 0.8)
      mat.emissiveIntensity = 0.4 * breath
      this.orbLight.intensity = 0.8 * breath
      this.orbHalo.scale.setScalar(1 + 0.15 * breath)
    } else {
      // Calm is cyan; the worse it feels, the warmer and quicker the pulse.
      const d = Math.min(1, this.distress / 0.4)
      mat.emissive.setHSL(0.5 - 0.45 * d, 0.9, 0.5)
      halo.color.setHSL(0.5 - 0.45 * d, 0.9, 0.6)
      const pulse = 1 + (0.08 + 0.2 * d) * Math.sin(this.time * (2 + 6 * d))
      mat.emissiveIntensity = 1.1 * pulse
      this.orbLight.intensity = 2.5 * pulse
      this.orbHalo.scale.setScalar(pulse)
    }
    if (this.showEvents) {
      for (const child of this.eventGroup.children) {
        child.rotation.x += dt * (child.userData.spin ?? 0)
        child.rotation.y += dt * (child.userData.spin ?? 0) * 0.7
      }
    }
    for (const [id, mesh] of this.nodeMeshes) {
      const n = this.nodeData.get(id)
      if (n?.current) mesh.rotation.y += dt * 1.2
      else if (n?.visited) mesh.rotation.y += dt * 0.25
    }
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  // --------------------------------------------------------------------------
  // Utility
  // --------------------------------------------------------------------------

  pickPassageId(clientX: number, clientY: number): string | null {
    const rect = this.renderer.domElement.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    const ray = new THREE.Raycaster()
    ray.setFromCamera(ndc, this.camera)
    if (this.simple) {
      ray.params.Points = { threshold: 0.4 }
      const hitPoint = ray.intersectObject(this.pointCloud, false)[0]
      return hitPoint?.index !== undefined ? this.pointIds[hitPoint.index] ?? null : null
    }
    const hit = ray.intersectObjects(Array.from(this.nodeMeshes.values()), false)[0]
    const id = hit?.object.userData.passageId
    return typeof id === 'string' ? id : null
  }

  /** Point the camera at the cube from a preset angle. */
  setAngle(angle: 'outside' | 'front' | 'top'): void {
    if (angle === 'outside') this.camera.position.set(30, 22, 34)
    if (angle === 'front') this.camera.position.set(0, 0, 44)
    if (angle === 'top') this.camera.position.set(0, 46, 0.01)
    this.controls.target.set(0, 0, 0)
  }

  setAutoRotate(on: boolean): void { this.controls.autoRotate = on }

  resize(width: number, height: number): void {
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }

  getCanvas(): HTMLCanvasElement { return this.renderer.domElement }

  dispose(): void {
    this.stop()
    this.renderer.dispose()
    this.container.removeChild(this.renderer.domElement)
  }
}
