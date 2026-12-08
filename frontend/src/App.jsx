import { useEffect, useState } from 'react'
import { Link, Routes, Route, NavLink } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import { Wine, MapPin, Route as RouteIcon, CalendarDays, Menu, X, Compass, ArrowRight, LockKeyhole, LogOut, Navigation, ExternalLink } from 'lucide-react'
import api, { backendOrigin } from './api'

function Header() {
  const [open,setOpen] = useState(false)
  const links = [['Inicio','/'],['Descubre','/descubre'],['Viñas','/vinas'],['Mapa','/mapa'],['Rutas','/rutas'],['Agenda','/agenda'],['Encuesta','/encuesta']]
  return <header className="header"><Link to="/" className="brand"><span className="brand-mark"><Wine size={23}/></span><span>VIVE CASABLANCA<small>VALLE & EXPERIENCIAS</small></span></Link>
    <button className="menu-btn" onClick={()=>setOpen(!open)} aria-label="Abrir menú">{open?<X/>:<Menu/>}</button>
    <nav className={open?'nav open':'nav'}>{links.map(([t,p])=><NavLink key={p} to={p} onClick={()=>setOpen(false)}>{t}</NavLink>)}<Link className="nav-admin" to="/acceso"><LockKeyhole size={15}/> Oficina de turismo</Link></nav>
  </header>
}
function Footer(){return <footer><div><b>VIVE CASABLANCA</b><p>Descubre el valle, su patrimonio y sus experiencias.</p></div><span>Plataforma turística · Proyecto académico</span></footer>}
function Home(){
 return <><section className="hero"><div className="hero-shade"></div><div className="hero-content"><span className="eyebrow">REGIÓN DE VALPARAÍSO · CHILE</span><h1>Un valle de<br/><em>experiencias</em></h1><p>Viñas, cultura, gastronomía y paisajes que invitan a descubrir Casablanca.</p><Link className="button light" to="/descubre">Explorar Casablanca <ArrowRight size={17}/></Link></div><div className="hero-note">DESCUBRE · RECORRE · DISFRUTA</div></section>
 <section className="intro section"><div><span className="eyebrow dark">BIENVENIDOS</span><h2>La esencia del valle<br/>está por descubrirse.</h2></div><p>Encuentra en un solo lugar información para planificar tu visita: atractivos turísticos, experiencias, rutas autoguiadas y actividades de la comuna.</p></section>
 <section className="feature-grid"><Feature icon={<Compass/>} title="Descubre" text="Explora viñas, gastronomía, patrimonio y naturaleza." to="/descubre"/><Feature icon={<MapPin/>} title="Ubícate" text="Encuentra los atractivos en nuestro mapa interactivo." to="/mapa"/><Feature icon={<RouteIcon/>} title="Recorre" text="Sigue rutas autoguiadas a tu propio ritmo." to="/rutas"/></section>
 <section className="quote"><span>EL VALLE TE ESPERA</span><h2>Tu próxima historia<br/>comienza en Casablanca.</h2><Link to="/mapa" className="button outline">Ver mapa <ArrowRight size={17}/></Link></section></>
}
function Feature({icon,title,text,to}){return <Link className="feature" to={to}><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{text}</p><span>Conocer más <ArrowRight size={15}/></span></Link>}
function directionsUrl(title,address,customUrl){
  if(customUrl)return customUrl
  const query=[title,address,'Casablanca'].filter(Boolean).join(', ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
function mediaUrl(path){
  return path ? new URL(path, `${backendOrigin}/`).href : ''
}
function Catalog({vineyardsOnly=false}){
 const [items,setItems]=useState([]),[cats,setCats]=useState([]),[filter,setFilter]=useState('Todas'),[loading,setLoading]=useState(true),[loadError,setLoadError]=useState('')
 useEffect(()=>{Promise.all([api.get('/atractivos/'),api.get('/categorias/')]).then(([a,c])=>{setItems(a.data);setCats(c.data)}).catch(()=>setLoadError('No fue posible cargar el contenido desde Django. Verifica que el backend esté funcionando e inténtalo nuevamente.')).finally(()=>setLoading(false))},[])
 const allCategories=[...new Set([...cats.map(c=>c.nombre),...items.map(i=>i.categoria_nombre).filter(Boolean)])]
 const categories=['Todas',...allCategories]
 const shown=items.filter(x=>vineyardsOnly?/viñ|enotur/i.test(x.categoria_nombre||''):filter==='Todas'||x.categoria_nombre===filter)
 return <Page title={vineyardsOnly?'Viñas de Casablanca':'Descubre Casablanca'} subtitle={vineyardsOnly?'Explora viñas y experiencias enoturísticas del valle.':'Encuentra lugares y experiencias para tu próxima visita.'}>{!vineyardsOnly&&<div className="filters">{categories.map(c=><button className={filter===c?'chip active':'chip'} onClick={()=>setFilter(c)} key={c}>{c}</button>)}</div>}{loading&&<p className="muted">Conectando con el catálogo…</p>}{loadError&&<p role="alert" className="notice error">{loadError}</p>}<div className="cards">{shown.map(x=><article className="place-card" key={x.id}><div className="place-image">{(x.imagen||x.imagen_url)?<img className="place-photo" src={x.imagen?mediaUrl(x.imagen):x.imagen_url} alt={x.titulo} loading="lazy"/>:<div className="image-placeholder"><Wine size={35}/></div>}<span>{x.categoria_nombre||'Experiencia'}</span></div><div className="place-body"><h3>{x.titulo}</h3><p>{x.descripcion}</p><small><MapPin size={14}/> {x.direccion||'Casablanca, Chile'}</small><a className="text-link" href={directionsUrl(x.titulo,x.direccion,x.como_llegar_url)} target="_blank" rel="noreferrer"><Navigation size={14}/> Cómo llegar</a>{x.sitio_web&&<a className="text-link" href={x.sitio_web} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Página web</a>}</div></article>)}</div>{!loading&&!loadError&&!shown.length&&<p>{vineyardsOnly?'Aún no hay viñas publicadas.':'No hay atractivos publicados todavía.'}</p>}</Page>
}
function MapPage(){
 const [items,setItems]=useState([]),[loadError,setLoadError]=useState('')
 useEffect(()=>{api.get('/atractivos/').then(r=>setItems(r.data)).catch(()=>setLoadError('No fue posible cargar el mapa desde Django. Verifica que el backend esté funcionando.'))},[])
 const valid=items.filter(x=>x.latitud&&x.longitud)
 return <Page title="Mapa turístico" subtitle="Ubica los atractivos y planifica tu recorrido por Casablanca.">{loadError&&<p role="alert" className="notice error">{loadError}</p>}{!loadError&&items.length>0&&valid.length===0&&<p className="notice">Hay atractivos publicados, pero aún no tienen coordenadas para mostrarlos en el mapa.</p>}{!loadError&&items.length===0&&<p className="empty">No hay atractivos publicados todavía.</p>}<div className="map-wrap"><MapContainer center={[-33.31,-71.42]} zoom={12} scrollWheelZoom={true} style={{height:'520px',width:'100%'}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{valid.map(x=><Marker key={x.id} position={[Number(x.latitud),Number(x.longitud)]}><Popup><b>{x.titulo}</b><br/>{x.descripcion}<br/><a href={directionsUrl(x.titulo,x.direccion,x.como_llegar_url)} target="_blank" rel="noreferrer">Cómo llegar</a>{x.sitio_web&&<><br/><a href={x.sitio_web} target="_blank" rel="noreferrer">Página web</a></>}</Popup></Marker>)}</MapContainer></div><p className="map-note">Confirma direcciones y coordenadas antes de iniciar tu viaje.</p></Page>
}
function RoutesPage(){
 const [routes,setRoutes]=useState([]),[language,setLanguage]=useState('es'),[loadError,setLoadError]=useState('')
 useEffect(()=>{api.get('/rutas/').then(r=>setRoutes(r.data)).catch(()=>setLoadError('No fue posible cargar las rutas desde Django. Verifica que el backend esté funcionando.'))},[])
 const english=language==='en'
 return <Page title={english?'Self-guided routes':'Rutas autoguiadas'} subtitle={english?'Explore Casablanca at your own pace.':'Recorre Casablanca a tu ritmo y conoce sus principales hitos.'}><div className="language-toggle" aria-label="Route language"><button type="button" className={language==='es'?'chip active':'chip'} onClick={()=>setLanguage('es')}>Español</button><button type="button" className={language==='en'?'chip active':'chip'} onClick={()=>setLanguage('en')}>English</button></div>{loadError&&<p role="alert" className="notice error">{loadError}</p>}<div className="route-list">{routes.length?routes.map(r=><article className="route-card" key={r.id}><span className="eyebrow dark">{english?'SELF-GUIDED ITINERARY':'RECORRIDO AUTOGUIADO'}</span><h2>{english&&r.nombre_en?r.nombre_en:r.nombre}</h2><p>{english&&r.descripcion_en?r.descripcion_en:r.descripcion}</p><small><RouteIcon size={15}/> {r.duracion_minutos} {english?'minutes':'minutos'} · {r.puntos?.length||0} {english?'stops':'hitos'}</small>{r.puntos?.length>0&&<RouteGuide points={r.puntos} english={english}/>}</article>):!loadError&&<article className="route-card"><span className="eyebrow dark">{english?'COMING SOON':'PRÓXIMAMENTE'}</span><h2>{english?'Routes are being prepared':'Estamos preparando los recorridos'}</h2><p>{english?'Published routes will appear here with directions and map links.':'Las rutas publicadas aparecerán aquí con indicaciones y enlaces al mapa.'}</p><small>{english?'Please check back soon.':'Vuelve pronto para descubrir Casablanca.'}</small></article>}</div><p className="map-note">{english?'Demo locations may be approximate. Confirm each stop before travelling.':'Algunas ubicaciones de demostración pueden ser referenciales. Confirma los hitos antes de iniciar el recorrido.'}</p></Page>
}
function RouteGuide({points,english}){
 const valid=points.filter(p=>p.atractivo_latitud&&p.atractivo_longitud)
 const pointName=point=>english?(point.nombre_hito_en||point.atractivo_titulo):(point.nombre_hito||point.atractivo_titulo)
 return <div className="route-guide">{valid.length>0&&<div className="route-map"><MapContainer center={[Number(valid[0].atractivo_latitud),Number(valid[0].atractivo_longitud)]} zoom={13} scrollWheelZoom={false} style={{height:'320px',width:'100%'}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{valid.length>1&&<Polyline positions={valid.map(p=>[Number(p.atractivo_latitud),Number(p.atractivo_longitud)])} color="#7c354b"/>}{valid.map((point,index)=><Marker key={point.id} position={[Number(point.atractivo_latitud),Number(point.atractivo_longitud)]}><Popup>{index+1}. {pointName(point)}</Popup></Marker>)}</MapContainer></div>}<ol className="route-steps">{points.map(point=><li key={point.id}><div><strong>{pointName(point)}</strong><p>{english?(point.instrucciones_en||'Open the map link for directions to this stop.'): (point.instrucciones||'Abre el mapa para consultar cómo llegar a este hito.')}</p><small>{point.atractivo_direccion}</small></div><a className="text-link" href={directionsUrl(point.atractivo_titulo,point.atractivo_direccion,point.atractivo_como_llegar_url)} target="_blank" rel="noreferrer"><Navigation size={14}/>{english?'Navigate':'Cómo llegar'}</a></li>)}</ol></div>
}
const seasons=[['verano','Verano'],['otoño','Otoño'],['invierno','Invierno'],['primavera','Primavera'],['todo_ano','Todo el año']]
function SeasonalEvents(){
 const [season,setSeason]=useState('todas'),[events,setEvents]=useState([]),[loading,setLoading]=useState(true),[loadError,setLoadError]=useState('')
 useEffect(()=>{setLoading(true);setLoadError('');api.get('/eventos/',{params:season==='todas'?{}:{temporada:season}}).then(r=>setEvents(r.data)).catch(()=>setLoadError('No fue posible cargar los eventos desde Django. Verifica que el backend esté funcionando.')).finally(()=>setLoading(false))},[season])
 return <Page title="Agenda de actividades" subtitle="Actividades y eventos para disfrutar el valle. Filtra por estación del año."><div className="filters season-filters"><button className={season==='todas'?'chip active':'chip'} onClick={()=>setSeason('todas')}>Todas</button>{seasons.map(([key,label])=><button className={season===key?'chip active':'chip'} key={key} onClick={()=>setSeason(key)}>{label}</button>)}</div>{loadError&&<p role="alert" className="notice error">{loadError}</p>}<div className="event-list">{loading?<p className="empty">Cargando actividades…</p>:events.length?events.map(e=><article className="event" key={e.id}>{e.imagen&&<img className="event-image" src={mediaUrl(e.imagen)} alt={e.titulo} loading="lazy"/>}<CalendarDays/><div><span className="event-season">{seasons.find(([key])=>key===e.temporada)?.[1]||'Todo el año'}</span><h3>{e.titulo}</h3><p>{e.descripcion}</p><small>{new Date(e.fecha_inicio).toLocaleString('es-CL')} · {e.ubicacion}</small><a className="text-link" href={directionsUrl(e.titulo,e.ubicacion,e.como_llegar_url)} target="_blank" rel="noreferrer"><Navigation size={14}/> Cómo llegar</a></div></article>):!loadError&&<p className="empty">No hay eventos publicados todavía.</p>}</div></Page>
}
function Agenda(){return <SeasonalEvents/>}
const surveyChoices = {
  age: ['Menor de 18 años', '18 a 29 años', '30 a 44 años', '45 a 59 años', '60 años o más', 'Prefiero no responder'],
  gender: ['Mujer', 'Hombre', 'No binario', 'Otra identidad', 'Prefiero no decirlo'],
  reason: ['Vacaciones o descanso', 'Enoturismo', 'Gastronomía', 'Visita a familiares o amistades', 'Trabajo o negocios', 'Evento', 'Otro'],
  lodging: ['No me alojé en Casablanca', 'Cabaña', 'Hotel', 'Hostal o alojamiento turístico', 'Casa de familiares o amistades', 'Otro'],
  spending: ['Menos de $30.000', '$30.000 a $79.999', '$80.000 a $149.999', '$150.000 a $299.999', '$300.000 o más', 'Prefiero no responder'],
}
function Survey(){
  const [answers,setAnswers]=useState({origin:'',age:'',gender:'',reason:'',lodging:'',spending:''})
  const [consent,setConsent]=useState(false),[msg,setMsg]=useState(''),[sending,setSending]=useState(false)
  function update(field,value){setAnswers(current=>({...current,[field]:value}))}
  async function submit(e){
    e.preventDefault();setMsg('');setSending(true)
    try{
      const r=await api.post('/encuestas/',{...answers,consentimiento:consent})
      setMsg(r.data.detail);setAnswers({origin:'',age:'',gender:'',reason:'',lodging:'',spending:''});setConsent(false)
    }catch(error){setMsg(error.response?.data?.detail||'No fue posible enviar la encuesta. Revisa tu conexión e inténtalo nuevamente.')}
    finally{setSending(false)}
  }
  return <Page title="Encuesta turística" subtitle="Ayúdanos a conocer mejor a quienes visitan Casablanca."><form className="survey form" onSubmit={submit}>
    <label htmlFor="origin">1. ¿De dónde nos visitas?</label><input id="origin" required maxLength="100" value={answers.origin} onChange={e=>update('origin',e.target.value)} placeholder="Ciudad, región o país"/>
    <label htmlFor="age">2. ¿Cuál es tu rango de edad?</label><select id="age" required value={answers.age} onChange={e=>update('age',e.target.value)}><option value="">Selecciona una alternativa</option>{surveyChoices.age.map(option=><option key={option}>{option}</option>)}</select>
    <label htmlFor="gender">3. ¿Con qué género te identificas?</label><select id="gender" required value={answers.gender} onChange={e=>update('gender',e.target.value)}><option value="">Selecciona una alternativa</option>{surveyChoices.gender.map(option=><option key={option}>{option}</option>)}</select>
    <label htmlFor="reason">4. ¿Cuál es el motivo principal de tu viaje?</label><select id="reason" required value={answers.reason} onChange={e=>update('reason',e.target.value)}><option value="">Selecciona una alternativa</option>{surveyChoices.reason.map(option=><option key={option}>{option}</option>)}</select>
    <label htmlFor="lodging">5. ¿Dónde te alojas durante tu visita?</label><select id="lodging" required value={answers.lodging} onChange={e=>update('lodging',e.target.value)}><option value="">Selecciona una alternativa</option>{surveyChoices.lodging.map(option=><option key={option}>{option}</option>)}</select>
    <label htmlFor="spending">6. ¿Cuánto estimas gastar durante tu visita? (pesos chilenos)</label><select id="spending" required value={answers.spending} onChange={e=>update('spending',e.target.value)}><option value="">Selecciona un rango</option>{surveyChoices.spending.map(option=><option key={option}>{option}</option>)}</select>
    <p className="privacy">Aviso de privacidad: conforme a la Ley N.º 19.628 sobre protección de la vida privada, estas respuestas se usarán únicamente de forma anónima y agrupada para elaborar estadísticas de turismo de Casablanca. No solicitamos datos que te identifiquen.</p>
    <label className="consent"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/> Acepto que mis respuestas se usen de forma anónima para las estadísticas de turismo de Casablanca.</label>
    <button className="button primary" disabled={sending}>{sending?'Enviando…':'Enviar encuesta'} <ArrowRight size={16}/></button>{msg&&<p role="status" className="notice">{msg}</p>}
  </form></Page>
}
function Access(){
  const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[stats,setStats]=useState(null),[msg,setMsg]=useState(''),[loading,setLoading]=useState(true)
  async function logout(){
    localStorage.removeItem('casablanca_access');localStorage.removeItem('casablanca_refresh');setStats(null);setMsg('')
    try{
      const {data}=await api.get('/auth/csrf/')
      await api.post('/auth/session/logout/',{}, {headers:{'X-CSRFToken':data.csrfToken}})
    }catch{
      setMsg('Se cerró el acceso al panel, pero no fue posible cerrar la sesión de Django. Cierra también la sesión desde el panel.')
    }
  }
  useEffect(()=>{
    if(!localStorage.getItem('casablanca_access')){setLoading(false);return}
    Promise.all([api.get('/auth/session/status/'),api.get('/estadisticas/')]).then(([session,result])=>{
      if(!session.data.is_staff)throw new Error('Django admin session is not active')
      setStats(result.data)
    }).catch(()=>{logout()}).finally(()=>setLoading(false))
  },[])
  async function login(e){
    e.preventDefault();setMsg('');setLoading(true)
    try{
      const csrf=await api.get('/auth/csrf/')
      await api.post('/auth/session/login/',{username,password},{headers:{'X-CSRFToken':csrf.data.csrfToken}})
      const response=await api.post('/auth/token/',{username,password})
      localStorage.setItem('casablanca_access',response.data.access);localStorage.setItem('casablanca_refresh',response.data.refresh)
      const result=await api.get('/estadisticas/')
      setStats(result.data);setPassword('')
    }catch(error){
      localStorage.removeItem('casablanca_access');localStorage.removeItem('casablanca_refresh')
      setMsg(error.response?.data?.detail||'No fue posible iniciar sesión. Revisa las credenciales y la conexión con Django.')
    }finally{setLoading(false)}
  }
  return <Page title="Oficina de turismo" subtitle="Acceso exclusivo para personal autorizado.">{loading?<p className="empty">Verificando acceso…</p>:stats?<section className="office-panel"><div className="office-heading"><div><span className="eyebrow dark">PANEL PRIVADO</span><h2>Resumen de turismo</h2></div><button className="button outline-dark" onClick={logout}>Cerrar sesión <LogOut size={16}/></button></div><div className="office-stats">{[['Atractivos publicados',stats.atractivos_publicados],['Rutas publicadas',stats.rutas_publicadas],['Eventos publicados',stats.eventos_publicados],['Encuestas recibidas',stats.encuestas_recibidas??'No disponible']].map(([label,value])=><article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div><p className="privacy">Acceso autorizado. Desde el panel puedes crear y editar atractivos, eventos y rutas; lo publicado aparecerá en el sitio.</p><a className="button primary" href={`${backendOrigin}/admin/`} target="_blank" rel="noreferrer">Administrar contenido <ArrowRight size={16}/></a></section>:<form className="survey form" onSubmit={login}><label htmlFor="username">Usuario</label><input id="username" required value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username"/><label htmlFor="password">Contraseña</label><input id="password" required type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/><button className="button primary" disabled={loading}>Iniciar sesión <LockKeyhole size={16}/></button>{msg&&<p role="alert" className="notice error">{msg}</p>}<p className="privacy">El acceso requiere una cuenta de personal autorizada. El administrador inicial se crea con createsuperuser en el backend.</p></form>}</Page>
}
function Page({title,subtitle,children}){return <main className="page"><div className="page-heading"><span className="eyebrow dark">PLATAFORMA TURÍSTICA</span><h1>{title}</h1><p>{subtitle}</p></div>{children}</main>}
export default function App(){return <><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/descubre" element={<Catalog/>}/><Route path="/vinas" element={<Catalog vineyardsOnly/>}/><Route path="/mapa" element={<MapPage/>}/><Route path="/rutas" element={<RoutesPage/>}/><Route path="/agenda" element={<Agenda/>}/><Route path="/encuesta" element={<Survey/>}/><Route path="/acceso" element={<Access/>}/></Routes><Footer/></>}
