import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { adminRecords, dashboardMetrics } from '../adminData.js';
import AdminDataTable from '../components/AdminDataTable.jsx';

function AdminDashboardPage({ onAction }) {
  const chartLabels = ['Nov 10','Nov 13','Nov 16','Nov 19','Nov 22','Nov 25','Nov 28','Dec 01','Dec 03','Dec 05','Dec 07','Dec 08'];
  return <>
    <section className="admin-welcome"><div><p className="admin-eyebrow">MONDAY, 08 DECEMBER 2026</p><h1>Good morning, Admin<span>.</span></h1><p>Here’s what’s happening across BT Credit Card today.</p></div><button className="admin-export-button" onClick={() => window.print()}><Icons.Download size={16}/> Export overview</button></section>
    <section className="admin-metrics">{dashboardMetrics.map((metric) => {const Icon=Icons[metric.icon];return <article className="admin-metric" key={metric.label}><div className={`admin-metric-icon metric-${metric.tone}`}><Icon size={19}/></div><span>{metric.label}</span><strong>{metric.value}</strong><small className={metric.tone==='amber'?'metric-attention':''}>{metric.change}</small></article>;})}</section>
    <section className="admin-dashboard-grid"><article className="admin-panel portfolio-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">PORTFOLIO</span><h2>Credit portfolio</h2></div><button className="admin-select-button">Last 30 days <Icons.ChevronDown size={14}/></button></div><div className="portfolio-total"><strong>₹8.42 Cr</strong><span><Icons.TrendingUp size={14}/> 12.8% <small>vs last month</small></span></div><div className="portfolio-chart" aria-label="Credit portfolio trend">{[35,48,42,62,56,71,65,82,74,93,84,100].map((height,index)=><div key={index}><i style={{height:`${height}%`}}/><small>{chartLabels[index]}</small></div>)}</div><div className="chart-legend"><i/> Outstanding balance <span>₹ in crore</span></div></article>
      <article className="admin-panel attention-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">NEEDS ATTENTION</span><h2>Priority queue</h2></div><span className="admin-queue-count">6 open</span></div>{[['Applications awaiting review','applications','128','FileClock'],['KYC checks pending','kyc-verification','42','ScanFace'],['Disputes to resolve','disputes','18','MessageSquareWarning'],['Accounts overdue','overdue-charges','306','CircleAlert']].map(([title,path,count,icon])=>{const Icon=Icons[icon];return <Link className="admin-queue-item" key={path} to={`/admin/${path}`}><span className="queue-icon"><Icon size={17}/></span><span>{title}<small>View queue</small></span><strong>{count}</strong><Icons.ChevronRight size={15}/></Link>;})}</article></section>
    <div className="admin-section-title"><div><span className="admin-eyebrow">LATEST ACTIVITY</span><h2>Applications to review</h2></div><Link to="/admin/applications">View all applications <Icons.ArrowRight size={15}/></Link></div>
    <AdminDataTable section="applications" records={adminRecords.applications.slice(0,3)} onAction={onAction}/>
  </>;
}
export default AdminDashboardPage;
