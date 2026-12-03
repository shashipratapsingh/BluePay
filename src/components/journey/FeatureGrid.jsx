import { ArrowUpRight } from 'lucide-react';
import { features } from '../../data/creditCardData.js';
import Icon from '../Icon.jsx';

function FeatureGrid() {
  return (
    <section className="feature-section" aria-labelledby="features-heading">
      <div className="panel-heading">
        <div><p className="eyebrow">MORE CONTROL, LESS WORRY</p><h2 id="features-heading">Everything in your corner</h2></div>
      </div>
      <div className="feature-grid">
        {features.map((feature) => (
          <article className="feature-card" key={feature.title}>
            <span className="feature-icon"><Icon name={feature.icon} size={18} strokeWidth={1.8} /></span>
            <div><h3>{feature.title}</h3><p>{feature.description}</p></div>
            <ArrowUpRight size={15} className="feature-arrow" />
          </article>
        ))}
      </div>
    </section>
  );
}

export default FeatureGrid;
