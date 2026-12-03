import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function NotFoundPage() {
  return (
    <section className="panel not-found-page">
      <p className="eyebrow">404 · PAGE NOT FOUND</p>
      <h1 className="not-found-title">We can’t find that page<span>.</span></h1>
      <p className="welcome-subtitle">The page may have moved, or the address may be incorrect.</p>
      <Link className="button-primary" to="/"><ArrowLeft size={15} /> Return to overview</Link>
    </section>
  );
}

export default NotFoundPage;
