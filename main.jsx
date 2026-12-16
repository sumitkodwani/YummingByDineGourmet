import React, {useEffect, useMemo, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {HashRouter, Link, NavLink, Route, Routes, useLocation, useNavigate, useParams} from 'react-router-dom'
import {ArrowLeft, ArrowRight, ChevronRight, Flame, LockKeyhole, LogOut, Pencil, Plus, Search, SlidersHorizontal, Utensils, X} from 'lucide-react'
import {categories, seedProducts} from './menu'
import {hasSupabase, supabase} from './supabase'
import './style.css'

const money = n => `₹${Number(n).toLocaleString('en-IN')}`
const catFor = slug => categories.find(c=>c.slug===slug)
function useMenu(){
  const [items,setItems]=useState(seedProducts)
  const [loading,setLoading]=useState(false)
  useEffect(()=>{
    if(!hasSupabase) return
    setLoading(true)
    supabase.from('products').select('*').order('sort_order').then(({data,error})=>{
      if(!error && data?.length) setItems(data)
      setLoading(false)
    })
    const channel=supabase.channel('public-products').on('postgres_changes',{event:'*',schema:'public',table:'products'},()=>{
      supabase.from('products').select('*').order('sort_order').then(({data})=>{if(data?.length)setItems(data)})
    }).subscribe()
    return ()=>supabase.removeChannel(channel)
  },[])
  return {items,setItems,loading}
}
function Header(){
  return <header className="topbar">
    <Link to="/" className="brand"><img src="./yumming-logo.jpg" alt="Yumming logo"/><span>YUMMING</span></Link>
    <nav><NavLink to="/">Home</NavLink><a href="#/menu/burgers">Menu</a><a href="#/menu/dips">House dips</a></nav>
    <a className="header-cta" href="https://thedinegourmet.com/menu" target="_blank" rel="noreferrer">Explore <ArrowRight size={15}/></a>
  </header>
}
function Footer(){return <footer><div className="footer-brand">YUMMING<span>BY DINE GOURMET</span></div><p>Good food. Great mood. Every single time.</p><small>© {new Date().getFullYear()} Yumming. All rights reserved.</small></footer>}
function CategoryTile({cat,index}){
  const motifs=['🍔','🌯','🥪','🍟','🥣','🍗','🍹','🥤']
  return <Link to={`/menu/${cat.slug}`} className={`category-tile tile-${index%4}`}>
    <div className="tile-top"><span>0{index+1} / CATEGORY</span><ArrowUpRight/></div>
    <div className="tile-art"><span>{motifs[index]}</span><i>{cat.name.toUpperCase()}</i></div>
    <div className="tile-bottom"><div><h3>{cat.name}</h3><p>{cat.eyebrow}</p></div><span className="circle-arrow"><ArrowRight size={18}/></span></div>
  </Link>
}
function ArrowUpRight(){return <ArrowRight className="diagonal" size={18}/>}
function Home(){
  return <><Header/><main>
    <section className="hero">
      <div className="hero-noise"></div>
      <div className="hero-copy"><div className="kicker"><span></span> THE YUMMING MENU <span></span></div>
        <h1>STACKED HIGH.<br/><em>SAUCED RIGHT.</em></h1>
        <p>Big cravings deserve bold flavours. Find your next favourite, made fresh and served with a little extra attitude.</p>
        <Link className="red-button" to="/menu/burgers">Explore the menu <ArrowRight size={17}/></Link>
      </div>
      <a className="hero-mark" href="#categories" aria-label="Explore Yumming food categories"><img src="./yumming-logo.jpg" alt="Yumming flame logo"/><span>TAP THE LOGO TO EXPLORE.</span></a>
      <div className="hero-foot"><span>BURGERS · WRAPS · MORE</span><span>VADODARA / INDIA</span></div>
    </section>
    <section className="categories-section" id="categories">
      <div className="section-heading"><div><span className="eyebrow">FIND YOUR FLAVOUR</span><h2>WHAT ARE YOU<br/><em>CRAVING TODAY?</em></h2></div><p>From first bite to last dip,<br/>there's something worth coming back for.</p></div>
      <div className="category-grid">{categories.map((c,i)=><CategoryTile key={c.slug} cat={c} index={i}/>)}</div>
    </section>
    <section className="closing-strip"><Flame/><div><span>MADE WITH CRAVING IN MIND</span><h2>GOOD FOOD. <em>GREAT MOOD.</em></h2></div><Link to="/menu/burgers">See the menu <ArrowRight size={16}/></Link></section>
  </main><Footer/></>
}
function ProductCard({item}){
  const [expanded,setExpanded]=useState(false)
  return <article className={`product-card ${!item.available?'unavailable':''}`}>
    <div className="product-topline"><span className={`diet-dot ${item.diet}`}>{item.diet==='veg'?'V':item.diet==='egg'?'E':'N'}</span><span className="product-code">YUMMING / MENU</span></div>
    <div className="product-title-row"><h3>{item.name}</h3><span className="price">{money(item.price)}</span></div>
    <p className="product-description">{item.description}</p>
    <div className="product-bottom"><span className="crafted">A LITTLE BOLD. A LOT DELICIOUS.</span><span className={`availability ${item.available?'':'off'}`}>{item.available?'AVAILABLE':'SOLD OUT'}</span></div>
  </article>
}
function CategoryPage({items,loading}){
  const {slug}=useParams(), cat=catFor(slug), [filter,setFilter]=useState('all'), [query,setQuery]=useState('')
  const list=useMemo(()=>items.filter(p=>p.category===slug && (filter==='all'||p.diet===filter) && `${p.name} ${p.description}`.toLowerCase().includes(query.toLowerCase())),[items,slug,filter,query])
  if(!cat)return <><Header/><main className="not-found"><h1>THAT FLAVOUR ISN'T ON THE MENU.</h1><Link to="/">Back home</Link></main><Footer/></>
  return <><Header/><main className="menu-page">
    <Link to="/" className="back-link"><ArrowLeft size={15}/> ALL CATEGORIES</Link>
    <div className="menu-hero"><div><span className="eyebrow">YUMMING MENU / {String(categories.findIndex(c=>c.slug===slug)+1).padStart(2,'0')}</span><h1>{cat.name.toUpperCase()}<em>.</em></h1><p>{cat.description}</p></div><div className="menu-stamp">Y<br/><span>✦</span><br/>M</div></div>
    <div className="menu-toolbar"><div className="filter-pills">{[['all','All'],['veg','Veg'],['non-veg','Non-veg'],['egg','Egg']].map(([v,l])=><button key={v} className={filter===v?'active':''} onClick={()=>setFilter(v)}>{l}</button>)}</div><label className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a favourite"/></label></div>
    <div className="result-count">{loading?'SYNCING MENU…':`${list.length} ITEMS / ${cat.name.toUpperCase()}`}</div>
    {list.length?<div className="products-grid">{list.map(p=><ProductCard key={p.id} item={p}/>)}</div>:<div className="empty-state">No items match this filter. Try another flavour.</div>}
    <div className="menu-endnote"><span>YUMMING · DINE GOURMET</span><span>STACKED HIGH. SAUCED RIGHT.</span></div>
  </main><Footer/></>
}
function Admin(){
  const {items,setItems}=useMenu(), [session,setSession]=useState(null), [email,setEmail]=useState(''), [password,setPassword]=useState(''), [msg,setMsg]=useState(''), [busy,setBusy]=useState(false), [editing,setEditing]=useState(null)
  useEffect(()=>{if(!hasSupabase)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe()},[])
  const save=async()=>{
    if(!hasSupabase||!editing)return
    setBusy(true);setMsg('')
    const payload={name:editing.name,description:editing.description,price:Number(editing.price),category:editing.category,diet:editing.diet,available:editing.available,sort_order:Number(editing.sort_order||0)}
    const result=editing.id?await supabase.from('products').update(payload).eq('id',editing.id):await supabase.from('products').insert(payload)
    setBusy(false)
    if(result.error){setMsg(result.error.message);return}
    const {data}=await supabase.from('products').select('*').order('sort_order');setItems(data||[]);setEditing(null);setMsg('Menu item saved.')
  }
  const remove=async id=>{if(!confirm('Delete this menu item?'))return;const {error}=await supabase.from('products').delete().eq('id',id);if(error){setMsg(error.message);return}setItems(items.filter(p=>p.id!==id));setMsg('Item deleted.')}
  if(!hasSupabase)return <><Header/><main className="admin-page"><h1>MENU CONTROL</h1><p>Connect Supabase to enable the central menu editor. Follow the setup steps in README.md.</p><Link to="/">Back to website</Link></main><Footer/></>
  if(!session)return <><Header/><main className="admin-page"><div className="admin-login"><LockKeyhole/><span className="eyebrow">PRIVATE ACCESS</span><h1>MENU CONTROL</h1><p>Sign in with your authorised admin account.</p><form onSubmit={async e=>{e.preventDefault();setBusy(true);const {error}=await supabase.auth.signInWithPassword({email,password});setBusy(false);setMsg(error?.message||'')}}><input type="email" placeholder="Admin email" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="red-button" disabled={busy}>{busy?'SIGNING IN…':'SIGN IN'}</button></form>{msg&&<p className="admin-message">{msg}</p>}</div></main><Footer/></>
  return <><Header/><main className="admin-page"><div className="admin-heading"><div><span className="eyebrow">CENTRAL MENU MANAGEMENT</span><h1>MENU CONTROL</h1></div><button className="outline-button" onClick={()=>supabase.auth.signOut()}><LogOut size={15}/> Sign out</button></div>
    <div className="admin-actions"><p>Changes saved here update the public menu for every visitor.</p><button className="red-button" onClick={()=>setEditing({name:'',description:'',price:0,category:'burgers',diet:'veg',available:true,sort_order:items.length+1})}><Plus size={16}/> Add item</button></div>
    {msg&&<p className="admin-message">{msg}</p>}
    <div className="admin-list">{items.map(p=><div className="admin-row" key={p.id}><div><strong>{p.name}</strong><small>{catFor(p.category)?.name||p.category} · {money(p.price)} · {p.available?'Available':'Sold out'}</small></div><div><button onClick={()=>setEditing({...p})}><Pencil size={15}/></button><button onClick={()=>remove(p.id)}><X size={15}/></button></div></div>)}</div>
    {editing&&<div className="modal-backdrop"><div className="edit-modal"><button className="modal-close" onClick={()=>setEditing(null)}><X/></button><span className="eyebrow">EDIT MENU DATA</span><h2>{editing.id?'UPDATE ITEM':'NEW ITEM'}</h2><form onSubmit={e=>{e.preventDefault();save()}}>
      <label>Item name<input value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})} required/></label>
      <label>Description<textarea value={editing.description} onChange={e=>setEditing({...editing,description:e.target.value})} required/></label>
      <div className="form-two"><label>Price (₹)<input type="number" min="0" value={editing.price} onChange={e=>setEditing({...editing,price:e.target.value})} required/></label><label>Category<select value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value})}>{categories.map(c=><option value={c.slug}>{c.name}</option>)}</select></label></div>
      <div className="form-two"><label>Food type<select value={editing.diet} onChange={e=>setEditing({...editing,diet:e.target.value})}><option value="veg">Veg</option><option value="non-veg">Non-veg</option><option value="egg">Egg</option></select></label><label>Sort order<input type="number" value={editing.sort_order||0} onChange={e=>setEditing({...editing,sort_order:e.target.value})}/></label></div>
      <label className="check-label"><input type="checkbox" checked={editing.available} onChange={e=>setEditing({...editing,available:e.target.checked})}/> Available for display</label>
      <button className="red-button" disabled={busy}>{busy?'SAVING…':'SAVE MENU ITEM'}</button>
    </form></div></div>}
  </main><Footer/></>
}
function App(){
  const {items,loading}=useMenu()
  return <Routes><Route path="/" element={<Home/>}/><Route path="/menu/:slug" element={<CategoryPage items={items} loading={loading}/>}/><Route path="/admin" element={<Admin/>}/><Route path="*" element={<Home/>}/></Routes>
}
createRoot(document.getElementById('root')).render(<React.StrictMode><HashRouter><App/></HashRouter></React.StrictMode>)
