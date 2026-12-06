
import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8002'

const modules = [
  { id: 'overview', label: 'Overview', icon: '◈', group: 'WORKSPACE' },
  { id: 'risk', label: 'Risk Analytics', icon: '◉' },
  { id: 'customer360', label: 'Customer 360', icon: '◎' },
  { id: 'anomaly', label: 'Anomaly Detection', icon: '⌁' },
  { id: 'rootcause', label: 'Root Cause Analysis', icon: '⌘' },
  { id: 'recommendations', label: 'Recommendations', icon: '✧' },
  { id: 'incidents', label: 'Incident Intelligence', icon: '◷' },
  { id: 'retention', label: 'Retention Intelligence', icon: '♡' },
  { id: 'segmentation', label: 'Customer Segmentation', icon: '◫' },
  { id: 'customers', label: 'Customer Records', icon: '♙' },
  { id: 'value', label: 'Customer Value', icon: '◇' },
  { id: 'behaviour', label: 'Customer Behaviour', icon: '⌬' },
  { id: 'transactions', label: 'Transactions', icon: '⇄' },
  { id: 'payments', label: 'Payment Failures', icon: '↘' },
  { id: 'fraud', label: 'Fraud Signals', icon: '△' },
  { id: 'journey', label: 'Customer Journey', icon: '◎' },
  { id: 'sla', label: 'SLA Monitoring', icon: '◷' },
  { id: 'support', label: 'Support Performance', icon: '♧' },
  { id: 'alerts', label: 'Alert Centre', icon: '⚑' },
  { id: 'insights', label: 'Business Insights', icon: '▥' },
  { id: 'model', label: 'Model Monitoring', icon: '⌘' }
]

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  })

  const text = await response.text()
  let data = {}

  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { message: text }
  }

  if (!response.ok) {
    throw new Error(data.detail || data.message || `Request failed: ${response.status}`)
  }

  return data
}

function getCustomerArray(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.customers)) return data.customers
  if (Array.isArray(data?.data)) return data.data
  if (Array.isArray(data?.records)) return data.records
  return []
}

function formatPercent(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return '—'
  return `${(number <= 1 ? number * 100 : number).toFixed(1)}%`
}

function getRisk(customer, predictions) {
  const prediction = predictions[customer.customer_id] || {}
  return String(
    prediction.risk_level ||
    prediction.risk ||
    customer.risk_level ||
    'UNKNOWN'
  ).toUpperCase()
}

function getProbability(customer, predictions) {
  const prediction = predictions[customer.customer_id] || {}
  return prediction.complaint_probability ??
    prediction.probability ??
    customer.complaint_probability ??
    null
}

function RiskBadge({ risk }) {
  const value = String(risk || 'UNKNOWN').toLowerCase()

  return (
    <span className={`risk-badge ${value}`}>
      <span className="risk-dot" />
      {value.toUpperCase()}
    </span>
  )
}

function StatCard({ label, value, detail, icon, color }) {
  return (
    <article className={`stat-card ${color}`}>
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-detail">{detail}</div>
      <div className="stat-decoration" />
    </article>
  )
}

function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action && <span className="panel-action">{action}</span>}
      </div>
      {children}
    </section>
  )
}

function EmptyState({ message = 'No data available yet.' }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">◇</span>
      <strong>Nothing to display</strong>
      <p>{message}</p>
    </div>
  )
}

function App() {
  const [activeModule, setActiveModule] = useState('overview')
  const [customers, setCustomers] = useState([])
  const [predictions, setPredictions] = useState({})
  const [rootCauses, setRootCauses] = useState([])
  const [anomalyResults, setAnomalyResults] = useState({})
  const [recommendationResult, setRecommendationResult] = useState(null)
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const customerData = await request('/customers/')
      const customerList = getCustomerArray(customerData)
      setCustomers(customerList)

      if (customerList.length > 0) {
        setSelectedCustomer(current =>
          current || customerList[0].customer_id
        )

        const predictionEntries = await Promise.all(
          customerList.map(async customer => {
            try {
              const result = await request(
                `/predictions/customer-risk/${encodeURIComponent(customer.customer_id)}`
              )
              return [customer.customer_id, result]
            } catch {
              return [customer.customer_id, {}]
            }
          })
        )

        setPredictions(Object.fromEntries(predictionEntries))
      }

      try {
        const causes = await request('/root-causes/analyze')
        setRootCauses(
          causes.root_cause_patterns ||
          causes.patterns ||
          causes.causes ||
          []
        )
      } catch {
        setRootCauses([])
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const selected = customers.find(
    customer => customer.customer_id === selectedCustomer
  )

  const riskCounts = useMemo(() => {
    return customers.reduce((counts, customer) => {
      const risk = getRisk(customer, predictions)
      if (risk.includes('HIGH')) counts.high += 1
      else if (risk.includes('MEDIUM')) counts.medium += 1
      else if (risk.includes('LOW')) counts.low += 1
      else counts.unknown += 1
      return counts
    }, { high: 0, medium: 0, low: 0, unknown: 0 })
  }, [customers, predictions])

  const totalFailures = customers.reduce(
    (sum, customer) => sum + Number(customer.failed_transactions || 0), 0
  )

  const totalSupport = customers.reduce(
    (sum, customer) => sum + Number(customer.support_contacts || 0), 0
  )

  const highRiskCustomers = customers.filter(
    customer => getRisk(customer, predictions).includes('HIGH')
  )

  const selectedPrediction = predictions[selectedCustomer] || {}
  const selectedProbability = selected
    ? getProbability(selected, predictions)
    : null

  const runAnomalyDetection = async customerId => {
    if (!customerId) return

    setActionLoading(true)
    setNotice('')
    setError('')

    try {
      const result = await request('/anomalies/detect', {
        method: 'POST',
        body: JSON.stringify({ customer_id: customerId })
      })

      setAnomalyResults(current => ({
        ...current,
        [customerId]: result
      }))

      setSelectedCustomer(customerId)
      setNotice(`Anomaly analysis completed for ${customerId}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const generateRecommendations = async customerId => {
    if (!customerId) return

    setActionLoading(true)
    setNotice('')
    setError('')

    try {
      const result = await request('/recommendations/generate', {
        method: 'POST',
        body: JSON.stringify({ customer_id: customerId })
      })

      setRecommendationResult(result)
      setSelectedCustomer(customerId)
      setNotice(`Recommendations generated for ${customerId}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const currentModule = modules.find(item => item.id === activeModule)

  const changeModule = id => {
    setActiveModule(id)
    setNotice('')
    setError('')
  }

  const renderOverview = () => (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            <span className="hero-label-dot" /> CUSTOMER INTELLIGENCE PLATFORM
          </span>
          <h2>Understand customer risk. <span>Act before it escalates.</span></h2>
          <p>
            A unified intelligence workspace to identify customer risk,
            investigate behaviour patterns and support proactive decisions.
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => changeModule('risk')}>
              Explore risk analytics <span>↗</span>
            </button>
            <button className="secondary-button" onClick={() => changeModule('customers')}>
              View customer records
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit-core">R</div>
          <span className="orbit-node node-one">AI</span>
          <span className="orbit-node node-two">360</span>
          <span className="orbit-node node-three">↗</span>
        </div>
        <div className="hero-bottom">
          <span>RESOLVEIQ / INTELLIGENCE ENGINE</span>
          <span>PROACTIVE CUSTOMER OPERATIONS</span>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h2>Intelligence overview</h2>
          <p>A snapshot of your current customer data.</p>
        </div>
        <button className="outline-button" onClick={loadDashboard}>
          ↻ Refresh data
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total customers"
          value={customers.length.toLocaleString()}
          detail="Customer records available"
          icon="♙"
          color="stat-purple"
        />
        <StatCard
          label="High-risk customers"
          value={riskCounts.high.toLocaleString()}
          detail="Require closer attention"
          icon="△"
          color="stat-red"
        />
        <StatCard
          label="Failed transactions"
          value={totalFailures.toLocaleString()}
          detail="Across available customer records"
          icon="↘"
          color="stat-orange"
        />
        <StatCard
          label="Support contacts"
          value={totalSupport.toLocaleString()}
          detail="Recorded support interactions"
          icon="♧"
          color="stat-cyan"
        />
      </div>

      <div className="content-grid two-columns">
        <Panel
          title="Customer risk distribution"
          subtitle="Classification from available prediction results"
          action="RISK PROFILE"
        >
          <div className="risk-summary">
            <div className="risk-summary-number">
              {customers.length}
              <span>Customers assessed</span>
            </div>
            <div className="risk-legend">
              <div><i className="legend-dot high-dot" /> High <b>{riskCounts.high}</b></div>
              <div><i className="legend-dot medium-dot" /> Medium <b>{riskCounts.medium}</b></div>
              <div><i className="legend-dot low-dot" /> Low <b>{riskCounts.low}</b></div>
              {riskCounts.unknown > 0 &&
                <div><i className="legend-dot unknown-dot" /> Unknown <b>{riskCounts.unknown}</b></div>}
            </div>
          </div>
          <div className="stacked-bar">
            {customers.length > 0 && <>
              <span className="stack-high" style={{ width: `${riskCounts.high / customers.length * 100}%` }} />
              <span className="stack-medium" style={{ width: `${riskCounts.medium / customers.length * 100}%` }} />
              <span className="stack-low" style={{ width: `${riskCounts.low / customers.length * 100}%` }} />
              <span className="stack-unknown" style={{ width: `${riskCounts.unknown / customers.length * 100}%` }} />
            </>}
          </div>
          <p className="chart-footnote">Distribution is based on the prediction results returned by the backend.</p>
        </Panel>

        <Panel
          title="Priority watchlist"
          subtitle="Customers currently classified as high risk"
          action="ATTENTION"
        >
          {highRiskCustomers.length === 0 ? (
            <EmptyState message="No high-risk customers were identified in the current data." />
          ) : (
            <div className="watchlist">
              {highRiskCustomers.slice(0, 5).map(customer => (
                <button
                  className="watchlist-row"
                  key={customer.customer_id}
                  onClick={() => {
                    setSelectedCustomer(customer.customer_id)
                    changeModule('customer360')
                  }}
                >
                  <span className="watchlist-avatar">{customer.customer_id.slice(-2)}</span>
                  <span className="watchlist-info">
                    <strong>{customer.customer_id}</strong>
                    <small>{customer.failed_transactions || 0} failed transactions</small>
                  </span>
                  <RiskBadge risk={getRisk(customer, predictions)} />
                  <span className="row-arrow">↗</span>
                </button>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <CustomerTable
        customers={customers.slice(0, 6)}
        predictions={predictions}
        onSelect={customer => {
          setSelectedCustomer(customer.customer_id)
          changeModule('customer360')
        }}
      />
    </>
  )

  const renderRisk = () => (
    <>
      <PageIntro
        eyebrow="PREDICTIVE INTELLIGENCE"
        title="Risk analytics"
        description="Identify customers who may require proactive attention using the available prediction results."
      />
      <div className="stats-grid">
        <StatCard label="High risk" value={riskCounts.high} detail="High-risk classification" icon="△" color="stat-red" />
        <StatCard label="Medium risk" value={riskCounts.medium} detail="Medium-risk classification" icon="◈" color="stat-orange" />
        <StatCard label="Low risk" value={riskCounts.low} detail="Low-risk classification" icon="✓" color="stat-green" />
        <StatCard label="Total customers" value={customers.length} detail="Available customer records" icon="♙" color="stat-purple" />
      </div>
      <div className="content-grid two-columns">
        <Panel title="Risk distribution" subtitle="Customer classification breakdown">
          <RiskDistribution counts={riskCounts} total={customers.length} />
        </Panel>
        <Panel title="Customer risk profile" subtitle="Select a customer to inspect the prediction">
          <CustomerSelector customers={customers} value={selectedCustomer} onChange={setSelectedCustomer} />
          {selected && (
            <div className="prediction-card">
              <span className="mini-label">CUSTOMER ID</span>
              <h2>{selected.customer_id}</h2>
              <div className="prediction-score">
                {selectedProbability == null ? '—' : formatPercent(selectedProbability)}
              </div>
              <span className="muted-text">Complaint probability</span>
              <div className="prediction-risk">
                <RiskBadge risk={getRisk(selected, predictions)} />
              </div>
              <div className="recommendation-note">
                <span>MODEL SUGGESTED ACTION</span>
                <p>{selectedPrediction.recommended_action || 'No recommended action returned by the prediction endpoint.'}</p>
              </div>
            </div>
          )}
        </Panel>
      </div>
      <CustomerTable customers={customers} predictions={predictions} onSelect={customer => {
        setSelectedCustomer(customer.customer_id)
        changeModule('customer360')
      }} />
    </>
  )

  const renderCustomer360 = () => (
    <>
      <PageIntro
        eyebrow="UNIFIED CUSTOMER VIEW"
        title="Customer 360"
        description="Explore the available customer signals, risk prediction and activity indicators in one place."
      />
      <Panel title="Select customer" subtitle="Choose a customer record to inspect">
        <CustomerSelector customers={customers} value={selectedCustomer} onChange={setSelectedCustomer} />
      </Panel>
      {!selected ? <EmptyState message="Select a customer record to view its profile." /> : (
        <>
          <div className="profile-banner">
            <div className="profile-avatar">{selected.customer_id.slice(-2)}</div>
            <div className="profile-heading">
              <span className="mini-label">CUSTOMER PROFILE</span>
              <h2>{selected.customer_id}</h2>
              <p>Unified customer intelligence profile</p>
            </div>
            <div className="profile-risk">
              <span className="mini-label">CURRENT RISK</span>
              <RiskBadge risk={getRisk(selected, predictions)} />
            </div>
          </div>
          <div className="stats-grid">
            <StatCard label="Failed transactions" value={selected.failed_transactions ?? 0} detail="Recorded failures" icon="↘" color="stat-red" />
            <StatCard label="Successful transactions" value={selected.successful_transactions ?? 0} detail="Recorded successes" icon="✓" color="stat-green" />
            <StatCard label="Login failures" value={selected.login_failures ?? 0} detail="Recorded login failures" icon="⌁" color="stat-orange" />
            <StatCard label="Support contacts" value={selected.support_contacts ?? 0} detail="Recorded support contacts" icon="♧" color="stat-cyan" />
          </div>
          <div className="content-grid two-columns">
            <Panel title="Prediction intelligence" subtitle="Model output for this customer">
              <div className="profile-metric">
                <span>Complaint probability</span>
                <strong>{selectedProbability == null ? '—' : formatPercent(selectedProbability)}</strong>
              </div>
              <div className="profile-metric">
                <span>Risk classification</span>
                <RiskBadge risk={getRisk(selected, predictions)} />
              </div>
              <div className="recommendation-note">
                <span>RECOMMENDED ACTION</span>
                <p>{selectedPrediction.recommended_action || 'No model recommendation available.'}</p>
              </div>
            </Panel>
            <Panel title="Behaviour signals" subtitle="Available customer indicators">
              <SignalRow label="Negative feedback" value={selected.negative_feedback ?? 0} />
              <SignalRow label="Failed transactions" value={selected.failed_transactions ?? 0} />
              <SignalRow label="Login failures" value={selected.login_failures ?? 0} />
              <SignalRow label="Support contacts" value={selected.support_contacts ?? 0} />
            </Panel>
          </div>
          <div className="action-row">
            <button className="primary-button" disabled={actionLoading} onClick={() => runAnomalyDetection(selected.customer_id)}>
              {actionLoading ? 'Analysing...' : '⌁ Run anomaly detection'}
            </button>
            <button className="secondary-light-button" disabled={actionLoading} onClick={() => generateRecommendations(selected.customer_id)}>
              ✧ Generate recommendations
            </button>
          </div>
        </>
      )}
    </>
  )

  const renderAnomaly = () => {
    const result = anomalyResults[selectedCustomer]
    return (
      <>
        <PageIntro eyebrow="MACHINE LEARNING" title="Anomaly detection" description="Run the backend anomaly detection endpoint for a selected customer." />
        <Panel title="Analyse customer activity" subtitle="Choose a customer and run the anomaly detection request">
          <div className="inline-controls">
            <CustomerSelector customers={customers} value={selectedCustomer} onChange={setSelectedCustomer} />
            <button className="primary-button" disabled={!selectedCustomer || actionLoading} onClick={() => runAnomalyDetection(selectedCustomer)}>
              {actionLoading ? 'Analysing...' : '⌁ Analyse activity'}
            </button>
          </div>
        </Panel>
        {result && (
          <div className="content-grid two-columns">
            <Panel title="Analysis result" subtitle={`Customer ${selectedCustomer}`}>
              <div className="result-status">
                <span className="mini-label">ANOMALY STATUS</span>
                <h2 className={result.is_anomaly ? 'text-red' : 'text-green'}>
                  {result.is_anomaly ? 'Anomaly detected' : 'No anomaly detected'}
                </h2>
                <p>{result.message || 'The backend returned an analysis result.'}</p>
              </div>
            </Panel>
            <Panel title="Anomaly score" subtitle="Score returned by the backend">
              <div className="big-score">{result.anomaly_score ?? '—'}</div>
              <p className="muted-text">This value is displayed as returned by the API.</p>
            </Panel>
          </div>
        )}
        <CustomerTable customers={customers} predictions={predictions} onSelect={customer => setSelectedCustomer(customer.customer_id)} />
      </>
    )
  }

  const renderRootCause = () => (
    <>
      <PageIntro eyebrow="PATTERN INTELLIGENCE" title="Root cause analysis" description="Discover recurring patterns in the complaint data returned by the backend." />
      <div className="stats-grid">
        <StatCard label="Complaint records" value={rootCauses.reduce((sum, item) => sum + Number(item.affected_records || 0), 0).toLocaleString()} detail="Sum of returned affected records" icon="▤" color="stat-purple" />
        <StatCard label="Identified patterns" value={rootCauses.length} detail="Patterns returned by analysis" icon="⌘" color="stat-cyan" />
        <StatCard label="Customer records" value={customers.length} detail="Available customer data" icon="♙" color="stat-green" />
        <StatCard label="Failed transactions" value={totalFailures} detail="Across available customer records" icon="↘" color="stat-orange" />
      </div>
      <Panel title="Root cause patterns" subtitle="Patterns and affected record counts returned by the API">
        {rootCauses.length === 0 ? <EmptyState message="No root cause patterns were returned by the backend." /> : (
          <div className="cause-list">
            {rootCauses.map((item, index) => {
              const max = Math.max(...rootCauses.map(row => Number(row.affected_records || 0)), 1)
              return (
                <div className="cause-item" key={`${item.cause}-${index}`}>
                  <div className="cause-top">
                    <span className="cause-number">{String(index + 1).padStart(2, '0')}</span>
                    <strong>{item.cause}</strong>
                    <b>{Number(item.affected_records || 0).toLocaleString()}</b>
                  </div>
                  <div className="cause-track">
                    <span style={{ width: `${Number(item.affected_records || 0) / max * 100}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Panel>
    </>
  )

  const renderRecommendations = () => (
    <>
      <PageIntro eyebrow="DECISION INTELLIGENCE" title="Customer recommendations" description="Generate preventive actions for a selected customer based on the recommendation service." />
      <Panel title="Generate AI recommendations" subtitle="Select a customer and request recommended actions">
        <div className="inline-controls">
          <CustomerSelector customers={customers} value={selectedCustomer} onChange={setSelectedCustomer} />
          <button className="primary-button" disabled={!selectedCustomer || actionLoading} onClick={() => generateRecommendations(selectedCustomer)}>
            {actionLoading ? 'Generating...' : '✧ Generate actions'}
          </button>
        </div>
      </Panel>
      {recommendationResult && (
        <Panel title="Recommendation results" subtitle={`Customer ${recommendationResult.customer_id || selectedCustomer}`}>
          <div className="recommendation-summary">
            <div>
              <span className="mini-label">TOTAL RECOMMENDATIONS</span>
              <strong>{recommendationResult.total_recommendations ?? recommendationResult.recommendations?.length ?? 0}</strong>
            </div>
            <span className="result-pill">ANALYSIS COMPLETE</span>
          </div>
          {(recommendationResult.recommendations || []).length === 0 ? (
            <EmptyState message="The API did not return any recommendation items." />
          ) : (
            <div className="recommendation-list">
              {recommendationResult.recommendations.map((item, index) => (
                <article className="recommendation-item" key={index}>
                  <div className="recommendation-number">{String(index + 1).padStart(2, '0')}</div>
                  <div>
                    <span className="mini-label">{item.priority || 'RECOMMENDED ACTION'}</span>
                    <h4>{item.issue}</h4>
                    <p>{item.action}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Panel>
      )}
    </>
  )

  const renderCustomerRecords = () => (
    <>
      <PageIntro eyebrow="CUSTOMER DATA" title="Customer records" description="Browse the customer records currently available through your backend." />
      <CustomerTable customers={customers} predictions={predictions} onSelect={customer => {
        setSelectedCustomer(customer.customer_id)
        changeModule('customer360')
      }} />
    </>
  )

  const renderSegments = () => {
    const segments = [
      { name: 'High risk', count: riskCounts.high, color: 'segment-red', description: 'Customers classified as high risk.' },
      { name: 'Medium risk', count: riskCounts.medium, color: 'segment-orange', description: 'Customers classified as medium risk.' },
      { name: 'Low risk', count: riskCounts.low, color: 'segment-green', description: 'Customers classified as low risk.' },
      { name: 'Unclassified', count: riskCounts.unknown, color: 'segment-purple', description: 'Customers without a recognised risk label.' }
    ]

    return (
      <>
        <PageIntro eyebrow="CUSTOMER GROUPING" title="Customer segmentation" description="Explore customer groups based on the risk classifications currently available." />
        <div className="segment-grid">
          {segments.map(segment => (
            <article className={`segment-card ${segment.color}`} key={segment.name}>
              <span className="segment-mark">{segment.name === 'High risk' ? '△' : segment.name === 'Medium risk' ? '◈' : segment.name === 'Low risk' ? '✓' : '◎'}</span>
              <span className="mini-label">CUSTOMER SEGMENT</span>
              <h2>{segment.count}</h2>
              <h3>{segment.name}</h3>
              <p>{segment.description}</p>
            </article>
          ))}
        </div>
        <CustomerTable customers={customers} predictions={predictions} onSelect={customer => {
          setSelectedCustomer(customer.customer_id)
          changeModule('customer360')
        }} />
      </>
    )
  }

  const renderGenericModule = (id) => {
    const configs = {
      incidents: {
        eyebrow: 'OPERATIONAL INTELLIGENCE',
        title: 'Incident intelligence',
        description: 'Review customer signals that may require investigation.',
        note: 'Use the customer records and anomaly detection modules to investigate available signals.'
      },
      retention: {
        eyebrow: 'CUSTOMER EXPERIENCE',
        title: 'Retention intelligence',
        description: 'Explore customer risk signals that may inform retention decisions.',
        note: 'High-risk customer classifications can help prioritise proactive customer engagement.'
      },
      value: {
        eyebrow: 'CUSTOMER VALUE',
        title: 'Customer value',
        description: 'Review the customer activity indicators available in the current dataset.',
        note: 'The current API response does not provide a dedicated customer lifetime value field.'
      },
      behaviour: {
        eyebrow: 'BEHAVIOURAL INTELLIGENCE',
        title: 'Customer behaviour',
        description: 'Inspect recorded activity indicators for the available customers.',
        note: 'The current view uses failed transactions, successful transactions, login failures and support contacts.'
      },
      transactions: {
        eyebrow: 'TRANSACTION INTELLIGENCE',
        title: 'Transactions',
        description: 'Review transaction-related indicators from customer records.',
        note: 'The current customer API provides aggregate transaction counts, not individual transaction history.'
      },
      payments: {
        eyebrow: 'PAYMENT INTELLIGENCE',
        title: 'Payment failures',
        description: 'Identify customers with recorded failed transactions.',
        note: 'The table ranks customer records by their reported failed transaction counts.'
      },
      fraud: {
        eyebrow: 'FRAUD INTELLIGENCE',
        title: 'Fraud signals',
        description: 'Review unusual activity indicators that may merit further investigation.',
        note: 'An anomaly is an investigation signal, not confirmation of fraud.'
      },
      journey: {
        eyebrow: 'EXPERIENCE INTELLIGENCE',
        title: 'Customer journey',
        description: 'Explore available customer interaction indicators.',
        note: 'Detailed event-level journey timelines are not included in the current customer API response.'
      },
      sla: {
        eyebrow: 'SERVICE OPERATIONS',
        title: 'SLA monitoring',
        description: 'Review the customer support indicators available in the dataset.',
        note: 'The current API response does not include SLA targets, ticket timestamps or resolution durations.'
      },
      support: {
        eyebrow: 'SUPPORT INTELLIGENCE',
        title: 'Support performance',
        description: 'Explore customer support contact patterns.',
        note: 'The current customer records include support contact counts, not agent-level performance metrics.'
      },
      alerts: {
        eyebrow: 'MONITORING CENTRE',
        title: 'Alert centre',
        description: 'Prioritise customers and signals that may need attention.',
        note: 'High-risk classifications and anomaly results can be reviewed from this workspace.'
      },
      insights: {
        eyebrow: 'BUSINESS INTELLIGENCE',
        title: 'Business insights',
        description: 'A consolidated view of customer risk and activity indicators.',
        note: 'Insights shown here are calculated from the current customer records and prediction results.'
      },
      model: {
        eyebrow: 'MODEL OPERATIONS',
        title: 'Model monitoring',
        description: 'Inspect the prediction outputs currently returned by the backend.',
        note: 'This page displays live API outputs. It does not claim production model accuracy or live drift monitoring.'
      }
    }

    const config = configs[id]
    if (!config) return null

    const sorted = [...customers].sort((a, b) => {
      if (id === 'payments') return Number(b.failed_transactions || 0) - Number(a.failed_transactions || 0)
      if (id === 'support') return Number(b.support_contacts || 0) - Number(a.support_contacts || 0)
      if (id === 'fraud') return Number(b.login_failures || 0) - Number(a.login_failures || 0)
      return Number(b.failed_transactions || 0) - Number(a.failed_transactions || 0)
    })

    return (
      <>
        <PageIntro eyebrow={config.eyebrow} title={config.title} description={config.description} />
        <div className="stats-grid">
          <StatCard label="Customers" value={customers.length} detail="Available records" icon="♙" color="stat-purple" />
          <StatCard label="High risk" value={riskCounts.high} detail="Prediction classification" icon="△" color="stat-red" />
          <StatCard label="Failed transactions" value={totalFailures} detail="Aggregate customer count" icon="↘" color="stat-orange" />
          <StatCard label="Support contacts" value={totalSupport} detail="Aggregate contact count" icon="♧" color="stat-cyan" />
        </div>
        <Panel title="Operational insight" subtitle="Context and limitations">
          <div className="insight-note">
            <span className="insight-icon">✧</span>
            <p>{config.note}</p>
          </div>
        </Panel>
        <CustomerTable customers={sorted} predictions={predictions} onSelect={customer => {
          setSelectedCustomer(customer.customer_id)
          changeModule('customer360')
        }} />
      </>
    )
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'overview': return renderOverview()
      case 'risk': return renderRisk()
      case 'customer360': return renderCustomer360()
      case 'anomaly': return renderAnomaly()
      case 'rootcause': return renderRootCause()
      case 'recommendations': return renderRecommendations()
      case 'customers': return renderCustomerRecords()
      case 'segmentation': return renderSegments()
      default: return renderGenericModule(activeModule)
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">R</div>
          <div className="brand-copy">
            <strong>ResolveIQ</strong>
            <span>INTELLIGENCE PLATFORM</span>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {modules.map((item, index) => (
            <button
              key={item.id}
              className={`nav-link ${activeModule === item.id ? 'active' : ''} ${index === 0 ? 'nav-first' : ''}`}
              onClick={() => changeModule(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {activeModule === item.id && <span className="nav-active-mark" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="online-dot" />
            <span>API WORKSPACE</span>
            <b>LIVE</b>
          </div>
          <div className="sidebar-version">RESOLVEIQ · CUSTOMER INTELLIGENCE</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>WORKSPACE</span>
            <span className="breadcrumb-slash">/</span>
            <strong>{currentModule?.label || 'Overview'}</strong>
          </div>
          <div className="topbar-right">
            <div className="live-indicator"><span /> SYSTEM WORKSPACE</div>
            <button className="refresh-button" onClick={loadDashboard} title="Refresh dashboard">↻</button>
            <div className="user-avatar">R</div>
          </div>
        </header>

        {error && (
          <div className="message error-message">
            <span>!</span>
            <div><strong>Request issue</strong><p>{error}</p></div>
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        {notice && (
          <div className="message success-message">
            <span>✓</span>
            <div><strong>Completed</strong><p>{notice}</p></div>
            <button onClick={() => setNotice('')}>×</button>
          </div>
        )}

        {loading ? (
          <div className="loading-screen">
            <div className="loading-orbit"><span /></div>
            <h2>Loading ResolveIQ</h2>
            <p>Connecting to customer intelligence services...</p>
          </div>
        ) : (
          <div className="page-content">
            {renderModule()}
            <footer className="app-footer">
              <span>© 2026 RESOLVEIQ INTELLIGENCE PLATFORM</span>
              <span>BUILT FOR PROACTIVE CUSTOMER OPERATIONS</span>
            </footer>
          </div>
        )}
      </main>
    </div>
  )
}

function PageIntro({ eyebrow, title, description }) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  )
}

function CustomerSelector({ customers, value, onChange }) {
  return (
    <select
      className="customer-select"
      value={value}
      onChange={event => onChange(event.target.value)}
    >
      <option value="">Select customer</option>
      {customers.map(customer => (
        <option key={customer.customer_id} value={customer.customer_id}>
          {customer.customer_id}
        </option>
      ))}
    </select>
  )
}

function SignalRow({ label, value }) {
  return (
    <div className="signal-row">
      <span>{label}</span>
      <strong>{Number(value || 0).toLocaleString()}</strong>
    </div>
  )
}

function RiskDistribution({ counts, total }) {
  const items = [
    { label: 'High risk', count: counts.high, color: 'high', className: 'high-dot' },
    { label: 'Medium risk', count: counts.medium, color: 'medium', className: 'medium-dot' },
    { label: 'Low risk', count: counts.low, color: 'low', className: 'low-dot' },
    { label: 'Unknown', count: counts.unknown, color: 'unknown', className: 'unknown-dot' }
  ]

  return (
    <div className="distribution-list">
      {items.map(item => (
        <div className="distribution-item" key={item.label}>
          <div className="distribution-top">
            <span><i className={`legend-dot ${item.className}`} />{item.label}</span>
            <strong>{item.count} <small>{total ? `${(item.count / total * 100).toFixed(1)}%` : '0%'}</small></strong>
          </div>
          <div className="distribution-track">
            <span className={`distribution-fill ${item.color}`} style={{ width: `${total ? item.count / total * 100 : 0}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function CustomerTable({ customers, predictions, onSelect }) {
  return (
    <Panel title="Customer intelligence records" subtitle="Select a customer to open the unified customer profile" className="table-panel">
      {customers.length === 0 ? (
        <EmptyState message="No customer records were returned by the API." />
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>CUSTOMER ID</th>
                <th>FAILED TRANSACTIONS</th>
                <th>LOGIN FAILURES</th>
                <th>SUPPORT CONTACTS</th>
                <th>COMPLAINT PROBABILITY</th>
                <th>RISK LEVEL</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(customer => {
                const prediction = predictions[customer.customer_id] || {}
                const probability = getProbability(customer, predictions)

                return (
                  <tr key={customer.customer_id}>
                    <td><strong className="table-customer">{customer.customer_id}</strong></td>
                    <td>{customer.failed_transactions ?? 0}</td>
                    <td>{customer.login_failures ?? 0}</td>
                    <td>{customer.support_contacts ?? 0}</td>
                    <td>{probability == null ? '—' : formatPercent(probability)}</td>
                    <td><RiskBadge risk={getRisk(customer, predictions)} /></td>
                    <td>
                      <button className="table-action" onClick={() => onSelect(customer)}>
                        View profile ↗
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}

export default App
