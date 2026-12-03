import { useOutletContext } from 'react-router-dom';
import TransactionList from '../components/activity/TransactionList.jsx';

function ActivityPage() {
  const { transactions } = useOutletContext();

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">YOUR CARD ACTIVITY</p>
          <h1>Transactions<span>.</span></h1>
          <p className="welcome-subtitle">Review your latest card purchases and payment activity.</p>
        </div>
      </section>
      <TransactionList items={transactions} showAllLink={false} />
    </>
  );
}

export default ActivityPage;
