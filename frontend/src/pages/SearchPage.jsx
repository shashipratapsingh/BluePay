import { useState } from 'react';
import { Search } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import TransactionList from '../components/activity/TransactionList.jsx';

function SearchPage() {
  const [query, setQuery] = useState('');
  const { transactions } = useOutletContext();
  const normalizedQuery = query.trim().toLowerCase();
  const results = transactions.filter((transaction) =>
    `${transaction.merchant} ${transaction.category} ${transaction.date}`.toLowerCase().includes(normalizedQuery),
  );

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">FIND A CARD TRANSACTION</p>
          <h1>Search<span>.</span></h1>
          <p className="welcome-subtitle">Search merchants, categories, or dates in your card activity.</p>
        </div>
      </section>
      <label className="search-field" htmlFor="activity-search">
        <Search size={19} />
        <input id="activity-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “coffee” or “fuel”" />
      </label>
      {results.length > 0
        ? <TransactionList items={results} showAllLink={false} />
        : <section className="panel search-empty"><Search size={21} /><h2>No transactions found</h2><p>Try a different merchant name, category, or date.</p></section>}
    </>
  );
}

export default SearchPage;
