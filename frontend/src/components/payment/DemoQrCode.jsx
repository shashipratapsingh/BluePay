function isFinderCell(x, y, originX, originY) {
  const localX = x - originX;
  const localY = y - originY;
  if (localX < 0 || localX > 6 || localY < 0 || localY > 6) return null;
  return localX === 0 || localX === 6 || localY === 0 || localY === 6
    || (localX >= 2 && localX <= 4 && localY >= 2 && localY <= 4);
}

function DemoQrCode({ seed }) {
  const cells = Array.from({ length: 21 * 21 }, (_, index) => {
    const x = index % 21;
    const y = Math.floor(index / 21);
    const finderCell = isFinderCell(x, y, 0, 0)
      ?? isFinderCell(x, y, 14, 0)
      ?? isFinderCell(x, y, 0, 14);
    const seededValue = (x * 17 + y * 31 + seed.length * 13 + seed.charCodeAt(0)) % 7;
    return finderCell ?? (seededValue < 3);
  });

  return (
    <div className="qr-grid" role="img" aria-label="Demo QR preview, not scannable">
      {cells.map((isDark, index) => <span className={isDark ? 'qr-cell qr-cell-dark' : 'qr-cell'} key={index} />)}
    </div>
  );
}

export default DemoQrCode;
