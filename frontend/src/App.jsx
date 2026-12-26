
import { useState, useEffect, useCallback } from 'react'
import './index.css'

const API_URL = 'https://multi-agent-platform-mep7.onrender.com'

const AGENTS = [
  { name: 'Order Agent', layer: '01', icon: '▣', description: 'Retrieves order details', key: 'order' },
  { name: 'Customer Agent', layer: '02', icon: '◉', description: 'Verifies customer profile', key: 'customer' },
  { name: 'Policy Agent', layer: '03', icon: '◇', description: 'Evaluates refund eligibility', key: 'eligibility' },
  { name: 'Refund Agent', layer: '04', icon: '₹', description: 'Initiates mock refund', key: 'refund' },
  { name: 'Notification Agent', layer: '05', icon: '⌁', description: 'Prepares customer notification', key: 'notification' },
]

function App() {
  const [orderId, setOrderId] = useState('ORD123')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [auditLogs, setAuditLogs] = useState([])
  const [auditLoading, setAuditLoading] = useState(false)
  const [apiStatus, setApiStatus] = useState('Checking')
  const [error, setError] = useState('')

  const fetchAuditLogs = useCallback(async () => {
    setAuditLoading(true)
    try {
      const response = await fetch(`${API_URL}/audit-logs`)
      if (!response.ok) throw new Error('Audit API unavailable')
      const data = await response.json()
      setAuditLogs(data.audit_logs || [])
      setApiStatus('Connected')
      setError('')
    } catch (err) {
      setApiStatus('Connection issue')
      setError(err.message || 'Could not connect to backend')
    } finally {
      setAuditLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAuditLogs()
  }, [fetchAuditLogs])

  const runWorkflow = async (event) => {
    event.preventDefault()
    if (!orderId.trim()) {
      setError('Enter an order reference first.')
      return
    }

    setLoading(true)
    setResult(null)
    setError('')

    try {
      const response = await fetch(`${API_URL}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId.trim() }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.detail || 'Workflow request failed')
      }

      setResult(data)
      await fetchAuditLogs()
    } catch (err) {
      setError(err.message || 'Unable to reach the backend')
    } finally {
      setLoading(false)
    }
  }

  const getStatus = (agent) => {
    if (!result) return 'Waiting'
    return result.agent_statuses?.[agent.name] || 'Not Run'
  }

  const statusClass = (status) => {
    if (status === 'Completed') return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
    if (status === 'Rejected') return 'text-amber-300 border-amber-500/30 bg-amber-500/10'
    if (status === 'Failed') return 'text-rose-400 border-rose-500/30 bg-rose-500/10'
    if (status === 'Skipped') return 'text-slate-500 border-slate-700 bg-slate-800/50'
    return 'text-cyan-300 border-cyan-500/20 bg-cyan-500/5'
  }

  const completedCount = result
    ? Object.values(result.agent_statuses || {}).filter(s => s === 'Completed').length
    : 0

  const telemetry = result ? [
    { agent: 'ORCHESTRATOR', message: `Workflow initiated for order ${result.order_id}.`, color: 'text-secondary' },
    { agent: 'ORDER_AGENT', message: result.steps?.order ? `Retrieved ${result.steps.order.product} · ₹${result.steps.order.price}.` : 'Order lookup did not return a record.', color: 'text-cyan-300' },
    { agent: 'CUSTOMER_AGENT', message: result.steps?.customer ? `Customer profile retrieved: ${result.steps.customer.name}.` : 'Customer lookup not completed.', color: 'text-cyan-300' },
    { agent: 'POLICY_AGENT', message: result.steps?.eligibility?.reason || 'Policy evaluation not completed.', color: 'text-emerald-400' },
    { agent: 'REFUND_AGENT', message: result.steps?.refund?.message || 'Refund step not executed.', color: 'text-purple-300' },
    { agent: 'NOTIFY_AGENT', message: result.steps?.notification?.success ? 'Notification message prepared; not actually sent.' : 'Notification step not completed.', color: 'text-purple-300' },
  ] : []

  const order = result?.steps?.order
  const customer = result?.steps?.customer
  const eligibility = result?.steps?.eligibility
  const refund = result?.refund || result?.steps?.refund
  const notification = result?.steps?.notification

  return (
    <div className="min-h-screen bg-[#080b12] text-[#dfe2f1] selection:bg-cyan-400 selection:text-black">
      <header className="sticky top-0 z-30 border-b border-[#2a324b] bg-[#0a0e17]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-5 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="relative grid h-10 w-10 place-items-center rounded-xl border border-cyan-400/50 bg-cyan-400/10 text-xl text-cyan-300 shadow-[0_0_20px_rgba(0,229,255,.15)]">
              ⌘
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#00e676]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold tracking-widest text-cyan-200">SYNTHEX</span>
                <span className="rounded border border-purple-400/30 bg-purple-400/10 px-1.5 py-0.5 font-mono text-[9px] text-purple-300">AGENT ENGINE</span>
              </div>
              <p className="font-mono text-[10px] text-slate-500">MULTI-AGENT BUSINESS OPERATIONS</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-5 font-mono text-[11px] text-slate-400">
            <a href="#pipeline" className="text-cyan-300 hover:text-white">◇ Graph</a>
            <a href="#triggers" className="hover:text-cyan-300">▶ Triggers</a>
            <a href="#logs" className="hover:text-purple-300">⌘ Logs</a>
            <a href="#metrics" className="hover:text-emerald-300">▥ Metrics</a>
          </nav>

          <div className="flex items-center gap-2 rounded-lg border border-[#2a324b] bg-[#06080e] px-3 py-2 font-mono text-[10px]">
            <span className={`h-2 w-2 rounded-full ${apiStatus === 'Connected' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            <span className={apiStatus === 'Connected' ? 'text-emerald-300' : 'text-amber-300'}>{apiStatus.toUpperCase()}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-6 px-5 py-7 lg:px-8">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 font-mono text-[10px] tracking-[.25em] text-cyan-400">AUTONOMOUS BUSINESS OPERATIONS / WORKSPACE</p>
            <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">Neural Execution Mesh</h1>
            <p className="mt-2 text-sm text-slate-400">Coordinate specialist agents to evaluate and execute customer refund workflows.</p>
          </div>
          <div className="rounded-lg border border-[#2a324b] bg-[#0f131f] px-3 py-2 font-mono text-[10px] text-slate-400">
            ENVIRONMENT <span className="ml-2 text-amber-300">DEMO / MOCK DATA</span>
          </div>
        </section>

        <section id="metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['AGENTS IN NETWORK', '05', 'Specialist agents configured'],
            ['EXECUTION EVENTS', String(auditLogs.length).padStart(2, '0'), 'Audit events currently available'],
            ['WORKFLOW STATUS', loading ? 'RUN' : result ? (result.success ? 'DONE' : 'STOP') : 'IDLE', 'Latest workflow state'],
            ['AGENTS COMPLETED', result ? `${completedCount}/5` : '—', 'Latest execution'],
          ].map(([label, value, note]) => (
            <div key={label} className="rounded-xl border border-[#2a324b] bg-gradient-to-br from-[#141824] to-[#0d111b] p-5">
              <p className="font-mono text-[9px] tracking-wider text-slate-500">{label}</p>
              <p className="mt-3 font-mono text-2xl font-bold text-cyan-200">{value}</p>
              <p className="mt-1 text-[11px] text-slate-500">{note}</p>
            </div>
          ))}
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-5">
            <section id="triggers" className="relative overflow-hidden rounded-xl border border-[#2a324b] bg-[#0f131f] p-5 shadow-xl">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />
              <div className="relative flex items-center justify-between gap-3">
                <h2 className="font-mono text-xs font-bold tracking-wider text-cyan-200">⌘ COMMAND PROMPT & TRIGGER MATRIX</h2>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 font-mono text-[9px] text-emerald-300">● READY</span>
              </div>

              <form onSubmit={runWorkflow} className="relative mt-5 space-y-4">
                <div className="rounded-lg border border-[#2a324b] bg-[#06080e] p-3">
                  <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="text-cyan-300">◈ REFUND WORKFLOW INPUT</span>
                    <span className="text-slate-600">ORDER REFERENCE</span>
                  </div>
                  <label htmlFor="orderId" className="mb-2 block text-xs text-slate-400">Enter an order ID from the mock dataset</label>
                  <div className="flex items-center gap-2 rounded-md border border-[#303b50] bg-[#0b101a] px-3 focus-within:border-cyan-400">
                    <span className="font-mono text-cyan-400">&gt;</span>
                    <input id="orderId" value={orderId} onChange={e => setOrderId(e.target.value)} placeholder="ORD123" className="min-w-0 flex-1 bg-transparent py-3 font-mono text-sm text-white outline-none placeholder:text-slate-600" />
                  </div>
                  <p className="mt-2 font-mono text-[9px] text-slate-600">DEMO ORDERS: ORD123 · ORD124</p>
                </div>

                <button type="submit" disabled={loading} className="flex w-full items-center justify-between rounded-lg border border-cyan-300/60 bg-gradient-to-r from-cyan-300 to-cyan-500 px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#061017] shadow-[0_0_22px_rgba(0,229,255,.16)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60">
                  <span>{loading ? '◌ EXECUTING AGENTS...' : '▶ EXECUTE REFUND PIPELINE'}</span>
                  <span className="rounded bg-black/10 px-2 py-1 text-[10px]">RUN</span>
                </button>
              </form>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#2a324b] pt-4 font-mono text-[9px]">
                <span className="rounded border border-cyan-400/40 bg-cyan-400/10 px-2 py-1 text-cyan-300">● Refund-v1 ACTIVE</span>
                <span className="rounded border border-[#2a324b] bg-[#141824] px-2 py-1 text-slate-500">Auto-Return · Planned</span>
                <span className="rounded border border-[#2a324b] bg-[#141824] px-2 py-1 text-slate-500">Fraud-Scan · Planned</span>
              </div>
            </section>

            <section id="logs" className="rounded-xl border border-[#2a324b] bg-[#06080e] p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-mono text-[11px] font-bold tracking-wider text-purple-300">⌘ LIVE TELEMETRY & EXECUTION LOG</h2>
                <span className="rounded border border-purple-400/30 bg-purple-400/10 px-2 py-1 font-mono text-[9px] text-purple-300">{result ? 'RESULT RECEIVED' : 'AWAITING RUN'}</span>
              </div>
              <div className="max-h-[340px] space-y-3 overflow-y-auto font-mono text-[10px] leading-relaxed">
                {!result && <p className="text-slate-600">No execution telemetry yet. Submit an order to display actual agent results.</p>}
                {telemetry.map((line, index) => (
                  <div key={line.agent} className="flex gap-2">
                    <span className="shrink-0 text-slate-600">[{String(index + 1).padStart(2, '0')}]</span>
                    <div><span className={`font-bold ${line.color}`}>[{line.agent}]</span><p className="mt-0.5 text-slate-300">{line.message}</p></div>
                  </div>
                ))}
                {error && <p className="rounded border border-rose-500/30 bg-rose-500/10 p-3 text-rose-300">{error}</p>}
              </div>
              <p className="mt-4 border-t border-[#2a324b] pt-3 font-mono text-[9px] text-slate-600">Telemetry is generated from the backend response. It is not a separate live agent stream.</p>
            </section>
          </div>

          <section id="pipeline" className="rounded-xl border border-[#2a324b] bg-[#0a0e17] p-5 xl:col-span-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#2a324b] pb-4">
              <div>
                <h2 className="font-mono text-sm font-bold tracking-wider text-cyan-200">◇ AUTONOMOUS AGENT TOPOLOGY</h2>
                <p className="mt-1 text-[11px] text-slate-500">Five-stage sequential refund execution flow</p>
              </div>
              <span className="rounded border border-[#2a324b] bg-[#141824] px-2 py-1 font-mono text-[9px] text-slate-400">{result ? `${completedCount} COMPLETED` : '5 AGENTS CONFIGURED'}</span>
            </div>

            <div className="mb-3 rounded-lg border border-purple-400/40 bg-purple-500/10 p-4 shadow-[0_0_18px_rgba(124,77,255,.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-purple-300">LAYER 0 · WORKFLOW ORCHESTRATOR</span>
                <span className="font-mono text-[9px] text-slate-500">{result ? 'RESPONSE RECEIVED' : 'STANDBY'}</span>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">Coordinates the specialist agents and controls the refund workflow sequence.</p>
            </div>

            <div className="mx-auto h-5 w-px border-l border-dashed border-cyan-400/60" />
            <div className="mb-3 text-center font-mono text-[9px] tracking-widest text-cyan-400">SEQUENTIAL AGENT HANDOFF</div>

            <div className="space-y-2">
              {AGENTS.map((agent, index) => {
                const status = getStatus(agent)
                const detail = result?.steps?.[agent.key]
                let detailText = agent.description
                if (agent.key === 'order' && detail) detailText = `${detail.product} · ₹${detail.price}`
                if (agent.key === 'customer' && detail) detailText = `${detail.name} · ${detail.customer_id}`
                if (agent.key === 'eligibility' && detail) detailText = detail.reason
                if (agent.key === 'refund' && detail) detailText = detail.message || detail.status
                if (agent.key === 'notification' && detail) detailText = `Prepared for ${detail.recipient}; not sent`

                return (
                  <div key={agent.name}>
                    <div className={`rounded-lg border p-3 transition ${status === 'Completed' ? 'border-emerald-500/40 bg-emerald-500/5' : status === 'Rejected' || status === 'Failed' ? 'border-rose-500/40 bg-rose-500/5' : 'border-[#2a324b] bg-[#0f131f]'}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="grid h-9 w-9 place-items-center rounded-lg border border-cyan-400/20 bg-cyan-400/5 font-mono text-lg text-cyan-300">{agent.icon}</span>
                          <div>
                            <p className="font-mono text-[11px] font-bold text-slate-200">LAYER {index + 1} · {agent.name.toUpperCase()}</p>
                            <p className="mt-1 text-[10px] text-slate-500">{detailText}</p>
                          </div>
                        </div>
                        <span className={`rounded border px-2 py-1 font-mono text-[9px] ${statusClass(status)}`}>{status.toUpperCase()}</span>
                      </div>
                    </div>
                    {index !== AGENTS.length - 1 && <div className="mx-auto h-3 w-px border-l border-dashed border-cyan-400/40" />}
                  </div>
                )
              })}
            </div>

            <div className="mt-4 rounded-lg border border-[#2a324b] bg-[#06080e] p-3 font-mono text-[10px]">
              <span className="text-slate-500">WORKFLOW OUTPUT</span>
              <p className={`mt-2 ${result?.success ? 'text-emerald-300' : result ? 'text-amber-300' : 'text-slate-600'}`}>
                {result ? result.message : 'Awaiting workflow execution...'}
              </p>
            </div>
          </section>
        </div>

        {result && (
          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-[#2a324b] bg-[#0f131f] p-5">
              <h2 className="font-mono text-xs font-bold tracking-wider text-cyan-200">▣ ORDER & POLICY ANALYSIS</h2>
              {order ? (
                <div className="mt-4 space-y-3 text-xs">
                  {[
                    ['Order reference', order.order_id],
                    ['Product', order.product],
                    ['Customer', customer?.name || 'Unavailable'],
                    ['Customer email', customer?.email || 'Unavailable'],
                    ['Order condition', order.condition],
                    ['Delivery status', order.status],
                    ['Order value', `₹${order.price}`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 border-b border-[#2a324b] pb-2">
                      <span className="text-slate-500">{label}</span><span className="text-right text-slate-200">{value}</span>
                    </div>
                  ))}
                  <div className="rounded-lg border border-[#2a324b] bg-[#080b12] p-3">
                    <p className="font-mono text-[10px] text-slate-500">POLICY DECISION</p>
                    <p className={`mt-2 font-semibold ${eligibility?.eligible ? 'text-emerald-300' : 'text-amber-300'}`}>{eligibility?.eligible ? 'ELIGIBLE' : eligibility ? 'NOT ELIGIBLE' : 'NOT EVALUATED'}</p>
                    <p className="mt-1 text-slate-400">{eligibility?.reason || 'No policy result returned.'}</p>
                  </div>
                </div>
              ) : <p className="mt-4 text-xs text-slate-500">No order details returned.</p>}
            </div>

            <div className="rounded-xl border border-[#2a324b] bg-[#0f131f] p-5">
              <h2 className="font-mono text-xs font-bold tracking-wider text-purple-300">◇ EXECUTION RESULT</h2>
              <div className={`mt-4 rounded-lg border p-4 ${result.success ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-amber-500/30 bg-amber-500/5'}`}>
                <p className={`font-semibold ${result.success ? 'text-emerald-300' : 'text-amber-300'}`}>{result.success ? 'WORKFLOW COMPLETED' : 'WORKFLOW NOT COMPLETED'}</p>
                <p className="mt-2 text-xs text-slate-300">{result.message}</p>
              </div>
              {refund && (
                <div className="mt-4 space-y-3 text-xs">
                  {[['Refund reference', refund.refund_id], ['Amount', `₹${refund.amount}`], ['Status', refund.status]].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 border-b border-[#2a324b] pb-2">
                      <span className="text-slate-500">{label}</span><span className="text-slate-200">{value}</span>
                    </div>
                  ))}
                </div>
              )}
              {notification && (
                <div className="mt-4 rounded-lg border border-purple-400/20 bg-purple-400/5 p-3">
                  <p className="font-mono text-[10px] text-purple-300">MOCK NOTIFICATION</p>
                  <p className="mt-2 text-xs text-slate-300">{notification.message}</p>
                  <p className="mt-2 text-[10px] text-amber-300">Prepared only. No real email was sent.</p>
                </div>
              )}
            </div>
          </section>
        )}

        <section className="rounded-xl border border-[#2a324b] bg-[#0f131f] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-mono text-xs font-bold tracking-wider text-cyan-200">⌘ AUDIT EVENT LEDGER</h2>
              <p className="mt-1 text-[11px] text-slate-500">Workflow actions returned by the backend audit endpoint</p>
            </div>
            <button onClick={fetchAuditLogs} disabled={auditLoading} className="rounded-lg border border-[#2a324b] bg-[#141824] px-3 py-2 font-mono text-[10px] text-cyan-300 hover:border-cyan-400 disabled:opacity-50">{auditLoading ? 'REFRESHING...' : '↻ REFRESH LOGS'}</button>
          </div>

          {auditLogs.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#2a324b] p-6 text-center text-xs text-slate-500">{error || 'No audit events available yet. Execute a workflow to create events.'}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs">
                <thead className="border-b border-[#2a324b] font-mono text-[9px] tracking-wider text-slate-500">
                  <tr><th className="px-3 py-3">TIMESTAMP</th><th className="px-3 py-3">ORDER</th><th className="px-3 py-3">ACTION</th><th className="px-3 py-3">DETAILS</th><th className="px-3 py-3">STATUS</th></tr>
                </thead>
                <tbody>
                  {auditLogs.slice().reverse().map((log, index) => (
                    <tr key={`${log.timestamp}-${index}`} className="border-b border-[#20283a] text-slate-300">
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-[10px] text-slate-500">{log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}</td>
                      <td className="px-3 py-3 font-mono">{log.order_id}</td>
                      <td className="px-3 py-3">{log.action}</td>
                      <td className="max-w-[300px] px-3 py-3 text-slate-400">{log.details}</td>
                      <td className="px-3 py-3"><span className={`rounded border px-2 py-1 font-mono text-[9px] ${statusClass(log.status === 'Success' ? 'Completed' : log.status === 'Rejected' ? 'Rejected' : 'Failed')}`}>{log.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="flex flex-wrap justify-between gap-2 border-t border-[#20283a] py-5 font-mono text-[9px] text-slate-600">
          <span>SYNTHEX · MULTI-AGENT REFUND WORKFLOW DEMO</span>
          <span>FASTAPI BACKEND · MOCK DATA · IN-MEMORY AUDIT LOGS</span>
        </footer>
      </main>
    </div>
  )
}

export default App
