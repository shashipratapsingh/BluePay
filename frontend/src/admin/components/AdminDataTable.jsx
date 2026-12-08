import { useMemo, useState } from 'react';
import * as Icons from 'lucide-react';
import { adminNavigation } from '../adminData.js';

const statusClass = (value) => value.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');

function AdminDataTable({ section, records, onAction }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const rows = useMemo(() => records.filter((row) => Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase()) && (statusFilter === 'All statuses' || row.status === statusFilter)), [records, query, statusFilter]);
  const statuses = [...new Set(records.map((row) => row.status))];
  const review = ['applications', 'kyc-verification', 'credit-assessment'].includes(section);
  const actionLabel = section === 'card-management' ? 'Toggle card' : section === 'disputes' ? 'Resolve' : review ? 'Review' : 'Details';

  return <section className="admin-panel">
    <div className="admin-table-toolbar"><label className="admin-search"><Icons.Search size={16}/><input aria-label="Search records" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${adminNavigation.find((item) => item.id === section)?.label.toLowerCase()}...`}/></label>
      <label className="admin-filter"><Icons.ListFilter size={15}/><select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option>All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
      {['customers', 'employee-management'].includes(section) && <button className="admin-primary-button" onClick={() => onAction({id:'new'})}><Icons.Plus size={16}/> Add {section === 'customers' ? 'customer' : 'employee'}</button>}
    </div>
    <div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>RECORD</th><th>DETAILS</th><th>PRODUCT / AMOUNT</th><th>STATUS</th><th>DATE</th><th aria-label="Actions"/></tr></thead><tbody>
      {rows.map((row) => <tr key={row.id}><td><strong>{row.name}</strong><small>{row.id}</small></td><td>{row.contact}</td><td>{row.card}</td><td><span className={`admin-status status-${statusClass(row.status)}`}><i/>{row.status}</span></td><td>{row.date ?? row.joined}</td><td><button className="admin-row-action" onClick={() => onAction(row)}>{actionLabel}<Icons.ChevronRight size={14}/></button></td></tr>)}
      {!rows.length && <tr><td colSpan="6" className="admin-empty">No records match these filters.</td></tr>}
    </tbody></table></div><div className="admin-table-footer">Showing <strong>{rows.length}</strong> of <strong>{records.length}</strong> records <span>Sample workspace data</span></div>
  </section>;
}

export default AdminDataTable;
