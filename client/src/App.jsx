import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes, useNavigate, useParams, useLocation } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import {
  Activity, BarChart3, Cloud, CloudCog, Columns3, Gauge, GitCompareArrows,
  Home, Info, Moon, Play, RotateCcw, Save, Search, Share2, Sun, TrendingUp,
  Zap, Database, ShieldCheck, Menu, X, FileText
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const api = axios.create({ baseURL: API_URL })

const templates = {
  'College ERP': [10,10,10,10,10,20,40,80,150,200,250,300,280,250,220,200,180,150,120,100,80,50,30,20],
  'Food delivery application': [20,15,15,10,10,20,60,100,120,140,160,180,260,300,280,220,180,250,350,420,380,240,100,50],
  'E-commerce platform': [20,20,20,15,15,30,70,120,180,220,250,300,280,260,250,300,420,520,600,480,350,260,120,60],
  'Online learning platform': [5,5,5,5,10,30,80,180,300,380,420,450,400,380,420,480,500,420,260,180,100,60,30,10],
  'Startup SaaS application': [30,25,20,20,20,25,40,80,120,180,220,280,300,320,300,280,240,220,180,140,100,80,50,40],
  'Constant traffic': Array(24).fill(100),
  'Custom workload': Array(24).fill(0),
}

const defaultWorkload = {
  scenarioName: 'College ERP', users: 800, storageGB: 100, dataOutGB: 50,
  needsOSControl: false, dataMustStayOnCampus: true,
  readyMadeSoftwareSuitable: false, sharedInstitutionalWorkload: false,
  traffic: templates['College ERP'],
}

const nav = [
  ['/app', Home, 'Overview'], ['/analyze', CloudCog, 'Workload Analyzer'],
  ['/cost', BarChart3, 'Cost Comparison'], ['/elasticity', Activity, 'Elasticity Simulator'],
  ['/scenarios', Database, 'Saved Scenarios'], ['/compare', GitCompareArrows, 'Compare Scenarios'],
  ['/mixed', Columns3, 'Mixed Plan'], ['/breakeven', TrendingUp, 'Break-even'],
  ['/how', ShieldCheck, 'How We Decide'], ['/rate-card', Cloud, 'Rate Card'],
]

function formatINR(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value || 0)
}

function Shell({ children, title }) {
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(false)
  useEffect(() => {
  document.documentElement.classList.toggle('dark', dark);
}, [dark]);
  return (
    <div className="app-shell">
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="brand"><div className="brand-mark"><Cloud size={20}/><Activity size={10}/></div><span>CloudWise</span><button className="icon-button close" onClick={() => setOpen(false)}><X/></button></div>
        <nav>{nav.map(([to, Icon, label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
        <Link className="sidebar-about" to="/about"><Info size={16}/> About & methodology</Link>
      </aside>
      <main className="main">
        <header className="topbar"><button className="icon-button menu" onClick={() => setOpen(true)}><Menu/></button><h1>{title}</h1><button className="icon-button" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun/> : <Moon/>}</button></header>
        <div className="content">{children}</div>
      </main>
    </div>
  )
}

function Page({ title, children }) { return <Shell title={title}>{children}</Shell> }

function Landing() {
  const navigate = useNavigate()
  return (
    <div className="landing">
      <nav className="landing-nav"><div className="brand"><div className="brand-mark"><Cloud size={20}/><Activity size={10}/></div><span>CloudWise</span></div><div><Link to="/how">How it works</Link><Link to="/rate-card">Rate card</Link><Link className="button primary" to="/analyze">Analyze workload</Link></div></nav>
      <section className="hero-grid">
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}><span className="eyebrow">ABES CLOUD HACKATHON 2026</span><h1>Make smarter cloud decisions.</h1><p>Find the right service model, deployment model and capacity plan for your startup workload.</p><button className="button primary" onClick={() => navigate('/analyze')}>Analyze Your Workload <Zap size={17}/></button></motion.div>
        <motion.div className="preview-card" initial={{opacity:0,x:30}} animate={{opacity:1,x:0}}><div className="preview-head"><span>Demand forecast</span><span className="status-dot">Live</span></div><ResponsiveContainer width="100%" height={220}><AreaChart data={templates['College ERP'].map((v,i)=>({hour:i,value:v}))}><defs><linearGradient id="grad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#38bdf8" stopOpacity={0.6}/><stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#26375a"/><XAxis dataKey="hour" stroke="#7180a0"/><YAxis stroke="#7180a0"/><Tooltip/><Area type="monotone" dataKey="value" stroke="#38bdf8" fill="url(#grad)"/></AreaChart></ResponsiveContainer></motion.div>
      </section>
      <section className="feature-row">{[['IaaS, PaaS or SaaS','Technical suitability'],['Public to private','Deployment guidance'],['5 cost options','Transparent comparison']].map(([title,sub])=> <div className="feature" key={title}><Gauge/><b>{title}</b><span>{sub}</span></div>)}</section>
      <section className="landing-section"><h2>How CloudWise works</h2><div className="steps"><div><b>01</b><h3>Describe workload</h3><p>Users, storage, transfer and a 24-hour traffic curve.</p></div><div><b>02</b><h3>Analyze suitability</h3><p>Deterministic rules recommend service and deployment models.</p></div><div><b>03</b><h3>Compare and export</h3><p>Costs, scaling behavior, reports and shareable scenarios.</p></div></div></section>
      <footer><div className="brand"><Cloud/> CloudWise</div><span>Fictional ABES Cloud rates · No real charges</span></footer>
    </div>
  )
}

function Overview() {
  return <Page title="Overview"><div className="page-heading"><div><span className="eyebrow">CLOUD INTELLIGENCE</span><h2>Welcome to CloudWise</h2><p>Start with a workload, then compare suitability and cost.</p></div><Link className="button primary" to="/analyze">New analysis</Link></div><div className="cards">{nav.slice(1,5).map(([to,Icon,label])=><Link className="card quick" to={to} key={to}><Icon/><h3>{label}</h3><span>Open workspace</span></Link>)}</div></Page>
}

function Analyzer() {
  const navigate = useNavigate()
  const [form, setForm] = useState(defaultWorkload)
  const [template, setTemplate] = useState('College ERP')
  const [errors, setErrors] = useState([])
  const [loading, setLoading] = useState(false)
  const chartData = useMemo(() => form.traffic.map((value, hour) => ({ hour, value })), [form.traffic])
  function update(key, value) { setForm((prev) => ({...prev,[key]:value})) }
  function loadTemplate(name) { setTemplate(name); setForm((prev) => ({...prev, traffic:[...templates[name]]})) }
  async function analyze() {
    setLoading(true); setErrors([])
    try {
      const [recommend, estimate, elasticity, optimize, breakeven] = await Promise.all([
        api.post('/api/recommend', form), api.post('/api/estimate', form),
        api.post('/api/simulate', {...form,vmKey:'small'}), api.post('/api/optimize', form),
        api.post('/api/break-even', {monthlyCloudCost:0,months:36}),
      ])
      const breakevenData = {...breakeven.data.data, selectedCloudMonthlyCost:estimate.data.data.cheapest.totalMonthlyCost}
      const be = await api.post('/api/break-even',{monthlyCloudCost:estimate.data.data.cheapest.totalMonthlyCost,months:36})
      navigate('/results', {state:{workload:form,recommend:recommend.data.data,cost:estimate.data.data,elasticity:elasticity.data.data,optimize:optimize.data.data,breakeven:be.data.data}})
    } catch (error) { setErrors(error.response?.data?.errors || [error.response?.data?.error || 'Unable to analyze workload']) }
    finally { setLoading(false) }
  }
  return <Page title="Workload Analyzer"><div className="page-heading"><div><span className="eyebrow">WORKLOAD CONFIGURATION</span><h2>Build your scenario</h2></div><button className="button ghost" onClick={() => {setForm({...defaultWorkload,traffic:[...defaultWorkload.traffic]});setTemplate('College ERP')}}><RotateCcw size={16}/> Reset</button></div>
  {errors.length>0 && <div className="alert">{errors.map((e,i)=><div key={i}>{e}</div>)}</div>}
  <div className="analyzer-grid"><div className="panel form-panel">
    <label>Scenario name<input value={form.scenarioName} onChange={e=>update('scenarioName',e.target.value)} /></label>
    <div className="field-row"><label>Number of users<input type="number" min="1" value={form.users} onChange={e=>update('users',Number(e.target.value))}/></label><label>Monthly storage (GB)<input type="number" min="0" value={form.storageGB} onChange={e=>update('storageGB',Number(e.target.value))}/></label></div>
    <label>Monthly outbound transfer (GB)<input type="number" min="0" value={form.dataOutGB} onChange={e=>update('dataOutGB',Number(e.target.value))}/></label>
    <div className="toggles">{[['needsOSControl','OS-level control is required'],['dataMustStayOnCampus','Data must remain on campus'],['readyMadeSoftwareSuitable','Ready-made software can satisfy this workload'],['sharedInstitutionalWorkload','Workload is shared among institutions']].map(([key,label])=><label className="toggle" key={key}><input type="checkbox" checked={form[key]} onChange={e=>update(key,e.target.checked)}/><span>{label}</span></label>)}</div>
  </div><div className="panel"><div className="panel-head"><div><h3>24-hour traffic</h3><span>Illustrative template values</span></div><select value={template} onChange={e=>loadTemplate(e.target.value)}>{Object.keys(templates).map(name=><option key={name}>{name}</option>)}</select></div><ResponsiveContainer width="100%" height={220}><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/><XAxis dataKey="hour"/><YAxis/><Tooltip/><Line type="monotone" dataKey="value" stroke="#38bdf8" strokeWidth={3} dot={false}/></LineChart></ResponsiveContainer></div></div>
  <div className="panel traffic-table"><div className="panel-head"><h3>Hourly requests per second</h3><button className="button ghost" onClick={()=>loadTemplate(template)}>Load sample data</button></div><div className="traffic-grid">{form.traffic.map((value,hour)=><label key={hour}>H{hour}<input type="number" min="0" value={value} onChange={e=>{const next=[...form.traffic];next[hour]=Number(e.target.value);update('traffic',next);setTemplate('Custom workload')}}/></label>)}</div></div>
  <button className="button primary analyze-button" onClick={analyze} disabled={loading}>{loading?'Analyzing…':'Analyze Workload'} <Activity size={17}/></button></Page>
}

function Results() {
  const location = useLocation()
  if (!location.state) return <Page title="Analysis Results"><Empty text="Analyze a workload to view results." to="/analyze"/></Page>
  const {workload,recommend,cost,elasticity,optimize}=location.state
  return <Page title="Analysis Results"><div className="page-heading"><div><span className="eyebrow">RESULTS</span><h2>{workload.scenarioName}</h2></div><SaveShare workload={workload}/></div><div className="cards"><div className="card recommendation"><CloudCog/><span>Primary service model</span><h2>{recommend.primaryServiceModel}</h2><p>{recommend.serviceReasons[0]}</p></div><div className="card recommendation"><ShieldCheck/><span>Primary deployment model</span><h2>{recommend.primaryDeploymentModel}</h2><p>{recommend.deploymentReasons[0]}</p></div><div className="card recommendation"><Gauge/><span>Lowest monthly cost</span><h2>{formatINR(cost.cheapest.totalMonthlyCost)}</h2><p>{cost.cheapest.label}</p></div></div><ResultTable cost={cost}/></Page>
}

function Empty({ text, to }) {
  return <div className="empty-state"><Database/><h3>{text}</h3>{to && <Link className="button primary" to={to}>Get started</Link>}</div>
}

function SaveShare({ workload }) {
  const [status, setStatus] = useState('')
  async function save() {
    setStatus('Saving...')
    try {
      const response = await api.post('/api/scenarios', workload)
      setStatus('Saved')
      const link = `${window.location.origin}${response.data.shareUrl}`
      window.history.replaceState({}, '', link)
      await navigator.clipboard?.writeText(link)
    } catch (error) { setStatus(error.response?.data?.error || 'Database unavailable') }
  }
  return <div className="action-row"><button className="button primary" onClick={save}><Save size={16}/> Save scenario</button>{status && <span className="status">{status}</span>}<button className="icon-button" title="Copy share link" onClick={()=>navigator.clipboard?.writeText(window.location.href)}><Share2/></button></div>
}

function ResultTable({ cost }) {
  return <div className="panel"><div className="panel-head"><div><h3>Monthly cost comparison</h3><span>Ideal estimates · rounded display</span></div></div><div className="table-wrap"><table><thead><tr><th>Option</th><th>Compute / subscription</th><th>Storage</th><th>Transfer</th><th>Total / month</th><th>Annualized</th></tr></thead><tbody>{cost.options.map((row)=><tr key={row.key} className={row.key===cost.cheapest.key?'cheapest':''}><td>{row.label}{row.key===cost.cheapest.key&&<span className="badge">Cheapest</span>}</td><td>{row.key==='paas'&&cost.paas.actualDelayedMonthlyComputeCost?`${formatINR(row.monthlyComputeCost)} ideal · ${formatINR(cost.paas.actualDelayedMonthlyComputeCost)} actual`:formatINR(row.monthlyComputeCost)}</td><td>{formatINR(row.monthlyStorageCost)}</td><td>{formatINR(row.monthlyTransferCost)}</td><td><b>{formatINR(row.totalMonthlyCost)}</b></td><td>{formatINR(row.annualizedCost)}</td></tr>)}</tbody></table></div></div>
}

function CostPage() {
  const location = useLocation()
  const cost = location.state?.cost
  if (!cost) return <Page title="Cost Comparison"><Empty text="Run an analysis to compare monthly costs." to="/analyze"/></Page>
  const data = cost.options.map((row)=>({name:row.label,value:row.totalMonthlyCost}))
  return <Page title="Cost Comparison"><div className="page-heading"><div><span className="eyebrow">MONTHLY ESTIMATE</span><h2>Five deployment options</h2></div><PDFButton state={location.state}/></div><div className="panel chart-panel"><ResponsiveContainer width="100%" height={360}><BarChart data={data} layout="vertical" margin={{left:70}}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/><XAxis type="number" tickFormatter={(v)=>`₹${v}`}/><YAxis dataKey="name" type="category" width={120}/><Tooltip formatter={(v)=>formatINR(v)}/><Bar dataKey="value" fill="#38bdf8" radius={[0,8,8,0]}/></BarChart></ResponsiveContainer></div><ResultTable cost={cost}/></Page>
}

function ElasticityPage() {
  const location = useLocation()
  const elasticity = location.state?.elasticity
  const [vmKey,setVmKey]=useState('small')
  const [steadyState,setSteadyState]=useState(false)
  const [data,setData]=useState(elasticity)
  const [playing,setPlaying]=useState(false)
  const [hour,setHour]=useState(0)
  useEffect(()=>{if(!playing)return;const id=setInterval(()=>setHour(h=>h>=23?(setPlaying(false),0):h+1),500);return()=>clearInterval(id)},[playing])
  async function changeVm(key, steady = steadyState){setVmKey(key);const workload=location.state?.workload;if(workload){const response=await api.post('/api/simulate',{...workload,vmKey:key,steadyState:steady});setData(response.data.data)}}
  async function changeSteadyState(steady){setSteadyState(steady);await changeVm(vmKey,steady)}
  if(!location.state?.workload) return <Page title="Elasticity Simulator"><Empty text="Run an analysis to open the simulator." to="/analyze"/></Page>
  const chartData=data?.hours?.map(row=>({...row,hour:`H${row.hour}`}))||[]
  return <Page title="Elasticity Simulator"><div className="page-heading"><div><span className="eyebrow">24-HOUR SIMULATION</span><h2>Elastic capacity playback</h2></div><div className="action-row"><label className="toggle"><input type="checkbox" checked={steadyState} onChange={e=>changeSteadyState(e.target.checked)}/><span>Use previous-day final state</span></label><select value={vmKey} onChange={e=>changeVm(e.target.value)}><option value="small">IaaS Small</option><option value="medium">IaaS Medium</option><option value="large">IaaS Large</option><option value="paas">PaaS</option></select></div></div>
  <div className="cards"><div className="card metric"><Gauge/><span>Over-provisioning waste</span><h2>{data.overProvisioningWastePercentage.toFixed(1)}%</h2></div><div className="card metric"><TrendingUp/><span>Daily savings</span><h2>{formatINR(data.moneySaved)}</h2></div><div className="card metric"><ShieldCheck/><span>SLA breach hours</span><h2>{data.slaBreachHours}</h2></div></div>
  {data.slaBreachHours>0&&<div className="alert">Savings are accompanied by {data.slaBreachHours} SLA breach hour(s). Under-provisioning is not a cost benefit.</div>}
  <div className="panel chart-panel"><div className="panel-head"><h3>Traffic and instances</h3><span>Hour {hour}: {chartData[hour]?.trafficRps} RPS</span></div><ResponsiveContainer width="100%" height={320}><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/><XAxis dataKey="hour"/><YAxis/><Tooltip/><Legend/><Line type="monotone" dataKey="trafficRps" stroke="#38bdf8" name="Traffic"/><Line type="monotone" dataKey="requiredInstances" stroke="#a78bfa" name="Required"/><Line type="monotone" dataKey="actualAvailableInstances" stroke="#22c55e" name="Actual"/><Line type="monotone" dataKey="fixedPeakInstances" stroke="#f97316" name="Fixed peak"/></LineChart></ResponsiveContainer></div>
  <div className="analyzer-grid"><div className="panel chart-panel"><div className="panel-head"><h3>Hourly cost</h3></div><ResponsiveContainer width="100%" height={220}><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/><XAxis dataKey="hour"/><YAxis/><Tooltip formatter={v=>formatINR(v)}/><Bar dataKey="hourlyCost" fill="#6366f1" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div><div className="panel chart-panel"><div className="panel-head"><h3>SLA breach timeline</h3></div><div className="traffic-grid">{chartData.map(row=><div key={row.hour} title={`Hour ${row.hour}: ${row.slaBreached?'SLA breach':'OK'}`} style={{height:34,borderRadius:7,display:'grid',placeItems:'center',fontSize:11,background:row.slaBreached?'#7f1d1d':'#163b2a',color:row.slaBreached?'#fca5a5':'#86efac'}}>H{row.hour}</div>)}</div></div></div>
  <div className="playback"><button className="icon-button" onClick={()=>setPlaying(true)}><Play/></button><button className="button ghost" onClick={()=>setPlaying(false)}>Pause</button><button className="button ghost" onClick={()=>{setPlaying(false);setHour(0)}}><RotateCcw size={16}/> Reset</button><input type="range" min="0" max="23" value={hour} onChange={e=>setHour(Number(e.target.value))}/></div>
  <div className="panel table-wrap"><table><thead><tr><th>Hour</th><th>Traffic</th><th>Required</th><th>Actual</th><th>Pending</th><th>Fixed</th><th>Physical capacity</th><th>Target capacity</th><th>Unused</th><th>Cost</th><th>Status</th></tr></thead><tbody>{chartData.map(row=><tr key={row.hour}><td>{row.hour}</td><td>{row.trafficRps}</td><td>{row.requiredInstances}</td><td>{row.actualAvailableInstances}</td><td>{row.pendingInstances}</td><td>{row.fixedPeakInstances}</td><td>{row.maximumPhysicalCapacity}</td><td>{row.effectiveTargetCapacity}</td><td>{row.unusedCapacity}</td><td>{formatINR(row.hourlyCost)}</td><td>{row.slaBreached?<span className="badge danger">SLA breach</span>:row.targetViolation?<span className="badge danger">Target violation</span>:<span className="badge">OK</span>}</td></tr>)}</tbody></table></div></Page>
}

function SavedScenarios() {
  const [items,setItems]=useState([]);const [search,setSearch]=useState('');const [error,setError]=useState('')
  async function load(){try{const res=await api.get('/api/scenarios',{params:{search}});setItems(res.data.data)}catch(e){setError(e.response?.data?.error||'MongoDB unavailable')}}
  async function duplicate(id){try{await api.post(`/api/scenarios/${id}/duplicate`);await load()}catch(e){setError(e.response?.data?.error||'Unable to duplicate scenario')}}
  useEffect(()=>{load()},[])
  return <Page title="Saved Scenarios"><div className="page-heading"><div><span className="eyebrow">MONGODB ATLAS</span><h2>Scenario library</h2></div><div className="action-row"><div className="search-box"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search scenarios"/></div><button className="button ghost" onClick={load}>Search</button></div></div>{error&&<div className="alert">{error}</div>}<div className="cards">{items.map(item=><div className="card scenario" key={item._id}><Link to={`/scenario/${item._id}`}><Database/><h3>{item.scenarioName}</h3><span>{item.recommendations?.primaryServiceModel} · {item.recommendations?.primaryDeploymentModel}</span><b>{formatINR(item.costBreakdown?.cheapest?.totalMonthlyCost)} / month</b></Link><button className="button ghost" onClick={()=>duplicate(item._id)}>Duplicate</button></div>)}</div>{items.length===0&&!error&&<Empty text="No saved scenarios yet." to="/analyze"/>}</Page>
}

function ScenarioDetail(){
  const {id}=useParams();const [item,setItem]=useState(null);const [error,setError]=useState('')
  useEffect(()=>{api.get(`/api/scenarios/${id}`).then(r=>setItem(r.data.data)).catch(e=>setError(e.response?.data?.error||'Unable to load scenario'))},[id])
  if(error)return <Page title="Scenario Details"><div className="alert">{error}</div></Page>
  if(!item)return <Page title="Scenario Details"><div className="empty-state">Loading scenario...</div></Page>
  return <Page title="Scenario Details"><div className="page-heading"><div><span className="eyebrow">SHARED SCENARIO</span><h2>{item.scenarioName}</h2></div><button className="button ghost" onClick={()=>navigator.clipboard?.writeText(window.location.href)}><Share2 size={16}/> Copy link</button></div><div className="cards"><div className="card recommendation"><CloudCog/><span>Service</span><h2>{item.recommendations.primaryServiceModel}</h2></div><div className="card recommendation"><ShieldCheck/><span>Deployment</span><h2>{item.recommendations.primaryDeploymentModel}</h2></div><div className="card recommendation"><Gauge/><span>Cheapest monthly cost</span><h2>{formatINR(item.costBreakdown.cheapest.totalMonthlyCost)}</h2></div></div><ResultTable cost={item.costBreakdown}/></Page>
}

function ComparePage(){
  const [items,setItems]=useState([]);const [ids,setIds]=useState(['','']);const [error,setError]=useState('')
  useEffect(()=>{api.get('/api/scenarios').then(r=>setItems(r.data.data)).catch(e=>setError(e.response?.data?.error||'MongoDB unavailable'))},[])
  async function compare(){setError('');if(ids.some(v=>!v))return setError('Select two scenarios');try{const r=await api.post('/api/compare',{ids});setCompared(r.data.data)}catch(e){setError(e.response?.data?.error||'Comparison failed')}}
  const [compared,setCompared]=useState([])
  return <Page title="Compare Scenarios"><div className="page-heading"><div><span className="eyebrow">SIDE-BY-SIDE</span><h2>Scenario comparison</h2></div></div><div className="panel"><div className="field-row">{[0,1].map(i=><select key={i} value={ids[i]} onChange={e=>setIds(prev=>prev.map((v,j)=>j===i?e.target.value:v))}><option value="">Select scenario</option>{items.map(item=><option value={item._id} key={item._id}>{item.scenarioName}</option>)}</select>)}</div><button className="button primary" onClick={compare}><GitCompareArrows size={16}/> Compare</button></div>{error&&<div className="alert">{error}</div>}<div className="cards">{compared.map(item=><div className="card" key={item._id}><h3>{item.scenarioName}</h3><p>{item.workload.users} users · peak {Math.max(...item.workload.traffic)} RPS</p><p>{item.workload.storageGB} GB storage · {item.workload.dataOutGB} GB transfer</p><b>{formatINR(item.costBreakdown.cheapest.totalMonthlyCost)} / month</b><p>{item.recommendations.primaryServiceModel} · {item.recommendations.primaryDeploymentModel}</p></div>)}</div>{compared.length===2&&<CompareTable data={compared}/>}</Page>
}

function CompareTable({data:[a,b]}){
  const rows=[
    ['Users',a.workload.users,b.workload.users],['Peak traffic',Math.max(...a.workload.traffic),Math.max(...b.workload.traffic)],
    ['Storage (GB)',a.workload.storageGB,b.workload.storageGB],['Transfer (GB)',a.workload.dataOutGB,b.workload.dataOutGB],
    ['Service model',a.recommendations.primaryServiceModel,b.recommendations.primaryServiceModel],
    ['Deployment',a.recommendations.primaryDeploymentModel,b.recommendations.primaryDeploymentModel],
    ['Cheapest monthly cost',formatINR(a.costBreakdown.cheapest.totalMonthlyCost),formatINR(b.costBreakdown.cheapest.totalMonthlyCost)],
    ['SLA breach hours',a.elasticityResults.slaBreachHours,b.elasticityResults.slaBreachHours],
  ]
  return <div className="panel table-wrap"><table><thead><tr><th>Metric</th><th>{a.scenarioName}</th><th>{b.scenarioName}</th></tr></thead><tbody>{rows.map(row=><tr key={row[0]}><td><b>{row[0]}</b></td><td>{row[1]}</td><td>{row[2]}</td></tr>)}</tbody></table></div>
}

function MixedPage(){
  const location=useLocation();const [data,setData]=useState(location.state?.optimize);const [workload,setWorkload]=useState(location.state?.workload)
  if(!workload)return <Page title="Mixed-plan Optimizer"><Empty text="Run an analysis to optimize a mixed plan." to="/analyze"/></Page>
  return <Page title="Mixed-plan Optimizer"><div className="page-heading"><div><span className="eyebrow">IDEAL CAPACITY OPTIMIZATION</span><h2>{data.vmSize}</h2></div></div><div className="cards"><div className="card metric"><Database/><span>Reserved instances</span><h2>{data.reservedCount}</h2></div><div className="card metric"><Activity/><span>Peak on-demand instances</span><h2>{data.peakOnDemandInstances}</h2></div><div className="card metric"><TrendingUp/><span>Monthly mixed cost</span><h2>{formatINR(data.totalMonthlyCost)}</h2></div></div><div className="cards"><div className="card"><span>Reserved cost</span><h3>{formatINR(data.reservedCost)}</h3></div><div className="card"><span>On-demand cost</span><h3>{formatINR(data.onDemandCost)}</h3></div><div className="card"><span>Savings vs on-demand</span><h3>{formatINR(data.savingsVsOnDemand)}</h3></div><div className="card"><span>Savings vs reserved</span><h3>{formatINR(data.savingsVsReserved)}</h3></div></div><div className="panel chart-panel"><ResponsiveContainer width="100%" height={300}><BarChart data={[{name:'Reserved',value:data.reservedCost},{name:'On-demand',value:data.onDemandCost},{name:'Storage',value:data.storageCost},{name:'Transfer',value:data.transferCost}]}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/><XAxis dataKey="name"/><YAxis/><Tooltip formatter={v=>formatINR(v)}/><Bar dataKey="value" fill="#38bdf8" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div><div className="alert">Ideal capacity-based optimization. This does not include delayed-scaling SLA behavior.</div></Page>
}

function BreakEvenPage(){
  const location=useLocation();const initial=location.state?.breakeven
  const [monthly,setMonthly]=useState(initial?.selectedCloudMonthlyCost||100000);const [months,setMonths]=useState(36);const [replacement,setReplacement]=useState(0);const [data,setData]=useState(initial)
  async function calculate(){const r=await api.post('/api/break-even',{monthlyCloudCost:Number(monthly),months:Number(months),replacementCost:Number(replacement)});setData(r.data.data)}
  useEffect(()=>{calculate()},[])
  if(!data)return <Page title="Break-even Analysis"><Empty text="Loading break-even analysis." to="/analyze"/></Page>
  return <Page title="Break-even Analysis"><div className="page-heading"><div><span className="eyebrow">CLOUD VS ON-PREMISE</span><h2>Cumulative cost comparison</h2></div></div><div className="panel field-row"><label>Monthly cloud cost (₹)<input type="number" min="0" value={monthly} onChange={e=>setMonthly(e.target.value)}/></label><label>Analysis period (months)<input type="number" min="1" max="120" value={months} onChange={e=>setMonths(e.target.value)}/></label><label>Hardware replacement cost (₹)<input type="number" min="0" value={replacement} onChange={e=>setReplacement(e.target.value)}/></label><button className="button primary" onClick={calculate}>Calculate</button></div><div className="cards"><div className="card metric"><TrendingUp/><span>Break-even month</span><h2>{data.breakEvenMonth||'None within period'}</h2></div><div className="card metric"><Database/><span>Initial investment</span><h2>{formatINR(data.initialOnPremiseInvestment)}</h2></div><div className="card metric"><Gauge/><span>Cloud cumulative cost</span><h2>{formatINR(data.cumulativeCloudCost)}</h2></div><div className="card metric"><ShieldCheck/><span>On-premise cumulative cost</span><h2>{formatINR(data.cumulativeOnPremiseCost)}</h2></div></div><div className="panel chart-panel"><ResponsiveContainer width="100%" height={340}><LineChart data={data.cloud.map((r,i)=>({month:r.month,cloud:r.cumulativeCost,onPremise:data.onPremise[i].cumulativeCost}))}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/><XAxis dataKey="month"/><YAxis/><Tooltip formatter={v=>formatINR(v)}/><Legend/><Line type="monotone" dataKey="cloud" name="Cloud" stroke="#38bdf8" strokeWidth={3}/><Line type="monotone" dataKey="onPremise" name="On-premise" stroke="#a78bfa" strokeWidth={3}/></LineChart></ResponsiveContainer></div><div className="alert">Beyond month 36, an optional replacement cost is applied at the start of each 36-month replacement cycle. Purchase cost is not amortized again in this cumulative calculation.</div></Page>
}

function HowPage(){
  const rules=[
    ['1. Service','OS-level control','IaaS','College ERP requiring root access'],
    ['2. Service','Ready-made software suitable','SaaS','Standard learning portal'],
    ['3. Service','No OS control and not ready-made','PaaS','Custom application'],
    ['1. Deployment','Campus data + OS control','Private cloud','OS-controlled campus ERP'],
    ['2. Deployment','Campus data, no OS control','Hybrid cloud','SaaS with campus records'],
    ['3. Deployment','Shared institutions, no campus restriction','Community cloud','Shared examination service'],
    ['4. Deployment','No matching restriction','Public cloud','Startup SaaS'],
  ]
  return <Page title="How We Decide"><div className="page-heading"><div><span className="eyebrow">DETERMINISTIC RULES</span><h2>Recommendation methodology</h2></div></div><div className="panel table-wrap"><table><thead><tr><th>Priority</th><th>Condition</th><th>Result</th><th>Example</th></tr></thead><tbody>{rules.map(r=><tr key={r.join()}>{r.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table></div><div className="cards"><div className="card"><ShieldCheck/><h3>Suitability is separate</h3><p>Technical rules determine models before financial cost is considered.</p></div><div className="card"><Gauge/><h3>Cost is an independent output</h3><p>Cheapest does not override a requirement such as OS control or campus data.</p></div></div></Page>
}

function RateCard(){
  const [config,setConfig]=useState(null)
  useEffect(()=>{api.get('/api/config').then(r=>setConfig(r.data.data)).catch(()=>setConfig(null))},[])
  if(!config)return <Page title="ABES Cloud Rate Card"><div className="alert">Unable to load backend configuration.</div></Page>
  return <Page title="ABES Cloud Rate Card"><div className="page-heading"><div><span className="eyebrow">CENTRALIZED BACKEND CONFIGURATION</span><h2>Fictional ABES Cloud rates</h2></div></div><div className="cards">{Object.entries(config.iaas).map(([key,vm])=><div className="card" key={key}><Cloud/><h3>{vm.label}</h3><b>{formatINR(vm.hourlyPrice)} / hour</b><p>{vm.vCpu} vCPU · {vm.ramGB} GB RAM · {vm.capacityRps} RPS</p></div>)}  </div><div className="cards"><div className="card"><h3>PaaS</h3><b>{formatINR(config.paas.hourlyPrice)} / instance-hour</b><p>{config.paas.capacityRps} RPS · one instance per hour</p></div><div className="card"><h3>SaaS</h3><b>{formatINR(config.saas.monthlyPricePerUser)} / user-month</b><p>Unlimited fictional capacity</p></div><div className="card"><h3>On-premise</h3><b>{formatINR(config.onPremise.purchaseCost)} / server</b><p>{config.onPremise.serverCapacityRps} RPS · {formatINR(config.onPremise.monthlyPowerAndUpkeep)} upkeep</p></div></div><div className="panel table-wrap"><table><tbody><tr><td>Reserved discount</td><td>{config.reservedDiscount*100}%</td></tr><tr><td>Storage</td><td>{formatINR(config.storageMonthlyPerGB)} per GB-month</td></tr><tr><td>Data transfer out</td><td>{formatINR(config.transferPerGB)} per GB</td></tr><tr><td>Target utilization</td><td>{config.targetUtilization*100}%</td></tr><tr><td>Minimum instances</td><td>{config.minimumInstances}</td></tr><tr><td>Scale-up delay</td><td>{config.scaleUpDelayHours} hour</td></tr><tr><td>Month</td><td>{config.hoursPerMonth} hours / {config.daysPerMonth} days</td></tr></tbody></table></div></Page>
}

function AboutPage(){
  return <Page title="About & Methodology"><div className="panel prose"><h2>CloudWise</h2><p>CloudWise is an application-defined advisory tool for the ABES Engineering College Cloud Hackathon 2026. It separates technical suitability from financial cost and uses centralized fictional pricing.</p><h3>Architecture</h3><p>React on Vercel communicates with an Express REST API on Render. MongoDB Atlas persists public scenarios. Recommendation, cost, elasticity, optimization and break-even logic are implemented as separate backend services.</p><h3>Assumptions</h3><ul><li>Traffic repeats for 30 days.</li><li>On-demand IaaS uses independent VM-size evaluation.</li><li>SaaS storage and transfer are separately charged in default comparisons.</li><li>On-premise storage and networking are not specified and remain zero.</li><li>One-hour scale-up delay applies to physical instances.</li></ul></div></Page>
}

function PDFButton({state}){
  function exportPDF(){
    if(!state)return
    const doc=new jsPDF()
    doc.setFontSize(18);doc.text('CloudWise - Scenario Report',14,18)
    doc.setFontSize(10);doc.text(`Scenario: ${state.workload.scenarioName}`,14,28);doc.text(`Generated: ${new Date().toLocaleString()}`,14,34)
    doc.text(`Service: ${state.recommend.primaryServiceModel}`,14,44);doc.text(`Deployment: ${state.recommend.primaryDeploymentModel}`,14,50)
    autoTable(doc,{startY:58,head:[['Option','Monthly total']],body:state.cost.options.map(r=>[r.label,formatINR(r.totalMonthlyCost)])})
    autoTable(doc,{startY:(doc.lastAutoTable?.finalY||100)+12,head:[['Metric','Value']],body:[
      ['Users',String(state.workload.users)],['Storage',`${state.workload.storageGB} GB`],['Transfer',`${state.workload.dataOutGB} GB`],
      ['SLA breach hours',String(state.elasticity.slaBreachHours)],['Over-provisioning waste',`${state.elasticity.overProvisioningWastePercentage.toFixed(1)}%`],
      ['Mixed-plan VM',state.optimize.vmSize],['Mixed-plan cost',formatINR(state.optimize.totalMonthlyCost)],
    ]})
    doc.text('Disclaimer: ABES Cloud prices are fictional. No actual charges occur.',14,doc.internal.pageSize.height-12)
    doc.save(`${state.workload.scenarioName.replace(/[^a-z0-9]/gi,'-')}-cloudwise-report.pdf`)
  }
  return <button className="button ghost" onClick={exportPDF} disabled={!state}><FileText size={16}/> Export PDF</button>
}

export default function App(){
  return <Routes>
    <Route path="/" element={<Landing/>}/>
    <Route path="/app" element={<Overview/>}/>
    <Route path="/analyze" element={<Analyzer/>}/>
    <Route path="/results" element={<Results/>}/>
    <Route path="/cost" element={<CostPage/>}/>
    <Route path="/elasticity" element={<ElasticityPage/>}/>
    <Route path="/scenarios" element={<SavedScenarios/>}/>
    <Route path="/scenario/:id" element={<ScenarioDetail/>}/>
    <Route path="/compare" element={<ComparePage/>}/>
    <Route path="/mixed" element={<MixedPage/>}/>
    <Route path="/breakeven" element={<BreakEvenPage/>}/>
    <Route path="/how" element={<HowPage/>}/>
    <Route path="/rate-card" element={<RateCard/>}/>
    <Route path="/about" element={<AboutPage/>}/>
  </Routes>
}

