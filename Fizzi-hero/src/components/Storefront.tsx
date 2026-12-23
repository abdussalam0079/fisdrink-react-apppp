"use client";

import { FormEvent, useEffect, useState } from "react";
import FizziHero from "@/components/FizziHero";

type Flavor = "blackCherry" | "grape" | "lemonLime" | "strawberry" | "watermelon";
type Product = {
  id: string;
  name: string;
  flavor: Flavor;
  flavors?: Flavor[];
  description: string;
  notes: string;
  price: number;
  kind: "can" | "pack";
  badge?: string;
  panel: string;
};
type CartLine = { productId: string; quantity: number };
type Category = "all" | "cans" | "packs";

const labels: Record<Flavor, string> = {
  blackCherry: "/labels/cherry.png",
  grape: "/labels/grape.png",
  lemonLime: "/labels/lemon-lime.png",
  strawberry: "/labels/strawberry.png",
  watermelon: "/labels/watermelon.png",
};

const products: Product[] = [
  { id: "cherry", name: "Black Cherry", flavor: "blackCherry", description: "Deep cherry flavor with a bright, bubbly finish.", notes: "Juicy cherry · Soft sparkle · 25 calories", price: 3.5, kind: "can", badge: "Fan favorite", panel: "#f9e4da" },
  { id: "lemon-lime", name: "Lemon Lime", flavor: "lemonLime", description: "A crisp citrus lift with just the right amount of zing.", notes: "Fresh lemon · Cool lime · 20 calories", price: 3.5, kind: "can", panel: "#eff2d1" },
  { id: "strawberry", name: "Strawberry Lemonade", flavor: "strawberry", description: "Sunny lemonade meets ripe summer berries.", notes: "Sweet strawberry · Tart lemon · 25 calories", price: 3.5, kind: "can", badge: "New flavor", panel: "#fbe4d9" },
  { id: "watermelon", name: "Watermelon", flavor: "watermelon", description: "Refreshing watermelon sweetness for slow afternoons.", notes: "Ripe melon · Clean finish · 25 calories", price: 3.5, kind: "can", panel: "#dcefe1" },
  { id: "grape", name: "Grape", flavor: "grape", description: "Nostalgic grape pop with a sparkling twist.", notes: "Concord grape · Gentle bubbles · 25 calories", price: 3.5, kind: "can", panel: "#e9e0f0" },
  { id: "discovery-pack", name: "The Discovery Pack", flavor: "blackCherry", flavors: ["blackCherry", "lemonLime", "strawberry", "watermelon", "grape"], description: "A little bit of every Fizzi favorite. Your fridge called.", notes: "12 cans · All five flavors · Free shipping", price: 24, kind: "pack", badge: "Best seller", panel: "#f5ecd0" },
  { id: "citrus-pack", name: "Citrus Sunshine Pack", flavor: "lemonLime", flavors: ["lemonLime", "strawberry", "watermelon"], description: "A bright, fruit-forward mix for sunny-day sipping.", notes: "12 cans · 3 bright flavors · Free shipping", price: 24, kind: "pack", panel: "#edf1d0" },
  { id: "cherry-grape-pack", name: "Cherry + Grape Pack", flavor: "grape", flavors: ["blackCherry", "grape"], description: "For the fruit-first folks. Twelve cans, zero wrong turns.", notes: "12 cans · 2 juicy flavors · Free shipping", price: 24, kind: "pack", panel: "#e9e0f0" },
];

const flavorNames: Record<Flavor, string> = {
  blackCherry: "Black Cherry",
  grape: "Grape",
  lemonLime: "Lemon Lime",
  strawberry: "Strawberry Lemonade",
  watermelon: "Watermelon",
};
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

function BagIcon({ size = 18 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M5 8h14l1 13H4L5 8Z" stroke="currentColor" strokeWidth="1.7" /><path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.7" /></svg>;
}

function CloseIcon() {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}

function Can({ flavor, small = false }: { flavor: Flavor; small?: boolean }) {
  return <div className={`soda-can${small ? " soda-can--small" : ""}`}><div className="soda-can__rim" /><img src={labels[flavor]} alt="" /><div className="soda-can__shine" /><div className="soda-can__base" /></div>;
}

function Artwork({ product }: { product: Product }) {
  const flavors = product.flavors ?? [product.flavor];
  return <div className="product-art" style={{ backgroundColor: product.panel }}>
    {product.badge && <span className="product-badge">{product.badge}</span>}
    {product.kind === "pack" ? <div className="pack-art" aria-label={`${product.name} can variety`}>
      {flavors.slice(0, 4).map((flavor, index) => <div className={`pack-art__can pack-art__can--${index}`} key={flavor}><Can flavor={flavor} small /></div>)}
      <span className="pack-art__count">12 cans</span>
    </div> : <div className="single-art"><Can flavor={product.flavor} /></div>}
    <span className="art-caption">FIZZI · GOOD THINGS INSIDE</span>
  </div>;
}

export default function Storefront() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [selected, setSelected] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("fizzi-cart");
      if (saved) {
        const parsed = JSON.parse(saved) as CartLine[];
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      window.localStorage.removeItem("fizzi-cart");
    }
    setCartReady(true);
  }, []);

  useEffect(() => {
    if (cartReady) window.localStorage.setItem("fizzi-cart", JSON.stringify(cart));
  }, [cart, cartReady]);

  const visibleProducts = products.filter((product) => {
    const categoryMatches = category === "all" || (category === "cans" && product.kind === "can") || (category === "packs" && product.kind === "pack");
    return categoryMatches && `${product.name} ${product.description}`.toLowerCase().includes(search.trim().toLowerCase());
  }).sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : products.indexOf(a) - products.indexOf(b));

  const cartItems = cart.map((line) => ({ ...line, product: products.find((item) => item.id === line.productId) }))
    .filter((line): line is CartLine & { product: Product } => Boolean(line.product));
  const itemCount = cartItems.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cartItems.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 24 ? 0 : 4.95;

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id);
      return existing ? current.map((line) => line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line) : [...current, { productId: product.id, quantity: 1 }];
    });
    setSelected(null);
    setCartOpen(true);
  }

  function changeQuantity(productId: string, change: number) {
    setCart((current) => current.map((line) => line.productId === productId ? { ...line, quantity: line.quantity + change } : line).filter((line) => line.quantity > 0));
  }

  function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCart([]);
    setCheckoutOpen(false);
    setCartOpen(false);
    setOrderPlaced(true);
  }

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim()) setSubscribed(true);
  }

  return <div className="storefront">
    <div className="announcement-bar"><span>GOOD MOOD, ON THE HOUSE</span><span>FREE SHIPPING ON ALL 12-PACKS</span><a href="#shop">SHOP THE FIZZ <b>↗</b></a></div>
    <header className="store-header">
      <a href="#top" className="brand-wordmark" aria-label="Fizzi home">fizzi<span>.</span></a>
      <nav className="main-nav" aria-label="Main navigation"><a href="#shop">Shop</a><a href="#story">Our good stuff</a><a href="#newsletter">Say hello</a></nav>
      <button className="header-cart" onClick={() => setCartOpen(true)} aria-label={`Open bag, ${itemCount} items`}><span>Bag</span><BagIcon /><span className="cart-count">{itemCount}</span></button>
    </header>

    <main id="top">
      <FizziHero />

      <section className="ticker" aria-label="Fizzi highlights"><div className="ticker-track">{Array.from({ length: 4 }, (_, index) => <span key={index}>FRUIT-FORWARD FLAVOR <b>✳</b> FEEL-GOOD FIZZ <b>✳</b> A LITTLE LESS SUGAR <b>✳</b> BIG MAIN-CHARACTER ENERGY <b>✳</b></span>)}</div></section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><p className="eyebrow">Pick your happy</p><h2>The good stuff.</h2></div><p className="section-intro">Five flavors, a whole lot of fizz, and no wrong answers.</p></div>
        <div className="shop-controls">
          <div className="category-tabs" role="group" aria-label="Filter products">{(["all", "cans", "packs"] as Category[]).map((item) => <button className={category === item ? "category-tab is-active" : "category-tab"} key={item} onClick={() => setCategory(item)} aria-pressed={category === item}>{item === "all" ? "Everything" : item === "cans" ? "Single cans" : "12-packs"}</button>)}</div>
          <div className="shop-tools"><label className="search-field"><span aria-hidden="true">⌕</span><span className="sr-only">Search flavors</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a flavor" /></label><label className="sort-field"><span className="sr-only">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
        </div>
        {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product) => <article className="product-card" key={product.id}>
          <button className="product-card__view" onClick={() => setSelected(product)} aria-label={`View ${product.name}`}><Artwork product={product} /></button>
          <div className="product-card__details"><div className="product-card__title-row"><div><p className="product-type">{product.kind === "pack" ? "The Fizzi packs" : "Sparkling soda"}</p><h3>{product.name}</h3></div><span className="product-price">{money(product.price)}</span></div>
            <p className="product-card__desc">{product.description}</p><div className="product-card__actions"><button className="button button--outline" onClick={() => setSelected(product)}>Quick view</button><button className="button button--add" onClick={() => addToCart(product)}><BagIcon size={16} /> Add to bag</button></div>
          </div>
        </article>)}</div> : <div className="empty-results"><p>No fizz found for “{search}”.</p><button onClick={() => { setSearch(""); setCategory("all"); }}>Show all flavors</button></div>}
        <p className="shop-footnote">All prices in USD. Single cans ship in a five-can mix; 12-packs ship free.</p>
      </section>

      <section className="story-section" id="story">
        <div className="story-stamp">A little<br />more <span>life</span><br />in every sip.</div>
        <div className="story-copy"><p className="eyebrow">Good ingredients. Good intentions.</p><h2>All sparkle.<br /><em>No weird stuff.</em></h2><p>We made Fizzi for the everyday in-between. Real fruit flavors, crisp bubbles, and a shorter ingredient list that lets the good stuff shine.</p><a href="#shop" className="text-link">Get to know your new favorite <span>↗</span></a></div>
        <div className="story-facts"><div><strong>5</strong><span>bright, fruit-forward flavors</span></div><div><strong>25</strong><span>calories or less per can</span></div><div><strong>0</strong><span>artificial colors or flavors</span></div><div className="story-doodle">Sip happy<br /><span>feel good</span></div></div>
      </section>

      <section className="newsletter-section" id="newsletter"><div className="newsletter-copy"><p className="eyebrow">A nice little inbox treat</p><h2>Good things<br />are bubbling up.</h2></div><div className="newsletter-form-wrap"><p>New flavors, good news, and the occasional excuse to take five. We’ll keep it sweet.</p>{subscribed ? <p className="subscribe-success" role="status">You’re on the list. Keep an eye on your inbox.</p> : <form className="newsletter-form" onSubmit={subscribe}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" required /><button type="submit">Join us <span>↗</span></button></form>}<small>By subscribing, you agree to receive the occasional Fizzi email. Unsubscribe anytime.</small></div></section>
    </main>

    <footer className="store-footer"><div className="footer-top"><a href="#top" className="brand-wordmark" aria-label="Fizzi home">fizzi<span>.</span></a><p>Here’s to feeling good<br />about the little things.</p><div className="footer-links"><a href="#shop">Shop all</a><a href="#story">Our good stuff</a><a href="#newsletter">Contact</a></div><a className="back-to-top" href="#top" aria-label="Back to top">↑</a></div><div className="footer-bottom"><span>© 2026 Fizzi Soda Co.</span><span>Made for good days, wherever you find them.</span><span>Privacy · Terms</span></div></footer>

    {cartOpen && <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <div className="drawer-heading"><div><p className="eyebrow">Your good stuff</p><h2 id="cart-title">Your bag <span>({itemCount})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><CloseIcon /></button></div>
      {cartItems.length ? <><div className="shipping-meter"><p>{subtotal >= 24 ? "You unlocked free shipping!" : `You’re ${money(24 - subtotal)} away from free shipping.`}</p><div><span style={{ width: `${Math.min(subtotal / 24 * 100, 100)}%` }} /></div></div><div className="cart-lines">{cartItems.map(({ product, quantity }) => <div className="cart-line" key={product.id}><div className="cart-line__art" style={{ backgroundColor: product.panel }}><Can flavor={product.flavor} small /></div><div className="cart-line__info"><p className="product-type">{product.kind === "pack" ? "12-can variety" : "12 fl oz can"}</p><h3>{product.name}</h3><div className="quantity-control"><button onClick={() => changeQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`}>−</button><span>{quantity}</span><button onClick={() => changeQuantity(product.id, 1)} aria-label={`Add one ${product.name}`}>+</button></div></div><strong>{money(product.price * quantity)}</strong></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Shipping</span><strong>{shipping === 0 ? "Free" : money(shipping)}</strong></div><p>Taxes calculated at checkout.</p><button className="button button--dark checkout-button" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continue to checkout <span>→</span></button><button className="continue-shopping" onClick={() => setCartOpen(false)}>Keep browsing</button></div></> : <div className="empty-cart"><div className="empty-cart__icon"><BagIcon size={26} /></div><h3>Your bag is taking a breather.</h3><p>Let’s find it something bubbly.</p><button className="button button--dark" onClick={() => setCartOpen(false)}>Shop the flavors</button></div>}
    </aside></div>}

    {selected && <div className="overlay overlay--center" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title"><button className="icon-button modal-close" onClick={() => setSelected(null)} aria-label="Close product details"><CloseIcon /></button><Artwork product={selected} /><div className="product-modal__info"><p className="eyebrow">{selected.kind === "pack" ? "The Fizzi packs" : "Sparkling soda · 12 fl oz"}</p><h2 id="product-modal-title">{selected.name}</h2><p>{selected.description}</p><div className="modal-flavor-notes"><span>THE VIBE</span><strong>{selected.notes}</strong></div>{selected.flavors && <p className="modal-includes">Includes: {selected.flavors.map((flavor) => flavorNames[flavor]).join(", ")}</p>}<div className="modal-add-row"><strong>{money(selected.price)}</strong><button className="button button--dark" onClick={() => addToCart(selected)}><BagIcon size={16} /> Add to bag</button></div><small>Free shipping on all 12-packs. Single cans ship in a five-can mix.</small></div></section></div>}

    {checkoutOpen && <div className="overlay overlay--center" onMouseDown={(event) => event.target === event.currentTarget && setCheckoutOpen(false)}><section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title"><button className="icon-button modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout"><CloseIcon /></button><div className="checkout-heading"><p className="eyebrow">One last little thing</p><h2 id="checkout-title">Checkout</h2><p>This is a demo checkout. No payment will be collected.</p></div><form onSubmit={placeOrder} className="checkout-form"><h3>Contact</h3><label>Email address<input type="email" name="email" autoComplete="email" required placeholder="you@example.com" /></label><h3>Shipping address</h3><div className="form-two-col"><label>First name<input name="firstName" autoComplete="given-name" required /></label><label>Last name<input name="lastName" autoComplete="family-name" required /></label></div><label>Address<input name="address" autoComplete="street-address" required /></label><div className="form-two-col"><label>City<input name="city" autoComplete="address-level2" required /></label><label>ZIP code<input name="zip" autoComplete="postal-code" required /></label></div><div className="checkout-total"><span>Order total</span><strong>{money(subtotal + shipping)}</strong></div><button className="button button--dark checkout-button" type="submit">Place demo order <span>→</span></button></form></section></div>}

    {orderPlaced && <div className="overlay overlay--center" onMouseDown={(event) => event.target === event.currentTarget && setOrderPlaced(false)}><section className="order-success" role="dialog" aria-modal="true" aria-labelledby="order-success-title"><div className="success-sparkle">✳</div><p className="eyebrow">Demo order confirmed</p><h2 id="order-success-title">That’s the good stuff.</h2><p>Your demo order is in. Thanks for making room for a little fizz.</p><button className="button button--dark" onClick={() => setOrderPlaced(false)}>Back to the shop</button></section></div>}
  </div>;
}