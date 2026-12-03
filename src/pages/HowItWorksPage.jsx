import { useOutletContext } from 'react-router-dom';
import FeatureGrid from '../components/journey/FeatureGrid.jsx';
import Journey from '../components/journey/Journey.jsx';

function HowItWorksPage() {
  const { cardJourney } = useOutletContext();

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="welcome-date">YOUR CREDIT CARD, MADE SIMPLE</p>
          <h1>How it works<span>.</span></h1>
          <p className="welcome-subtitle">From application and eligibility checks to monthly bills and payments.</p>
        </div>
      </section>
      <Journey items={cardJourney} />
      <FeatureGrid />
    </>
  );
}

export default HowItWorksPage;
