/**
 * UI Panels - Three-panel layout for the prototype.
 * 1. Central Context Landscape (concept: context terrain)
 * 2. State & Detail Panel
 * 3. Timeline Panel
 */

import type { BodySnapshot } from '../body/olvaso'
import { CrystalVisualization, CrystalFrame } from './crystal'
import * as THREE from 'three'
import { ContextLandscapeVisualization, SurfaceSample } from './terrain'
import { ReaderInput } from '../context/collector'
import { ReaderSnapshot } from '../reader/core'
import { Passage } from '../textworld'
import { SourcePassage } from '../hands/retriever'

// ============================================================================
// Types
// ============================================================================

export interface ProjectionLegend {
  x: string
  z: string
  height: string
  value: string
  hue: string
  saturation: string
  scale: number
  heightScale: number
}

export interface PanelConfig {
  container: HTMLElement
  onPassageSelect?: (passageId: string) => void
  onActionSelect?: (actionId: string) => void
  onTimelineSelect?: (event: TimelineEvent) => void
  onResumeLive?: () => void
}

export interface StatePanelData {
  snapshot: ReaderSnapshot
  currentObservation: ReaderInput | null
  currentPassage: Passage | SourcePassage | null
  readerPosition?: { x: number; y: number; z: number }
  projection?: ProjectionLegend
  notice?: { kind: 'replay' | 'preview'; text: string }
  /** Observer view of Olvasó's body; shown only, never fed back. */
  body?: BodySnapshot | null
}

export interface TimelineReplay {
  stateVector: number[]
  uncertainty: number
  pressure: number
  observationCount: number
  actionCount: number
  visitedCount: number
  memoryStrength: number
  position: { x: number; y: number; z: number }
  passageId?: string
}

export interface TimelineEvent {
  timestamp: number
  type: 'perception' | 'action' | 'outcome' | 'speech' | 'discrimination'
  label: string
  details: Record<string, unknown>
  passageId?: string
  /** State at this moment, used by timeline replay. */
  replay?: TimelineReplay
}

// ============================================================================
// Main Panel Controller
// ============================================================================

export class PanelController {
  private config: PanelConfig
  private landscapeViz: ContextLandscapeVisualization | null = null
  private crystalViz: CrystalVisualization | null = null
  private activeView: 'crystal' | 'landscape' = 'crystal'
  private rotating = true
  private showEvents = false
  private graphicsOn = true

  // DOM elements
  private root: HTMLElement
  private landscapeContainer: HTMLElement
  private stateContainer: HTMLElement
  private timelineContainer: HTMLElement

  // Data
  private timelineEvents: TimelineEvent[] = []
  private maxTimelineEvents = 100

  constructor(config: PanelConfig) {
    this.config = config
    this.root = this.createRoot()
    this.landscapeContainer = this.root.querySelector('#landscape-panel')!
    this.stateContainer = this.root.querySelector('#state-panel')!
    this.timelineContainer = this.root.querySelector('#timeline-panel')!

    config.container.appendChild(this.root)
    this.initLandscape()
    this.bindEvents()
  }

  private createRoot(): HTMLElement {
    const root = document.createElement('div')
    root.className = 'mapel-root'
    root.style.cssText = `
      display: grid;
      grid-template-columns: minmax(0, 1fr) 320px;
      grid-template-rows: minmax(0, 1fr) 220px;
      height: 100%;
      width: 100%;
      gap: 8px;
      padding: 8px;
      box-sizing: border-box;
      background: #0b1020;
      color: #e7edf8;
      font-family: system-ui, -apple-system, sans-serif;
    `
    root.innerHTML = `
      <div id="landscape-panel" style="
        grid-column: 1;
        grid-row: 1;
        border: 1px solid #2c3c5a;
        border-radius: 12px;
        overflow: hidden;
        background: #091426;
        position: relative;
        min-height: 0;
      ">
        <div id="landscape-caption" style="
          position: absolute; left: 12px; top: 10px; z-index: 2;
          font-size: 0.7rem; letter-spacing: 0.12em; text-transform: uppercase;
          color: #a9b7cf; pointer-events: none;
        ">Kontextuskristály · élő nézet</div>
        <canvas id="path-strip" width="520" height="120" title="Szöveghely az olvasási idő függvényében" style="
          position: absolute; right: 12px; bottom: 10px; z-index: 2; width: 260px; height: 60px;
          background: rgba(6, 10, 24, 0.7); border: 1px solid #2c3c5a; border-radius: 6px;
        "></canvas>
        <div id="landscape-views" style="
          position: absolute; right: 12px; top: 8px; z-index: 2; display: flex; gap: 6px;
        ">
          <button data-view="crystal" class="view-btn">Kristály</button>
          <button data-view="rotate" class="view-btn">Forgás</button>
          <button data-view="events" class="view-btn">Események</button>
          <button data-view="points" class="view-btn" title="Minden hely egy pont, Olvasó egy kis gömb">Pontok</button>
          <span style="width: 10px;"></span>
          <button data-view="nographics" class="view-btn" title="Nincs rajzolás: Olvasó a háttérben olvas, gyorsabban">Grafika ki</button>
        </div>
        <div id="graphics-off" style="
          display: none; position: absolute; inset: 0; z-index: 1; align-items: center; justify-content: center;
          flex-direction: column; gap: 8px; color: #a9b7cf; font-size: 0.85rem; background: #091426;
        ">
          <div style="font-size: 1rem; color: #67e8f9;">Grafika kikapcsolva</div>
          <div>Olvasó a háttérben olvas. Az Életút és a Megértés panel tovább frissül.</div>
          <div id="graphics-off-steps" style="font-family: monospace;"></div>
        </div>
      </div>
      <div id="state-panel" style="
        grid-column: 2;
        grid-row: 1 / 3;
        border: 1px solid #2c3c5a;
        border-radius: 12px;
        padding: 16px;
        overflow-y: auto;
        background: #111a2e;
        min-height: 0;
      ">
        <h2 style="margin: 0 0 16px; color: #67e8f9; font-size: 1.1rem;">Olvasó Állapot</h2>
        <div id="state-content"></div>
      </div>
      <div id="timeline-panel" style="
        grid-column: 1;
        grid-row: 2;
        border: 1px solid #2c3c5a;
        border-radius: 12px;
        padding: 12px 16px;
        overflow-y: auto;
        background: #111a2e;
        min-height: 0;
      ">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <h2 style="margin: 0; color: #67e8f9; font-size: 1.1rem;">Idővonal</h2>
          <button id="clear-timeline" style="
            background: #2c3c5a; border: none; color: #a9b7cf; padding: 4px 12px;
            border-radius: 4px; cursor: pointer; font-size: 0.8rem;
          ">Törlés</button>
        </div>
        <div id="timeline-content"></div>
      </div>
    `
    return root
  }

  private initLandscape(): void {
    // The landscape (Domborzat / Útvonal / Dimenzió) was dropped: the crystal
    // does its job. ContextLandscapeVisualization stays in terrain.ts, unused.
    this.crystalViz = new CrystalVisualization(
      this.landscapeContainer,
      this.landscapeContainer.clientWidth || 800,
      this.landscapeContainer.clientHeight || 500
    )
    this.setActiveView('crystal')

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => {
        const width = this.landscapeContainer.clientWidth
        const height = this.landscapeContainer.clientHeight
        if (width > 0 && height > 0) {
          this.landscapeViz?.resize(width, height)
          this.crystalViz?.resize(width, height)
        }
      })
      observer.observe(this.landscapeContainer)
    }
  }

  // ---------------------------------------------------------------------------
  // State Panel Updates
  // ---------------------------------------------------------------------------

  updateStatePanel(data: StatePanelData): void {
    const content = this.stateContainer.querySelector('#state-content')!
    const { snapshot, currentObservation, currentPassage, readerPosition, projection, notice, body } = data

    let html = ''

    if (notice) {
      html += `
        <div style="margin-bottom: 16px; padding: 10px 12px; background: rgba(251, 191, 36, 0.10); border: 1px solid rgba(251, 191, 36, 0.45); border-radius: 8px; font-size: 0.78rem; color: #fde68a;">
          <div style="display: flex; justify-content: space-between; gap: 10px; align-items: center;">
            <span>${this.escapeHtml(notice.text)}</span>
            <button id="resume-live" style="background: #2c3c5a; border: none; color: #e7edf8; padding: 3px 10px; border-radius: 4px; cursor: pointer; font-size: 0.72rem; white-space: nowrap;">Élő nézet</button>
          </div>
        </div>
      `
    }

    // Current passage
    if (currentPassage) {
      html += `
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Jelenlegi szöveghely</div>
          <div style="font-family: monospace; font-size: 0.85rem; color: #fff; height: 140px; overflow-y: auto; line-height: 1.5;">${this.escapeHtml(currentPassage.text || String(currentPassage))}</div>
          <div style="margin-top: 8px; font-size: 0.75rem; color: #a9b7cf;">
            ${'documentTitle' in currentPassage && currentPassage.documentTitle ? `Dokumentum: ${this.escapeHtml(currentPassage.documentTitle)}` : ''}
            ${currentPassage.passageId ? ` | ID: ${currentPassage.passageId.slice(0, 12)}` : ''}
            ${'span' in currentPassage && currentPassage.span ? ` | span: ${currentPassage.span[0]}–${currentPassage.span[1]}` : ''}
          </div>
        </div>
      `
    }

    // Projected coordinates
    if (readerPosition) {
      html += `
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Vetített koordináta</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; font-family: monospace; font-size: 0.75rem; text-align: center;">
            <div style="padding: 4px 6px; background: rgba(103, 232, 249, 0.12); border-radius: 4px;">X ${readerPosition.x.toFixed(2)}</div>
            <div style="padding: 4px 6px; background: rgba(52, 211, 153, 0.12); border-radius: 4px;">Z ${readerPosition.z.toFixed(2)}</div>
            <div style="padding: 4px 6px; background: rgba(251, 191, 36, 0.12); border-radius: 4px;">H ${readerPosition.y.toFixed(2)}</div>
          </div>
          ${projection ? `
            <div style="margin-top: 8px; font-size: 0.7rem; color: #a9b7cf;">
              Vetítés: X = ${projection.x}, Z = ${projection.z}, magasság = ${projection.height}, szín = ${projection.value}, hue = ${projection.hue}, elhomítás = ${projection.saturation}
            </div>
          ` : ''}
        </div>
      `
    }

    // Reader state vector (anonymized)
    html += `
      <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
        <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Belső állapotvektor (anonimizált)</div>
        <div style="font-size: 0.68rem; color: #7f8ea8; margin-bottom: 6px;">első 16 / ${snapshot.stateVector.length} dimenzió</div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; font-family: monospace; font-size: 0.7rem;">
          ${snapshot.stateVector.slice(0, 16).map((v) => `
            <div style="padding: 2px 6px; background: ${v > 0 ? 'rgba(103, 232, 249, 0.2)' : 'rgba(255, 107, 107, 0.2)'}; border-radius: 4px; text-align: center;">
              ${v.toFixed(3)}
            </div>
          `).join('')}
        </div>
      </div>
    `

    // Metrics
    html += `
      <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
        <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Metrikák</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 0.85rem;">
          <div><span style="color: #a9b7cf;">Bizonytalanság:</span> <strong>${(snapshot.uncertainty * 100).toFixed(1)}%</strong></div>
          <div><span style="color: #a9b7cf;">Nyomás:</span> <strong>${(snapshot.pressure * 100).toFixed(1)}%</strong></div>
          <div><span style="color: #a9b7cf;">Érzékelések:</span> <strong>${snapshot.observationCount}</strong></div>
          <div><span style="color: #a9b7cf;">Cselekvések:</span> <strong>${snapshot.actionCount}</strong></div>
          <div><span style="color: #a9b7cf;">Látogatott helyek:</span> <strong>${snapshot.visitedPassages.length}</strong></div>
          <div><span style="color: #a9b7cf;">Memória erősség:</span> <strong>${(snapshot.memoryStats.strongestMemory?.strength || 0).toFixed(2)}</strong></div>
        </div>
      </div>
    `

    // The body (observer view): the hidden quantities Olvasó never sees
    if (body) {
      const names = ['Töltés', 'Nyugalom', 'Kapcsolat', 'Erőfeszítés']
      const rest = [0.5, 0.7, 0.45, 0.15]
      const actNames: Record<string, string> = {
        rest: 'pihen', continue: 'tovább', structural_neighbor: 'szomszéd',
        reference_link: 'kapcsolódás', return: 'vissza', explore: 'felfedez'
      }
      html += `
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px;">Test (csak megfigyelő látja)</div>
          <div style="font-size: 0.72rem; color: #7f8ba3; margin-bottom: 8px;">${body.mode === 'asleep' ? 'alszik' : 'ébren'} · ${body.patterns} minta · ${body.sleeps} alvás · utolsó: ${actNames[body.lastAct] ?? body.lastAct}</div>
          ${body.hidden.map((v, i) => `
            <div style="display: grid; grid-template-columns: 90px 1fr 40px; gap: 6px; align-items: center; font-size: 0.75rem; margin-bottom: 4px;">
              <span style="color: #a9b7cf;">${names[i]}</span>
              <div style="position: relative; height: 8px; background: #1a2740; border-radius: 4px;">
                <div style="position: absolute; left: 0; top: 0; bottom: 0; width: ${(v * 100).toFixed(1)}%; background: #67e8f9; border-radius: 4px;"></div>
                <div style="position: absolute; left: ${(rest[i] * 100).toFixed(1)}%; top: -2px; bottom: -2px; width: 2px; background: #fbbf24;"></div>
              </div>
              <span style="text-align: right;">${v.toFixed(2)}</span>
            </div>`).join('')}
          <div style="font-size: 0.75rem; margin-top: 6px;"><span style="color: #a9b7cf;">Rossz érzés:</span> <strong>${body.distress.toFixed(3)}</strong>
            &nbsp; <span style="color: #a9b7cf;">Jutalom:</span> <strong>${body.lastReward === null ? '–' : body.lastReward.toFixed(2)}</strong></div>
          <div style="font-size: 0.7rem; color: #7f8ba3; margin-top: 4px;">${Object.entries(body.actCounts).map(([k, n]) => `${actNames[k] ?? k} ${n}`).join(' · ')}</div>
        </div>
      `
    }

    // Current observation channels
    if (currentObservation) {
      html += `
        <div style="padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Érzékelő csatornák (${currentObservation.anonymousChannels.length})</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 0.75rem;">
            ${currentObservation.anonymousChannels.map(ch => `
              <div style="padding: 6px; background: rgba(103, 232, 249, 0.1); border-radius: 4px; border: 1px solid rgba(103, 232, 249, 0.2);">
                <div style="color: #67e8f9; font-weight: 500;">${ch.anonChannelId}</div>
                <div style="color: #a9b7cf;">Dim: ${ch.dimensionCount}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `
    }

    content.innerHTML = html
  }

  // ---------------------------------------------------------------------------
  // Timeline Panel
  // ---------------------------------------------------------------------------

  addTimelineEvent(event: TimelineEvent): void {
    this.timelineEvents.unshift(event)
    if (this.timelineEvents.length > this.maxTimelineEvents) {
      this.timelineEvents.pop()
    }
    if (this.graphicsOn) this.renderTimeline()
  }

  private renderTimeline(): void {
    const content = this.timelineContainer.querySelector('#timeline-content')!
    content.innerHTML = this.timelineEvents.map((event, i) => `
      <div class="timeline-event" data-index="${i}" style="
        padding: 8px 12px;
        margin-bottom: 4px;
        background: ${i === 0 ? 'rgba(103, 232, 249, 0.15)' : 'rgba(255, 255, 255, 0.02)'};
        border-radius: 6px;
        border-left: 3px solid ${this.getEventColor(event.type)};
        cursor: pointer;
        transition: all 0.2s;
      ">
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem;">
          <span style="color: #67e8f9; font-weight: 500;">${this.escapeHtml(event.label)}</span>
          <span style="color: #a9b7cf;">${new Date(event.timestamp).toLocaleTimeString()}</span>
        </div>
        <div style="font-size: 0.7rem; color: #a9b7cf; margin-top: 4px;">
          ${Object.entries(event.details).map(([k, v]) => `${this.escapeHtml(k)}: ${this.escapeHtml(typeof v === 'object' ? JSON.stringify(v) : String(v))}`).join(' | ')}
        </div>
      </div>
    `).join('')
  }

  private getEventColor(type: TimelineEvent['type']): string {
    switch (type) {
      case 'perception': return '#67e8f9'
      case 'action': return '#fbbf24'
      case 'outcome': return '#34d399'
      case 'speech': return '#f472b6'
      case 'discrimination': return '#a78bfa'
      default: return '#a9b7cf'
    }
  }

  clearTimeline(): void {
    this.timelineEvents = []
    this.renderTimeline()
  }

  // ---------------------------------------------------------------------------
  // Landscape Updates
  // ---------------------------------------------------------------------------

  /** Switch between the crystal and the landscape; only the shown one animates. */
  setActiveView(view: 'crystal' | 'landscape'): void {
    this.activeView = view
    this.crystalViz?.setActive(view === 'crystal')
    this.landscapeViz?.setActive(view === 'landscape')
    const caption = this.root.querySelector('#landscape-caption')
    if (caption) caption.textContent = view === 'crystal' ? 'Kontextuskristály · élő nézet' : 'Kontextustáj · élő nézet'
    this.root.querySelectorAll<HTMLButtonElement>('.view-btn').forEach(btn => {
      const on = btn.dataset.view === view
      btn.style.borderColor = on ? '#67e8f9' : '#2c3c5a'
      btn.style.color = on ? '#e7edf8' : '#a9b7cf'
    })
  }

  getActiveView(): 'crystal' | 'landscape' { return this.activeView }

  /**
   * No-graphics mode: nothing is drawn (the crystal stops rendering, the state
   * panel and timeline stop updating), so Olvasó can run in the background.
   */
  setGraphics(on: boolean): void {
    this.graphicsOn = on
    this.crystalViz?.setActive(on && this.activeView === 'crystal')
    const off = this.root.querySelector<HTMLElement>('#graphics-off')
    if (off) off.style.display = on ? 'none' : 'flex'
    const strip = this.root.querySelector<HTMLElement>('#path-strip')
    if (strip) strip.style.display = on ? 'block' : 'none'
    if (on) this.renderTimeline()
  }

  isGraphicsOn(): boolean { return this.graphicsOn }

  /** In no-graphics mode, a single cheap line of progress. */
  showBackgroundProgress(text: string): void {
    const el = this.root.querySelector('#graphics-off-steps')
    if (el) el.textContent = text
  }

  getCrystalViz(): CrystalVisualization | null { return this.crystalViz }

  updateCrystal(frame: CrystalFrame): void {
    this.crystalViz?.update(frame)
  }

  /**
   * The strip under the crystal: where in the text (vertical, global passage
   * order, coloured by document) Olvasó was at each moment of reading time
   * (horizontal). Grey dots are rests, sleeps are blue columns, ticks under
   * the strip mark returns (violet) and thresholds (white).
   */
  updatePathStrip(data: {
    points: Array<{ t: number; pos: number; doc: number; moved: boolean; slept: boolean }>
    total: number
    marks: Array<{ t: number; type: string }>
  }): void {
    const canvas = this.root.querySelector<HTMLCanvasElement>('#path-strip')
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const W = canvas.width, H = canvas.height, pad = 8, base = H - 14
    ctx.clearRect(0, 0, W, H)
    const n = data.points.length
    if (n < 2) return
    const tMax = Math.max(1, data.points[n - 1].t)
    const x = (t: number) => pad + (W - 2 * pad) * (t / tMax)
    const y = (p: number) => pad + (base - 2 * pad) * (1 - p / Math.max(1, data.total - 1))
    const hues = [0.53, 0.08, 0.83, 0.33, 0.62, 0.15]
    const hsl = (doc: number, l: number) => `hsl(${Math.round(hues[doc % hues.length] * 360)}, 85%, ${l}%)`
    ctx.fillStyle = 'rgba(64, 96, 255, 0.25)'
    for (const p of data.points) if (p.slept) ctx.fillRect(x(p.t) - 2, pad, 4, base - pad)
    ctx.lineWidth = 2
    for (let i = 1; i < n; i++) {
      const a = data.points[i - 1], b = data.points[i]
      ctx.strokeStyle = hsl(b.doc, 60)
      ctx.globalAlpha = b.doc === a.doc ? 0.9 : 0.35
      ctx.beginPath(); ctx.moveTo(x(a.t), y(a.pos)); ctx.lineTo(x(b.t), y(b.pos)); ctx.stroke()
    }
    ctx.globalAlpha = 1
    for (const m of data.marks) {
      ctx.fillStyle = m.type === 'return' ? '#c084fc' : '#ffffff'
      ctx.fillRect(x(m.t) - 1, base + (m.type === 'return' ? 2 : 7), 2, 4)
    }
  }

  getLandscapeViz(): ContextLandscapeVisualization | null {
    return this.landscapeViz
  }

  updateLandscape(data: {
    readerPosition: { x: number; y: number; z: number }
    readerVelocity?: { x: number; y: number; z: number }
    textObjects: Array<{ passageId: string; position: { x: number; y: number; z: number }; visited: boolean; current: boolean }>
  }): void {
    if (!this.landscapeViz) return

    const pos = new THREE.Vector3(data.readerPosition.x, data.readerPosition.y, data.readerPosition.z)
    const vel = data.readerVelocity
      ? new THREE.Vector3(data.readerVelocity.x, data.readerVelocity.y, data.readerVelocity.z)
      : undefined

    this.landscapeViz.updateReaderPosition(pos, vel)

    for (const obj of data.textObjects) {
      const p = new THREE.Vector3(obj.position.x, obj.position.y, obj.position.z)
      if (!this.landscapeViz.getTextObject(obj.passageId)) {
        this.landscapeViz.addTextObject(obj.passageId, p, {})
      }
      this.landscapeViz.updateTextObject(obj.passageId, { visited: obj.visited, current: obj.current, position: p })
    }
  }

  // ---------------------------------------------------------------------------
  // Event Handlers
  // ---------------------------------------------------------------------------

  bindEvents(): void {
    this.root.querySelector('#clear-timeline')?.addEventListener('click', () => this.clearTimeline())

    // Replay/preview banners offer a way back to the live state.
    this.stateContainer.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'resume-live') {
        this.config.onResumeLive?.()
      }
    })

    // Text objects are clickable: they open an Observer-side preview of the
    // source passage, without moving the Reader.
    this.landscapeViz?.getCanvas().addEventListener('click', (e) => {
      const passageId = this.landscapeViz?.pickPassageId(e.clientX, e.clientY)
      if (passageId) this.config.onPassageSelect?.(passageId)
    })
    this.crystalViz?.getCanvas().addEventListener('click', (e) => {
      const passageId = this.crystalViz?.pickPassageId(e.clientX, e.clientY)
      if (passageId) this.config.onPassageSelect?.(passageId)
    })

    this.timelineContainer.querySelector('#timeline-content')?.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement).closest('.timeline-event') as HTMLElement | null
      if (!target) return
      const index = Number(target.dataset.index)
      const event = this.timelineEvents[index]
      if (event) this.config.onTimelineSelect?.(event)
    })

    this.root.querySelectorAll<HTMLButtonElement>('.view-btn').forEach(btn => {
      btn.style.cssText = `
        background: rgba(44, 60, 90, 0.8); border: 1px solid #2c3c5a; color: #a9b7cf;
        padding: 3px 10px; border-radius: 4px; cursor: pointer; font-size: 0.72rem;
      `
      btn.addEventListener('click', () => {
        const view = btn.dataset.view
        if (view === 'crystal') {
          this.setActiveView('crystal')
          this.crystalViz?.setAngle('outside')
        } else if (view === 'events') {
          this.showEvents = !this.showEvents
          this.crystalViz?.setShowEvents(this.showEvents)
          btn.style.color = this.showEvents ? '#fbbf24' : '#a9b7cf'
        } else if (view === 'rotate') {
          this.rotating = !this.rotating
          this.crystalViz?.setAutoRotate(this.rotating)
          btn.style.color = this.rotating ? '#a9b7cf' : '#fbbf24'
        } else if (view === 'points') {
          const on = !this.crystalViz?.isSimple()
          this.crystalViz?.setSimple(on)
          btn.style.color = on ? '#fbbf24' : '#a9b7cf'
        } else if (view === 'nographics') {
          this.setGraphics(!this.graphicsOn)
          btn.textContent = this.graphicsOn ? 'Grafika ki' : 'Grafika be'
          btn.style.color = this.graphicsOn ? '#a9b7cf' : '#fbbf24'
        }
      })
    })
    this.setActiveView(this.activeView)
  }

  // ---------------------------------------------------------------------------
  // Utility
  // ---------------------------------------------------------------------------

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  }

  resize(width: number, height: number): void {
    this.landscapeViz?.resize(width, height)
  }

  dispose(): void {
    this.landscapeViz?.dispose()
    this.root.remove()
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createPanelController(config: PanelConfig): PanelController {
  return new PanelController(config)
}
