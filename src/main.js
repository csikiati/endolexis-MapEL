// The app's page logic. Kept out of index.html: Vite's inline-script proxy
// fails on Windows when the drive letter's case differs (E:/ vs e:/).
import { createEngine } from './engine.ts'
import { SAMPLE_DOCS } from './sample_docs.ts'
import { decodeText, textToDocuments } from './textworld/import.ts'

// UI Elements
const sessionStatus = document.getElementById('session-status')
const stepCountEl = document.getElementById('step-count')
const currentPassageEl = document.getElementById('current-passage')
const docList = document.getElementById('doc-list')
const logArea = document.getElementById('log-area')
const vizContainer = document.getElementById('visualization-container')
const btnLoadSample = document.getElementById('btn-load-sample')
const btnLoadFiles = document.getElementById('btn-load-files')
const fileInput = document.getElementById('file-input')
const btnStart = document.getElementById('btn-start')
const btnStep = document.getElementById('btn-step')
const btnAuto = document.getElementById('btn-auto')
const btnStop = document.getElementById('btn-stop')
const btnReport = document.getElementById('btn-report')
const btnExportPath = document.getElementById('btn-export-path')

// Engine
const engine = createEngine({
  seed: 12345,
  enableVisualization: true,
  enableSpeech: false,
  enableObserver: true,
  visualizationContainer: vizContainer
})
// Debug handle for the browser console; the Reader never reads it.
window.__endolexis = engine

let autoRunInterval = null

function log(message, type = '') {
  const entry = document.createElement('div')
  entry.className = `log-entry ${type}`
  entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`
  logArea.insertBefore(entry, logArea.firstChild)
  if (logArea.children.length > 100) logArea.removeChild(logArea.lastChild)
}

function updateUI() {
  const reader = engine.getReader()
  stepCountEl.textContent = `Steps: ${engine.getStepCount()}`
  const currentPid = reader.getCurrentPassageId()
  currentPassageEl.textContent = currentPid ? currentPid.slice(0, 20) : 'N/A'
  updateDocList()
}

function updateDocList() {
  const docs = engine.getTextWorld().getAllDocuments()
  docList.innerHTML = docs.map(doc => `
    <div class="doc-item" data-id="${doc.documentId}">
      <div class="doc-title">${doc.title}</div>
      <div class="doc-meta">${doc.versions.size} version(s), ${engine.getTextWorld().getPassagesByDocument(doc.documentId).length} passages</div>
    </div>
  `).join('')
}

function setRunning(running) {
  sessionStatus.textContent = running ? 'Running' : 'Stopped'
  sessionStatus.className = `status-badge ${running ? 'running' : 'stopped'}`
  btnStart.disabled = running
  btnStep.disabled = !running
  btnAuto.disabled = !running
  btnStop.disabled = !running
  // A finished session can still be reported; only report before any
  // session exists is unavailable.
  btnReport.disabled = !engine.getSessionId()
  btnExportPath.disabled = !engine.getSessionId()
  btnLoadSample.disabled = running
  btnLoadFiles.disabled = running
}

// Load sample documents
btnLoadSample.addEventListener('click', () => {
  const sampleDocs = SAMPLE_DOCS

  for (const doc of sampleDocs) {
    engine.addDocument(doc.title, doc.content, doc.metadata)
  }
  log('Sample documents loaded', 'perception')
  updateDocList()
})

// Load your own texts: one document per file (per part for MEK-style books)
btnLoadFiles.addEventListener('click', () => fileInput.click())
fileInput.addEventListener('change', async () => {
  const files = Array.from(fileInput.files || [])
  fileInput.value = ''
  for (const file of files) {
    try {
      const text = decodeText(new Uint8Array(await file.arrayBuffer()))
      const docs = textToDocuments(file.name, text)
      for (const doc of docs) engine.addDocument(doc.title, doc.content, doc.metadata)
      log(`Loaded ${file.name}: ${docs.length} document(s), ${Math.round(text.length / 1000)}k characters`, 'perception')
    } catch (error) {
      log(`Could not load ${file.name}: ${error instanceof Error ? error.message : String(error)}`, 'error')
    }
  }
  const passages = engine.getTextWorld().getAllPassages().length
  log(`World now has ${passages} passages`, 'perception')
  updateDocList()
})

// Start session
btnStart.addEventListener('click', () => {
  if (engine.getTextWorld().getAllDocuments().length === 0) {
    log('Load documents before starting a session', 'error')
    return
  }
  const passages = engine.getTextWorld().getAllPassages().length
  btnStart.disabled = true
  if (passages > 3000) log(`Calibrating senses on ${passages} passages, this takes a few seconds per 10,000…`, 'perception')
  // Let the log paint before calibration blocks the page.
  setTimeout(() => {
    engine.startSession()
    setRunning(engine.isSessionActive())
    log('Session started', 'perception')
    updateUI()
  }, 50)
})

// Single step
btnStep.addEventListener('click', async () => {
  if (btnStep.disabled) return
  btnStep.disabled = true
  try {
    const result = await engine.step()
    if (result) {
      log(`Step ${engine.getStepCount()}: ${result.choice.selectedOption.label} -> ${result.handResponse.status}`, 'action')
      if (result.retrieval.passage) {
        log(`Retrieved: ${result.retrieval.passage.text.slice(0, 80)}...`, 'outcome')
      }
    } else {
      log('No action available', 'action')
    }
  } catch (error) {
    log(`Step failed: ${error instanceof Error ? error.message : String(error)}`, 'error')
  } finally {
    setRunning(engine.isSessionActive())
    updateUI()
  }
})

// Auto run
btnAuto.addEventListener('click', async () => {
  btnAuto.textContent = 'Running...'
  btnAuto.disabled = true
  btnStep.disabled = true
  // Olvasó chooses every act itself now; keep the header counter live.
  const uiTimer = setInterval(updateUI, 500)
  try {
    await engine.runUntilStopped()
  } catch (error) {
    log(`Auto run failed: ${error instanceof Error ? error.message : String(error)}`, 'error')
  } finally {
    clearInterval(uiTimer)
    btnAuto.textContent = 'Auto Run'
    // Olvasó never stops itself (it rests and sleeps); only the user's
    // Stop Session ends the run.
    setRunning(engine.isSessionActive())
    updateUI()
  }
})

// Stop
btnStop.addEventListener('click', () => {
  engine.endSession()
  setRunning(false)
  log('Session ended', 'outcome')
  if (autoRunInterval) clearInterval(autoRunInterval)
})

// Report
btnReport.addEventListener('click', async () => {
  try {
    const report = await engine.generateSessionReport()
    if (report) {
      log('=== SESSION REPORT ===', 'outcome')
      log(report, 'outcome')
      console.log(report)
    } else {
      log('No session report available', 'error')
    }
  } catch (error) {
    log(`Report failed: ${error instanceof Error ? error.message : String(error)}`, 'error')
  }
})

// Export the path (STATE_POINTS, EVENTS, RELATIONS, signature) as JSON
btnExportPath.addEventListener('click', () => {
  const model = engine.getPathModel()
  const blob = new Blob([JSON.stringify({ sessionId: engine.getSessionId(), exportedAt: new Date().toISOString(), ...model }, null, 1)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `olvaso-utvonal-${engine.getStepCount()}-lepes.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  log(`Path exported: ${model.states.length} points, ${model.events.length} events`, 'outcome')
})

// Doc selection
docList.addEventListener('click', (e) => {
  const item = e.target.closest('.doc-item')
  if (item) {
    document.querySelectorAll('.doc-item').forEach(i => i.classList.remove('active'))
    item.classList.add('active')
    const docId = item.dataset.id
    log(`Selected document: ${docId}`, 'perception')
  }
})

// Initial UI
updateDocList()
log('Endolexis engine initialized. Load sample docs to begin.')
