import { pkr } from '../utils.js';

// Round photo on top, name, category, price pill + whatever action button the page passes in.
export default function DishCard({ item, children }) {
  return (
    <article className={`dish ${item.available ? '' : 'soldout'}`}>
      <div className="dish-img"><img src={item.imageUrl} alt={item.name} width="256" height="256" loading="lazy" /></div>
      {!item.available && <span className="tag">Sold out</span>}
      <h3>{item.name}</h3>
      <p className="muted small">{item.category}</p>
      <div className="dish-foot">
        <span className="price-pill mono">{pkr(item.price)}</span>
        {children}
      </div>
    </article>
  );
}
