import { Heart, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import OptimizedImage from './OptimizedImage';

export default function PizzaCard({ pizza }) { const { addToCart, favorites, toggleFavorite } = useStore(); return <article className="pizza-card">
  <div className="pizza-image"><Link to={`/pizza/${pizza.id}`}><OptimizedImage src={pizza.image} alt={`${pizza.name} topped with fresh premium ingredients`} width="100%" height="100%" /></Link><button className={favorites.includes(pizza.id) ? 'favorite active' : 'favorite'} onClick={()=>toggleFavorite(pizza.id)} aria-label="Toggle favorite"><Heart size={18}/></button><span className={`diet ${pizza.category === 'Vegetarian' ? 'veg' : 'nonveg'}`}>{pizza.category === 'Vegetarian' ? 'VEG' : 'NON-VEG'}</span></div>
  <div className="pizza-info"><div className="rating"><Star size={14} fill="currentColor"/> {pizza.rating} <span>({pizza.reviews})</span></div><Link to={`/pizza/${pizza.id}`}><h3>{pizza.name}</h3></Link><p>{pizza.description}</p><div className="card-bottom"><div><small>From</small><strong>₹{pizza.discountPrice || pizza.price}</strong></div><button className="icon-button" onClick={()=>addToCart(pizza)}><Plus/> Add</button></div></div>
</article>; }
