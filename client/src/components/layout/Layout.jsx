import { Menu, Pizza, Search, ShoppingBag, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

export default function Layout({ children }) {
  const [open, setOpen] = useState(false); const { cart, user } = useStore();
  const links = [['/','Home'],['/menu','Menu'],['/builder','Build'],['/offers','Offers'],['/about','Our Story'],['/contact','Contact']];
  return <div className="app-shell">
    <header className="navbar"><Link className="brand" to="/"><span><Pizza size={25}/></span><b>CrustCraft</b></Link>
      <nav className={open ? 'nav-links open' : 'nav-links'}>{links.map(([to,label]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}</nav>
      <div className="nav-actions"><Link aria-label="Search menu" to="/menu"><Search size={20}/></Link><Link aria-label="Account" to={user ? '/dashboard' : '/login'}><User size={20}/></Link><Link className="cart-link" aria-label="Cart" to="/cart"><ShoppingBag size={20}/>{cart.length > 0 && <i>{cart.reduce((sum,item)=>sum+item.quantity,0)}</i>}</Link><button className="menu-toggle" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button></div>
    </header>
    <main>{children}</main>
    <footer className="footer"><div><Link className="brand light" to="/"><span><Pizza/></span><b>CrustCraft</b></Link><p>Crafted fresh. Delivered fast. Every slice is made with character.</p></div><div><h4>Explore</h4><Link to="/menu">Signature menu</Link><Link to="/builder">Build your own</Link><Link to="/about">Our kitchen</Link></div><div><h4>Visit</h4><p>12 Artisan Lane, Pulivendula</p><p>Mon–Sun · 11 AM–1 AM</p><p>+91 6281875741</p></div><div><h4>Newsletter</h4><p>Fresh drops and members-only offers.</p><form onSubmit={(event)=>event.preventDefault()}><input aria-label="Email address" placeholder="you@email.com"/><button>Join</button></form></div><small>© 2026 CrustCraft. Made with fire, flour and heart.</small></footer>
  </div>;
}
