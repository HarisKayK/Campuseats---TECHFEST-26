// Pagination dots under a list (same idea as the carousel dots in the design).
export default function Dots({ count, index, onChange }) {
  if (count < 2) return null;
  return (
    <div className="dots" role="tablist" aria-label="Pages">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i} type="button" role="tab" aria-selected={i === index} aria-label={`Page ${i + 1}`}
          className={i === index ? 'active' : ''} onClick={() => onChange(i)}
        />
      ))}
    </div>
  );
}
