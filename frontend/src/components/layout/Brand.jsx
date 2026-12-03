import { Link } from 'react-router-dom';

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Horizon home">
      <span className="brand-mark"><span /></span>
      <span>horizon<span className="brand-period">.</span></span>
    </Link>
  );
}

export default Brand;
