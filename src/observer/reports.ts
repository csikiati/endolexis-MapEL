/**
 * Observer Reports - Generates human-readable experimental reports.
 */

import { TraceRecorder, SessionTrace } from './traces'
import { MetricsComputer, ExperimentMetrics, MetricResult } from './metrics'
import { LeakageDetector, LeakTestResult } from './leakage'

// ============================================================================
// Types
// ============================================================================

export interface ReportSection {
  title: string
  content: string
  level: number // 1-3
}

export interface ExperimentReport {
  reportId: string
  experimentId: string
  title: string
  generatedAt: number
  sessions: string[]
  sections: ReportSection[]
  metrics: MetricResult[]
  leakageTests: LeakTestResult[]
  conclusions: string[]
  recommendations: string[]
}

export interface SessionReport {
  reportId: string
  sessionId: string
  readerId: string
  generatedAt: number
  duration: number
  summary: {
    totalEvents: number
    perceptions: number
    actions: number
    discriminationTrials: number
    speechTurns: number
    errors: number
  }
  metrics: MetricResult[]
  leakageTests: LeakTestResult[]
  timeline: string[]
}

// ============================================================================
// Report Generator
// ============================================================================

export class ReportGenerator {
  private traceRecorder: TraceRecorder
  private metricsComputer: MetricsComputer
  private leakageDetector: LeakageDetector

  constructor(
    traceRecorder: TraceRecorder,
    metricsComputer: MetricsComputer,
    leakageDetector: LeakageDetector
  ) {
    this.traceRecorder = traceRecorder
    this.metricsComputer = metricsComputer
    this.leakageDetector = leakageDetector
  }

  // ---------------------------------------------------------------------------
  // Session Report
  // ---------------------------------------------------------------------------

  async generateSessionReport(sessionId: string): Promise<SessionReport> {
    const session = this.traceRecorder.getSession(sessionId)
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`)
    }

    const duration = (session.endTime || Date.now()) - session.startTime
    const metrics = this.metricsComputer.computeAllMetrics(sessionId)
    const leakageTests = await this.leakageDetector.runFullLeakageSuite(sessionId)

    const timeline = session.events.slice(0, 50).map(e => 
      `[${new Date(e.timestamp).toISOString()}] ${e.type}: ${JSON.stringify(e.publicData).slice(0, 100)}`
    )

    return {
      reportId: `rpt_${Date.now()}`,
      sessionId,
      readerId: session.readerId,
      generatedAt: Date.now(),
      duration,
      summary: {
        totalEvents: session.events.length,
        perceptions: session.summary.perceptionCount,
        actions: session.summary.actionCount,
        discriminationTrials: session.summary.discriminationTrials,
        speechTurns: session.summary.speechTurns,
        errors: session.summary.errors
      },
      metrics,
      leakageTests,
      timeline
    }
  }

  // ---------------------------------------------------------------------------
  // Experiment Report
  // ---------------------------------------------------------------------------

  async generateExperimentReport(
    experimentId: string,
    sessionIds: string[],
    title: string
  ): Promise<ExperimentReport> {
    const experimentMetrics = this.metricsComputer.computeExperimentMetrics(experimentId, sessionIds)
    
    // Run leakage tests on all sessions
    const allLeakageTests: LeakTestResult[] = []
    for (const sessionId of sessionIds) {
      const tests = await this.leakageDetector.runFullLeakageSuite(sessionId)
      allLeakageTests.push(...tests)
    }

    const sections = this.buildExperimentSections(experimentMetrics, allLeakageTests)
    const conclusions = this.drawConclusions(experimentMetrics, allLeakageTests)
    const recommendations = this.generateRecommendations(experimentMetrics, allLeakageTests)

    return {
      reportId: `rpt_${Date.now()}`,
      experimentId,
      title,
      generatedAt: Date.now(),
      sessions: sessionIds,
      sections,
      metrics: experimentMetrics.metrics,
      leakageTests: allLeakageTests,
      conclusions,
      recommendations
    }
  }

  // ---------------------------------------------------------------------------
  // Report Building
  // ---------------------------------------------------------------------------

  private buildExperimentSections(
    metrics: ExperimentMetrics,
    leakageTests: LeakTestResult[]
  ): ReportSection[] {
    const sections: ReportSection[] = []

    // Overview
    sections.push({
      title: 'Experiment Overview',
      level: 1,
      content: `Experiment ${metrics.experimentId} across ${metrics.sessionIds.length} sessions. 
      Computed ${metrics.metrics.length} aggregated metrics at ${new Date(metrics.computedAt).toISOString()}.`
    })

    // Metrics Summary
    const metricsByCategory = this.groupMetricsByCategory(metrics.metrics)
    for (const [category, catMetrics] of Object.entries(metricsByCategory)) {
      sections.push({
        title: category,
        level: 2,
        content: catMetrics.map(m => 
          `- **${m.name}**: ${m.value.toFixed(4)} (n=${m.sampleSize})${m.confidenceInterval ? ` [CI: ${m.confidenceInterval[0].toFixed(3)}-${m.confidenceInterval[1].toFixed(3)}]` : ''}`
        ).join('\n')
      })
    }

    // Leakage Tests
    sections.push({
      title: 'Leakage Detection',
      level: 1,
      content: leakageTests.map(t => 
        `- **${t.name}**: ${t.significant ? '⚠️ SIGNIFICANT LEAKAGE' : '✓ No leakage detected'} (p=${t.pValue.toFixed(4)}, stat=${t.statistic.toFixed(4)})`
      ).join('\n')
    })

    return sections
  }

  private groupMetricsByCategory(metrics: MetricResult[]): Record<string, MetricResult[]> {
    const categories: Record<string, MetricResult[]> = {}
    for (const m of metrics) {
      const category = m.name.split('_')[0] // e.g., 'perception', 'discrimination', 'navigation'
      if (!categories[category]) categories[category] = []
      categories[category].push(m)
    }
    return categories
  }

  private drawConclusions(metrics: ExperimentMetrics, leakageTests: LeakTestResult[]): string[] {
    const conclusions: string[] = []

    // Check leakage
    const significantLeaks = leakageTests.filter(t => t.significant)
    if (significantLeaks.length > 0) {
      conclusions.push(`⚠️ CRITICAL: ${significantLeaks.length} significant leakage(s) detected. Results may be invalid.`)
    } else {
      conclusions.push('✓ No significant observer leakage detected.')
    }

    // Check key metrics
    const discAcc = metrics.metrics.find(m => m.name === 'discrimination_accuracy')
    if (discAcc) {
      if (discAcc.value > 0.7) {
        conclusions.push(`✓ Strong discrimination accuracy: ${discAcc.value.toFixed(3)}`)
      } else if (discAcc.value > 0.55) {
        conclusions.push(`~ Moderate discrimination accuracy: ${discAcc.value.toFixed(3)} (above chance)`)
      } else {
        conclusions.push(`✗ Weak discrimination accuracy: ${discAcc.value.toFixed(3)} (near chance)`)
      }
    }

    const navRate = metrics.metrics.find(m => m.name === 'navigation_success_rate')
    if (navRate) {
      conclusions.push(`Navigation success rate: ${navRate.value.toFixed(3)}`)
    }

    const predRed = metrics.metrics.find(m => m.name === 'prediction_error_reduction')
    if (predRed && predRed.value > 0.1) {
      conclusions.push(`✓ Prediction error reduced by ${(predRed.value * 100).toFixed(1)}% over session`)
    }

    return conclusions
  }

  private generateRecommendations(metrics: ExperimentMetrics, leakageTests: LeakTestResult[]): string[] {
    const recommendations: string[] = []

    const significantLeaks = leakageTests.filter(t => t.significant)
    if (significantLeaks.length > 0) {
      recommendations.push('URGENT: Fix leakage before drawing conclusions. Check anonymization and channel separation.')
    }

    const discAcc = metrics.metrics.find(m => m.name === 'discrimination_accuracy')
    if (discAcc && discAcc.value < 0.6) {
      recommendations.push('Discrimination near chance. Consider: more training, better sensors, or different task.')
    }

    const perceptionStab = metrics.metrics.find(m => m.name === 'perception_stability')
    if (perceptionStab && perceptionStab.value < 0.8) {
      recommendations.push('Low perception stability. Check sensor reproducibility and anonymization consistency.')
    }

    const navRate = metrics.metrics.find(m => m.name === 'navigation_success_rate')
    if (navRate && navRate.value < 0.8) {
      recommendations.push('Navigation success rate low. Verify Hand/Resolver logic and TextWorld connectivity.')
    }

    if (recommendations.length === 0) {
      recommendations.push('All core metrics healthy. Consider advancing to next experimental phase.')
    }

    return recommendations
  }

  // ---------------------------------------------------------------------------
  // Formatting
  // ---------------------------------------------------------------------------

  formatSessionReport(report: SessionReport): string {
    return `# Session Report: ${report.sessionId}

**Reader**: ${report.readerId}  
**Generated**: ${new Date(report.generatedAt).toISOString()}  
**Duration**: ${(report.duration / 1000).toFixed(1)}s

## Summary
- Total Events: ${report.summary.totalEvents}
- Perceptions: ${report.summary.perceptions}
- Actions: ${report.summary.actions}
- Discrimination Trials: ${report.summary.discriminationTrials}
- Speech Turns: ${report.summary.speechTurns}
- Errors: ${report.summary.errors}

## Metrics
${report.metrics.map(m => `- **${m.name}**: ${m.value.toFixed(4)} (n=${m.sampleSize})`).join('\n')}

## Leakage Tests
${report.leakageTests.map(t => `- **${t.name}**: ${t.significant ? '⚠️ LEAK' : '✓ OK'} (p=${t.pValue.toFixed(4)})`).join('\n')}

## Timeline (first 50 events)
${report.timeline.join('\n')}
`
  }

  formatExperimentReport(report: ExperimentReport): string {
    return `# Experiment Report: ${report.title}

**Experiment ID**: ${report.experimentId}  
**Generated**: ${new Date(report.generatedAt).toISOString()}  
**Sessions**: ${report.sessions.length}

## Sections
${report.sections.map(s => `${'#'.repeat(s.level)} ${s.title}\n\n${s.content}`).join('\n\n')}

## Conclusions
${report.conclusions.map(c => `- ${c}`).join('\n')}

## Recommendations
${report.recommendations.map(r => `- ${r}`).join('\n')}

## Metrics Summary
${report.metrics.map(m => `- **${m.name}**: ${m.value.toFixed(4)} (n=${m.sampleSize})`).join('\n')}

## Leakage Tests
${report.leakageTests.map(t => `- **${t.name}**: ${t.significant ? '⚠️ LEAK' : '✓ OK'} (p=${t.pValue.toFixed(4)})`).join('\n')}
`
  }
}

// ============================================================================
// Factory
// ============================================================================

export function createReportGenerator(
  traceRecorder: TraceRecorder,
  metricsComputer: MetricsComputer,
  leakageDetector: LeakageDetector
): ReportGenerator {
  return new ReportGenerator(traceRecorder, metricsComputer, leakageDetector)
}