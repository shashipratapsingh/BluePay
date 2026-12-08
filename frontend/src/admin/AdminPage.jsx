import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { adminNavigation, adminRecords } from './adminData.js';
import AdminDataTable from './components/AdminDataTable.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';

function AdminPage({ section: defaultSection }) {
  const params = useParams();
  const current = adminNavigation.find((item) => item.id === (defaultSection ?? params.section)) ?? adminNavigation[0];
  const [records, setRecords] = useState(adminRecords[current.id] ?? []);
  const [notice, setNotice] = useState('');
  useEffect(() => { setRecords(adminRecords[current.id] ?? []); }, [current.id]);

  const act = (row) => {
    if (row.id === 'new') setNotice('Creating records requires a connected admin service.');
    else if (current.id === 'card-management') {
      setRecords((items) => items.map((item) => item.id === row.id ? {...item, status:item.status === 'Blocked' ? 'Active' : 'Blocked'} : item));
      setNotice(`${row.name}’s card status updated in this demo.`);
    } else if (current.id === 'disputes') {
      setRecords((items) => items.map((item) => item.id === row.id ? {...item, status:'Resolved'} : item));
      setNotice(`Dispute ${row.id} marked resolved in this demo.`);
    } else if (['applications','kyc-verification','credit-assessment'].includes(current.id)) {
      const status = current.id === 'applications' ? 'In review' : current.id === 'kyc-verification' ? 'Verified' : 'Approved';
      setRecords((items) => items.map((item) => item.id === row.id ? {...item, status} : item));
      setNotice(`${row.id} moved to ${status.toLowerCase()} in this demo.`);
    } else setNotice(`${row.id}: action requires a connected admin service.`);
    window.setTimeout(() => setNotice(''), 3500);
  };

  return <>{current.id === 'dashboard' ? <AdminDashboardPage onAction={act}/> : <>
    <section className="admin-welcome admin-module-welcome"><div><p className="admin-eyebrow">OPERATIONS / {current.label.toUpperCase()}</p><h1>{current.label}<span>.</span></h1><p>{current.description}. Review and manage records in the admin workspace.</p></div><button className="admin-export-button" onClick={() => window.print()}><Icons.Download size={16}/> Export records</button></section>
    <div className="module-summary-row"><span><Icons.Database size={16}/> {records.length} records in sample workspace</span><span><Icons.RefreshCw size={15}/> Updated just now</span></div>
    <AdminDataTable key={current.id} section={current.id} records={records} onAction={act}/>
  </>}{notice && <div className="admin-toast" role="status"><Icons.Check size={17}/>{notice}</div>}</>;
}
export default AdminPage;
