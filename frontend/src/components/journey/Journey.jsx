import { Check, ShieldCheck } from 'lucide-react';
import Icon from '../Icon.jsx';

function Journey({ items }) {
  return (
    <section className="panel journey-panel" id="journey" aria-labelledby="journey-heading">
      <div className="panel-heading journey-heading">
        <div><p className="eyebrow">SIMPLE FROM THE START</p><h2 id="journey-heading">Your card, step by step</h2></div>
        <span className="journey-count">{items.length} steps</span>
      </div>
      <div className="journey-track">
        {items.map((step, index) => {
          const isCurrent = step.status === 'In progress';
          const isComplete = step.status === 'Complete';
          return (
            <article className={`journey-step${isCurrent ? ' step-current' : ''}`} key={step.title}>
              <div className={`step-icon${isComplete ? ' step-complete' : ''}${isCurrent ? ' step-in-progress' : ''}`}>
                {isComplete ? <Check size={17} /> : <Icon name={step.icon} size={17} />}
              </div>
              {index < items.length - 1 && <span className={`step-connector${isComplete ? ' connector-complete' : ''}`} />}
              <div className="step-content">
                <div className="step-title-row"><h3>{step.title}</h3><span className={`step-status${isCurrent ? ' status-current' : ''}`}>{step.status}</span></div>
                <p>{step.description}</p>
              </div>
            </article>
          );
        })}
      </div>
      <div className="journey-note"><ShieldCheck size={17} /><span>Every transaction is checked for your security before it’s approved.</span></div>
    </section>
  );
}

export default Journey;
