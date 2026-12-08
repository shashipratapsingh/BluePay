import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Search, TrendingUp, Users, X } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { demoCustomers } from '../data/creditCardData.js';
import { formatCurrencyPrecise } from '../utils/formatCurrency.js';

const pageSize = 10;

function getTransactionDate(transaction) {
  if (transaction.createdAt) {
    const date = new Date(transaction.createdAt);
    if (!Number.isNaN(date.getTime())) return date;
  }

  const relativeDate = /^(Today|Yesterday),\s*(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(transaction.date ?? '');
  if (relativeDate) {
    const date = new Date();
    if (relativeDate[1].toLowerCase() === 'yesterday') date.setDate(date.getDate() - 1);
    const hour = Number(relativeDate[2]) % 12 + (relativeDate[4].toUpperCase() === 'PM' ? 12 : 0);
    date.setHours(hour, Number(relativeDate[3]), 0, 0);
    return date;
  }

  const date = new Date(transaction.date);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function ProfitPage() {
  const { profitTransactions } = useOutletContext();
  const [searchText, setSearchText] = useState('');
  const [selectedUser, setSelectedUser] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);

  const transactions = profitTransactions
    .map((transaction) => ({ ...transaction, parsedDate: getTransactionDate(transaction) }))
    .sort((first, second) => (second.parsedDate?.getTime() ?? 0) - (first.parsedDate?.getTime() ?? 0));
  const users = demoCustomers.map(({ id, name }) => [id, name]).sort((first, second) => first[1].localeCompare(second[1]));
  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = !normalizedSearch || [
      transaction.userName,
      transaction.cardName,
      transaction.cardNumber,
      transaction.merchant,
      transaction.fromUpiId,
      transaction.toUpiId,
      transaction.transactionId,
    ].some((value) => value?.toLowerCase().includes(normalizedSearch));
    const matchesUser = selectedUser === 'all' || transaction.userId === selectedUser;
    const dateValue = transaction.parsedDate ? toDateInputValue(transaction.parsedDate) : '';
    const matchesFrom = !fromDate || (dateValue && dateValue >= fromDate);
    const matchesTo = !toDate || (dateValue && dateValue <= toDate);
    return matchesSearch && matchesUser && matchesFrom && matchesTo;
  });

  const visiblePage = Math.min(page, Math.max(1, Math.ceil(filteredTransactions.length / pageSize)));
  const visibleTransactions = filteredTransactions.slice((visiblePage - 1) * pageSize, visiblePage * pageSize);
  const now = new Date();
  const todayKey = toDateInputValue(now);
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const totalProfit = filteredTransactions.reduce((sum, transaction) => sum + transaction.transactionCharge, 0);
  const todayProfit = filteredTransactions.reduce((sum, transaction) =>
    transaction.parsedDate && toDateInputValue(transaction.parsedDate) === todayKey
      ? sum + transaction.transactionCharge
      : sum, 0);
  const monthlyProfit = filteredTransactions.reduce((sum, transaction) =>
    transaction.parsedDate && transaction.parsedDate.getFullYear() === currentYear && transaction.parsedDate.getMonth() === currentMonth
      ? sum + transaction.transactionCharge
      : sum, 0);
  const yearlyProfit = filteredTransactions.reduce((sum, transaction) =>
    transaction.parsedDate && transaction.parsedDate.getFullYear() === currentYear
      ? sum + transaction.transactionCharge
      : sum, 0);
  const hasFilters = searchText || selectedUser !== 'all' || fromDate || toDate;

  const clearFilters = () => {
    setSearchText('');
    setSelectedUser('all');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">TRANSACTION CHARGES</p>
          <h1>Profit<span>.</span></h1>
          <p className="welcome-subtitle">Review demo transactions and the transaction charge collected from each one.</p>
        </div>
      </section>

      <section className="profit-filters panel" aria-label="Filter transactions">
        <label className="profit-search" htmlFor="profit-search">
          <Search size={17} />
          <input id="profit-search" type="search" value={searchText} onChange={(event) => { setSearchText(event.target.value); setPage(1); }} placeholder="Search users, merchants, or UPI IDs" />
        </label>
        <label className="profit-filter-field profit-filter-user" htmlFor="profit-user-filter">
          <span>User</span>
          <select id="profit-user-filter" value={selectedUser} onChange={(event) => { setSelectedUser(event.target.value); setPage(1); }}>
            <option value="all">All users</option>
            {users.map(([userId, userName]) => <option key={userId} value={userId}>{userName}</option>)}
          </select>
        </label>
        <label className="profit-filter-field" htmlFor="profit-from-date">
          <span><CalendarDays size={13} /> From</span>
          <input id="profit-from-date" type="date" value={fromDate} max={toDate || undefined} onChange={(event) => { setFromDate(event.target.value); setPage(1); }} />
        </label>
        <label className="profit-filter-field" htmlFor="profit-to-date">
          <span><CalendarDays size={13} /> To</span>
          <input id="profit-to-date" type="date" value={toDate} min={fromDate || undefined} onChange={(event) => { setToDate(event.target.value); setPage(1); }} />
        </label>
        {hasFilters && <button className="profit-clear-filters" type="button" onClick={clearFilters}><X size={14} /> Clear filters</button>}
      </section>

      <section className="profit-table-panel panel" aria-labelledby="profit-transactions-heading">
        <div className="profit-table-heading">
          <div><p className="eyebrow">ALL USERS</p><h2 id="profit-transactions-heading">Transactions</h2></div>
          <span className="profit-count"><Users size={14} />{filteredTransactions.length} records</span>
        </div>
        <div className="profit-table-scroll">
          <table className="profit-table">
            <thead>
              <tr><th scope="col">Users</th><th scope="col">Transaction amount</th><th scope="col">Profit (Tr.c)</th></tr>
            </thead>
            <tbody>
              {visibleTransactions.length > 0 ? visibleTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>
                    <div className="profit-user-cell">
                      <strong>{transaction.userName}</strong>
                      <span>{transaction.cardName} · {transaction.cardNumber}</span>
                      <small><b>From:</b> {transaction.fromUpiId}</small>
                      <small><b>To:</b> {transaction.toUpiId}</small>
                    </div>
                  </td>
                  <td>
                    <div className="profit-transaction-cell">
                      <strong>{formatCurrencyPrecise(transaction.transactionAmount)}</strong>
                      {transaction.totalDebit !== transaction.transactionAmount && <small>Total debit {formatCurrencyPrecise(transaction.totalDebit)}</small>}
                      <span>{transaction.parsedDate?.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) ?? transaction.date}</span>
                    </div>
                  </td>
                  <td><strong className="profit-charge">{formatCurrencyPrecise(transaction.transactionCharge)}</strong></td>
                </tr>
              )) : (
                <tr><td className="profit-empty" colSpan={3}>No transactions match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="profit-pagination">
          <span>Showing {filteredTransactions.length === 0 ? 0 : (visiblePage - 1) * pageSize + 1}–{Math.min(visiblePage * pageSize, filteredTransactions.length)} of {filteredTransactions.length}</span>
          <div>
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={visiblePage <= 1} aria-label="Previous page"><ChevronLeft size={17} /></button>
            <span>Page {visiblePage} of {Math.max(1, Math.ceil(filteredTransactions.length / pageSize))}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(Math.ceil(filteredTransactions.length / pageSize), current + 1))} disabled={visiblePage >= Math.ceil(filteredTransactions.length / pageSize)} aria-label="Next page"><ChevronRight size={17} /></button>
          </div>
        </div>
      </section>

      <section className="profit-summary-grid" aria-label="Profit summaries">
        <article className="profit-summary-card profit-summary-total"><span><TrendingUp size={15} /> Filtered total profit</span><strong>{formatCurrencyPrecise(totalProfit)}</strong></article>
        <article className="profit-summary-card"><span>Today</span><strong>{formatCurrencyPrecise(todayProfit)}</strong></article>
        <article className="profit-summary-card"><span>This month</span><strong>{formatCurrencyPrecise(monthlyProfit)}</strong></article>
        <article className="profit-summary-card"><span>This year</span><strong>{formatCurrencyPrecise(yearlyProfit)}</strong></article>
      </section>
      <p className="profit-demo-note">Transaction and charge data are demo records. No real bank settlement occurs.</p>
    </>
  );
}

export default ProfitPage;
