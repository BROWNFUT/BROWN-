// EDITA AQUÍ: tu número con código de país, sin + ni espacios (Venezuela = 58)
var WA="584248484818";
// Los artículos se cargan desde catalogo.js (se edita con el administrador)
var DEF=30,PAGE=24,SIZES=["S","M","L","XL"];
var P=window.CATALOGO||[];
var CAT={retro:"Retro",sel:"Selecciones",club:"Clubes actuales",ropa:"Ropa"};

/* ---------- utilidades ---------- */
function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function nz(x){return String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function deb(f,ms){var h;return function(){clearTimeout(h);h=setTimeout(f,ms)}}
// Solo se aceptan fotos reales: data:image (base64), https:// o archivos locales .jpg/.png/.webp
function su(u){u=String(u==null?"":u).trim();
if(/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+\/=]+$/.test(u))return u;
if(/^https:\/\/[^\s"'<>\\]+$/i.test(u))return u;
if(/^(?!.*\.\.)[\w.\/-]+\.(?:png|jpe?g|webp|gif|avif)$/i.test(u))return u;
return ""}
function imgsOf(p){return (p.imgs||[]).slice(0,4).map(su).filter(Boolean)}
function isR(p){return p.cat==="ropa"}
function vtag(j){return +j[1]>0?" #"+j[1]:""}
function wa(t){return "https://wa.me/"+WA+"?text="+encodeURIComponent(t)}

/* ---------- precios ---------- */
function pr(p){return +p.pr>0?+p.pr:DEF}
function off(p){return !!p.of&&+p.dc>0&&+p.dc<pr(p)}
function fin(p){return off(p)?+p.dc:pr(p)}
function money(n){return "$"+String(Math.round(n*100)/100)}
function usd(n){return String(Math.round(n*100)/100)+"$"}
function priceH(p){return off(p)?"<s>"+usd(pr(p))+"</s> "+usd(fin(p))+' <em class="of">Oferta</em>':usd(fin(p))+" <small>a tasa BCV</small>"}

/* ---------- preparación del catálogo (una sola vez) ---------- */
var BY=Object.create(null),BE=Object.create(null);
P.forEach(function(p,i){
if(!p.jug||!p.jug.length)p.jug=[["",0,{}]];
p.id=p.id==null?"":String(p.id).replace(/[^\w-]/g,"");
p.i=i;p.j=p.jug[0][0];p.n=p.jug[0][1];
p.k=nz([p.eq,p.d||"",CAT[p.cat]||""].concat(p.jug.map(function(j){return j[0]})).join(" "));
if(p.id)BY[p.id]=p;
if(!BE[p.eq])BE[p.eq]=p});
function lookup(x){return BY[x.id]||BE[x.eq]}
function cprice(x){var p=lookup(x);return p?fin(p):DEF}

/* ---------- tallas ---------- */
function tl(p,k){var j=p.jug[k],x=j[2]||p.tallas;if(x&&!Array.isArray(x))return ["S","M","L","XL"].filter(function(t){return x[t]>0});return Array.isArray(x)?x.filter(function(t){return SIZES.indexOf(t)>-1}):SIZES}
function ut(p){var u=[];p.jug.forEach(function(j,k){tl(p,k).forEach(function(t){if(u.indexOf(t)<0)u.push(t)})});return ["S","M","L","XL"].filter(function(t){return u.indexOf(t)>-1})}

/* ---------- existencias: lo que hay en el administrador manda ---------- */
function stk(p,k,t){var j=p.jug[k]||[],x=j[2]||p.tallas;if(x&&!Array.isArray(x))return Math.max(0,parseInt(x[t],10)||0);if(Array.isArray(x))return x.indexOf(t)>-1?99:0;return 99}
function jidx(p,name){for(var k=0;k<p.jug.length;k++){if(p.jug[k][0]===name)return k}return -1}
function mxOf(p,name,t){var k=jidx(p,name);return k<0?0:Math.min(99,stk(p,k,t))}
function mxc(x){var p=lookup(x);return p?mxOf(p,x.j,x.t):0}
function inCart(p,name,t){var k=(p.id||p.eq)+"|"+name+"|"+t,f=C.filter(function(x){return x.k===k})[0];return f?f.q:0}

/* ---------- dibujo de prendas (cuando no hay foto) ---------- */
var PATH='<path d="M35 8 20 14 4 32l12 12 10-6v54h48V38l10 6 12-12L80 14 65 8Q50 22 35 8Z" fill="#F0CDBD"/>';
var TA='font-family="Anton,Impact,sans-serif" text-anchor="middle" fill="#000"';
function sv(vb,inner,al){return '<svg viewBox="'+vb+'" role="img" aria-label="'+al+'">'+inner+'</svg>'}
function num(p){return +p.n>0?esc(p.n):""}
function front(p){
var t=isR(p)?'<text x="50" y="34" '+TA+' font-size="8">BROWN</text>':'<text x="50" y="66" '+TA+' font-size="30">'+num(p)+'</text>';
return sv("0 0 100 100",PATH+t,(isR(p)?"Prenda ":"Frente de la camisa de ")+esc(p.eq))}
function views(p){
var im=imgsOf(p);
if(im.length)return im.map(function(u,k){return '<img src="'+u+'" alt="'+esc(p.eq)+', foto '+(k+1)+'" decoding="async">'});
if(isR(p))return [front(p)];
return [
front(p),
sv("0 0 100 100",PATH+'<text x="50" y="40" '+TA+' font-size="6.5">'+esc(String(p.j).toUpperCase())+'</text><text x="50" y="72" '+TA+' font-size="34">'+num(p)+'</text>',"Espalda con nombre y número"),
sv("25 0 50 40",PATH+'<path d="M35 8Q50 22 65 8" stroke="#000" stroke-width="2" fill="none"/>',"Detalle del cuello"),
sv("0 8 46 42",PATH+'<path d="M16 44 26 38" stroke="#000" stroke-width="2"/>',"Detalle de la manga")]}
function cover(p){var u=imgsOf(p)[0],l=su(p.img);return u?'<div class="cph"><img src="'+u+'" alt="'+esc(p.eq)+'" loading="lazy" decoding="async"></div>':(l?'<img src="'+l+'" alt="'+esc(p.eq)+'">':front(p))}

/* ---------- tarjeta ---------- */
function card(p){
var u=ut(p),names=p.jug.map(function(x){return x[0]}).filter(Boolean),
short=names.slice(0,4).join(", ")+(names.length>4?" y "+(names.length-4)+" más":"");
return '<article class="card'+(u.length?"":" so")+'" data-v="'+p.i+'">'+cover(p)+'<h3>'+esc(p.eq)+'</h3>'+(short?'<p class="meta">'+(isR(p)?"Modelos: ":"Jugadores: ")+esc(short)+'</p>':'')+'<p class="dsc">'+esc(p.d||"")+'</p><p class="price">'+priceH(p)+'</p><div class="sizes" aria-label="Tallas disponibles">'+(u.map(function(t){return '<b>'+t+'</b>'}).join("")||'<b class="ag">Agotado</b>')+'</div><button type="button" class="btn" data-v="'+p.i+'">Ver y elegir</button></article>'}

/* ---------- ventana de detalle ---------- */
var dv=document.getElementById("dv"),dvb=document.getElementById("dvb");
function openV(i){
var p=P[i],R=isR(p),s="L",kk=0;
for(var z=0;z<p.jug.length;z++){if(tl(p,z).length){kk=z;break}}
p.j=p.jug[kk][0];p.n=p.jug[kk][1];
dvb.innerHTML='<div class="big" id="dvm"></div><div class="dvc"><div class="thumbs" id="dvth"></div><h2 id="dvt" style="font-size:2.4rem">'+esc(p.eq)+'</h2><p class="meta" style="margin:6px 0" id="dvj"></p><p style="margin:0 0 10px">'+esc(p.d||"")+'</p><p class="price" style="margin:0 0 14px">'+priceH(p)+'</p><p style="margin:0 0 8px;font-weight:600">'+(R?"Elige tu modelo":"Elige tu jugador")+'</p><div class="sizes" style="gap:8px;flex-wrap:wrap;margin:0 0 16px">'+p.jug.map(function(x,k){var ok=tl(p,k).length;return '<button type="button" class="pl" aria-pressed="'+(k===kk)+'"'+(ok?'':' disabled')+'>'+esc(x[0])+vtag(x)+(ok?'':' (agotado)')+'</button>'}).join("")+'</div><p style="margin:0 0 8px;font-weight:600">Elige tu talla</p><div class="sizes" id="dvs" style="gap:8px;margin:0 0 10px"></div><p class="meta" id="dvst" role="status" style="margin:0 0 14px"></p><button type="button" class="btn" id="dva" style="width:100%">Agregar al carrito</button><a class="btn ghost" id="dvo" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:10px">Pedir solo esta por WhatsApp</a></div>';
var o=document.getElementById("dvo"),V,m=document.getElementById("dvm"),th=document.getElementById("dvth");
function show(k){m.innerHTML=V[k];th.querySelectorAll("button").forEach(function(b,j){b.setAttribute("aria-pressed",j===k)})}
function build(){V=views(p);th.hidden=V.length<2;th.innerHTML=V.map(function(h,k){return '<button type="button" class="th" aria-label="Ver imagen '+(k+1)+' de '+V.length+'">'+h+'</button>'}).join("");th.querySelectorAll("button").forEach(function(b,k){b.onclick=function(){show(k)}});show(0)}
build();
dvb.querySelectorAll(".pl").forEach(function(b,k){b.onclick=function(){p.j=p.jug[k][0];p.n=p.jug[k][1];dvb.querySelectorAll(".pl").forEach(function(x){x.setAttribute("aria-pressed",x===b)});kk=k;build();drawS()}});
var dvs=document.getElementById("dvs");
function drawS(){var L=tl(p,kk);if(L.indexOf(s)<0)s=L.indexOf("L")>-1?"L":(L[0]||"");
dvs.innerHTML=L.length?L.map(function(t){return '<button type="button" class="sz" aria-pressed="'+(t===s)+'">'+t+'</button>'}).join(""):'<b class="ag">Agotado</b>';
document.getElementById("dva").disabled=!L.length;up()}
function up(){
document.getElementById("dvj").textContent=R?"Modelo: "+p.j:"Jugador: "+p.j+(+p.n>0?", número "+p.n:"");
o.href=wa("Hola BROWN, quiero "+(R?"":"la camisa de ")+p.eq+" ("+p.j+(+p.n>0?", #"+p.n:"")+") en talla "+s+".");
o.textContent="Pedir solo esta en talla "+s+" por WhatsApp";
var mx=s?mxOf(p,p.j,s):0,have=s?inCart(p,p.j,s):0,st=document.getElementById("dvst"),bt=document.getElementById("dva");
st.textContent=!s?"":(mx>0&&mx<=5?(mx===1?"Última unidad en talla "+s+".":"Quedan "+mx+" en talla "+s+"."):"")+(have?(mx>0&&mx<=5?" ":"")+"Ya tienes "+have+" en el carrito.":"");
bt.disabled=!s||have>=mx;bt.textContent=(s&&mx>0&&have>=mx)?"Ya tienes todas las disponibles":"Agregar al carrito"}
drawS();
o.style.display=C.length?"none":"block";
document.getElementById("dva").onclick=function(){if(add(p,p.j,p.n,s))dv.close();else up()};
dvs.onclick=function(e){var b=e.target.closest(".sz");if(!b)return;s=b.textContent;dvs.querySelectorAll(".sz").forEach(function(x){x.setAttribute("aria-pressed",x===b)});up()};
dv.showModal()}
document.addEventListener("click",function(e){var b=e.target.closest("[data-v]");if(b)openV(+b.dataset.v);if(e.target===dv||e.target.id==="dvx")dv.close()});

/* ---------- portada: destacados ---------- */
var fd=P.filter(function(p){return p.dest});if(!fd.length)fd=P.slice(0,4);
/* Camisas destacadas: carrusel animado, la del medio más grande */
(function(){
var list=fd.slice(0,6),N=list.length,fl=document.getElementById("destf"),tr=document.getElementById("dest"),dots=document.getElementById("dots"),dts=dots.querySelector(".dts"),pp=dots.querySelector(".fl-pp");
if(!N){fl.hidden=true;dots.hidden=true;return}
var RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),cur=0,user=false,hov=false,vis=false,tm=0,sx=null,drag=false;
tr.innerHTML=list.map(function(p,k){return '<div class="slide" data-k="'+k+'"><div class="fl">'+card(p)+'</div></div>'}).join("");
dts.innerHTML=list.map(function(p,k){return '<button type="button" class="dt" data-k="'+k+'" aria-label="Ver la camisa '+(k+1)+' de '+N+': '+esc(p.eq)+'"></button>'}).join("");
if(N<2){fl.querySelectorAll(".fl-b").forEach(function(b){b.hidden=true});dots.hidden=true}
var slides=tr.children;
function fit(){var H=slides[cur].querySelector(".card").offsetHeight;fl.style.setProperty("--t",Math.round(H*.1+46)+"px");fl.style.setProperty("--h",Math.round(H*1.2+120)+"px")}
function pos(){
[].forEach.call(slides,function(s,k){var d=k-cur;if(N>2){if(d>N/2)d-=N;else if(d<-N/2)d+=N}
var a=Math.abs(d);s.style.setProperty("--d",Math.max(-2,Math.min(2,d)));
s.className="slide "+(a===0?"s0":(a===1?"s1":"s2"));
s.setAttribute("aria-hidden",a>1?"true":"false");
s.querySelectorAll("a,button").forEach(function(e){e.tabIndex=a===0?0:-1})});
[].forEach.call(dts.children,function(b,k){if(k===cur)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});
sched()}
function go(k){cur=((k%N)+N)%N;pos();fit()}
function next(){go(cur+1)}function prev(){go(cur-1)}
function sched(){clearInterval(tm);tm=0;
var on=!(RM||user||hov||!vis||document.hidden||N<2);
dots.classList.toggle("run",on);
if(on){void dots.offsetWidth;tm=setInterval(next,4200)}}
pos();
// a medida que cargan las fuentes y las fotos, se ajusta la altura
if(window.ResizeObserver){var ro=new ResizeObserver(fit);[].forEach.call(slides,function(s){ro.observe(s.querySelector(".card"))})}
window.addEventListener("resize",fit);window.addEventListener("load",fit);fit();
// entrada: las camisas salen en abanico desde el centro cuando la sección aparece en pantalla
function show(){requestAnimationFrame(function(){requestAnimationFrame(function(){fl.classList.remove("pre")})})}
if(RM){fl.classList.remove("pre");vis=true;sched()}
else if(window.IntersectionObserver){new IntersectionObserver(function(en){var v=en[0].isIntersecting;if(v&&fl.classList.contains("pre"))show();vis=v;sched()},{threshold:.25}).observe(fl)}
else{fl.classList.remove("pre");vis=true;sched()}
document.addEventListener("visibilitychange",sched);
fl.addEventListener("pointerenter",function(){hov=true;sched()});
fl.addEventListener("pointerleave",function(){hov=false;sched();fl.style.setProperty("--rx","0deg");fl.style.setProperty("--ry","0deg")});
fl.addEventListener("focusin",function(){hov=true;sched()});
fl.addEventListener("focusout",function(){hov=false;sched()});
fl.querySelector(".fl-prev").addEventListener("click",prev);fl.querySelector(".fl-next").addEventListener("click",next);
dts.addEventListener("click",function(e){var b=e.target.closest(".dt");if(b)go(+b.dataset.k)});
pp.addEventListener("click",function(){user=!user;pp.setAttribute("aria-pressed",user?"true":"false");pp.textContent=user?"Reanudar":"Pausar";sched()});
fl.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){e.preventDefault();next()}else if(e.key==="ArrowLeft"){e.preventDefault();prev()}});
// una camisa de un lado se centra al tocarla; solo la del medio abre el detalle
fl.addEventListener("click",function(e){
if(drag){e.preventDefault();e.stopPropagation();return}
var s=e.target.closest(".slide");if(!s)return;var k=+s.dataset.k;
if(k!==cur){e.preventDefault();e.stopPropagation();go(k)}},true);
// deslizar con el dedo o el mouse, y una leve inclinación 3D de la camisa central
fl.addEventListener("pointerdown",function(e){if(e.button>0)return;sx=e.clientX;drag=false});
fl.addEventListener("pointermove",function(e){
if(sx!=null&&Math.abs(e.clientX-sx)>12)drag=true;
if(RM||e.pointerType!=="mouse"||sx!=null)return;
var r=slides[cur].querySelector(".card").getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
if(Math.abs(x)>.9||Math.abs(y)>.9){x=0;y=0}
fl.style.setProperty("--ry",(x*12).toFixed(1)+"deg");fl.style.setProperty("--rx",(-y*10).toFixed(1)+"deg")});
fl.addEventListener("pointerup",function(e){if(sx==null)return;var dx=e.clientX-sx;sx=null;
if(Math.abs(dx)>45){drag=true;dx<0?next():prev()}
if(drag)setTimeout(function(){drag=false},350)});
fl.addEventListener("pointercancel",function(){sx=null});
})();

/* ---------- carrito ---------- */
var C=[];
try{C=JSON.parse(localStorage.getItem("brown_c")||"[]")}catch(e){C=[]}
// El carrito vive en el navegador del cliente: se revisa todo al cargarlo (precio siempre sale del catálogo)
var FIX=0;
function cleanCart(a){var out=[];if(!Array.isArray(a))return out;
a.forEach(function(x){if(!x||typeof x!=="object")return;
var q0=Math.min(99,parseInt(x.q,10)||0),p=lookup({id:String(x.id==null?"":x.id),eq:String(x.eq==null?"":x.eq)});
if(q0<1||!p||SIZES.indexOf(x.t)<0)return;
var j=String(x.j==null?"":x.j),q=Math.min(q0,mxOf(p,j,x.t));
if(q<1||q<q0)FIX++;
if(q<1)return;
out.push({k:(p.id||p.eq)+"|"+j+"|"+x.t,id:p.id||"",eq:p.eq,j:j,n:+x.n>0?+x.n:0,t:x.t,q:q})});
return out}
C=cleanCart(C);
function save(){try{localStorage.setItem("brown_c",JSON.stringify(C))}catch(e){}}
function cnt(){var q=C.reduce(function(a,x){return a+x.q},0);document.getElementById("cc").textContent=q;document.getElementById("cb").setAttribute("aria-label","Abrir carrito, "+q+" artículos")}
function toast(m){var t=document.getElementById("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove("on")},2200)}
function add(p,j,n,t){var k=(p.id||p.eq)+"|"+j+"|"+t,f=C.filter(function(x){return x.k===k})[0],mx=mxOf(p,j,t);
if((f?f.q:0)>=mx){toast(mx<1?"Esa talla está agotada":"Solo hay "+mx+(mx===1?" disponible":" disponibles")+" de esa talla");return false}
if(f)f.q++;else C.push({k:k,id:p.id||"",eq:p.eq,j:j,n:n,t:t,q:1});save();cnt();toast("Agregado al carrito");return true}
var cd=document.getElementById("cart"),cbd=document.getElementById("cbody");
function cthumb(x){var p=lookup(x)||{};return views({eq:x.eq,imgs:p.imgs,cat:p.cat,j:x.j,n:x.n})[0]}
function drawCart(){
if(!C.length){cbd.innerHTML='<p>Tu carrito está vacío. Elige un artículo y agrégalo.</p><a class="btn" href="#camisas" data-close style="display:inline-block">Ver camisas</a>';return}
var tot=0,rows=C.map(function(x,i){tot+=x.q*cprice(x);return '<div class="ci"><div class="cth">'+cthumb(x)+'</div><div style="flex:1;min-width:0"><strong>'+esc(x.eq)+'</strong><br><span class="meta">'+esc(x.j)+vtag([0,x.n])+', talla '+esc(x.t)+'</span>'+(x.q>=mxc(x)?'<br><span class="meta">Es lo máximo disponible</span>':'')+'</div><div class="qty"><button type="button" data-q="'+i+'" data-d="-1" aria-label="Quitar una">−</button><span>'+x.q+'</span><button type="button" data-q="'+i+'" data-d="1" aria-label="Agregar una"'+(x.q>=mxc(x)?' disabled':'')+'>+</button></div></div>'}).join("");
cbd.innerHTML=rows+'<p class="price" style="margin:16px 0 10px">Total '+money(tot)+' <small>a tasa BCV</small></p><a class="btn" id="cs" target="_blank" rel="noopener" style="display:block;text-align:center">Enviar pedido por WhatsApp</a><button type="button" class="btn ghost" id="cv" style="width:100%;margin-top:10px">Vaciar carrito</button>';
document.getElementById("cs").href=wa("Hola BROWN, quiero hacer este pedido:\n"+C.map(function(x){return "- "+x.q+" x "+x.eq+", "+x.j+vtag([0,x.n])+", talla "+x.t}).join("\n")+"\nTotal: "+money(tot)+" a tasa BCV")}
document.addEventListener("click",function(e){
var b=e.target.closest("[data-q]");
if(b){var i=+b.dataset.q;if(+b.dataset.d>0&&C[i].q>=mxc(C[i])){toast("No hay más disponibles de esa talla");return}C[i].q+=+b.dataset.d;if(C[i].q<1)C.splice(i,1);save();cnt();drawCart();return}
if(e.target.id==="cv"){C=[];save();cnt();drawCart();return}
if(e.target.closest("#cb")){drawCart();cd.showModal();return}
if(e.target===cd||e.target.id==="cx"||e.target.closest("[data-close]"))cd.close()});

/* ---------- catálogo: búsqueda, filtros y paginación ---------- */
var cat="all",qi=document.getElementById("q"),box=document.getElementById("todas"),mb=document.getElementById("more"),res=[],shown=0;
function filt(){var w=nz(qi.value.trim()).split(/\s+/).filter(Boolean);
res=P.filter(function(p){return (cat==="all"||p.cat===cat)&&w.every(function(t){return p.k.indexOf(t)>-1})})}
function more(){var a=res.slice(shown,shown+PAGE);shown+=a.length;
box.insertAdjacentHTML("beforeend",a.map(card).join(""));
var n=res.length-shown;mb.hidden=n<=0;if(n>0)mb.textContent="Ver más ("+n+" restantes)";
if(io&&n>0){io.unobserve(mb);io.observe(mb)}}
function list(){filt();shown=0;box.innerHTML="";
if(res.length)more();
else{mb.hidden=true;box.innerHTML='<p>No encontramos esa búsqueda. <a href="'+wa("Hola BROWN, ¿pueden conseguirme algo? Busco: "+qi.value)+'" target="_blank" rel="noopener">Escríbenos por WhatsApp</a> y la buscamos.</p>'}
document.getElementById("cnt").textContent=res.length+(res.length===1?" artículo":" artículos")}
var io=window.IntersectionObserver?new IntersectionObserver(function(en){if(en[0].isIntersecting&&!mb.hidden)more()},{rootMargin:"500px"}):null;
mb.addEventListener("click",more);
qi.addEventListener("input",deb(list,120));
document.getElementById("chips").addEventListener("click",function(e){var b=e.target.closest("[data-c]");if(!b)return;cat=b.dataset.c;this.querySelectorAll(".chip").forEach(function(x){x.setAttribute("aria-pressed",x===b)});list()});
list();cnt();

/* ---------- contacto y rutas ---------- */
document.querySelectorAll("[data-wa]").forEach(function(a){a.href=wa(a.dataset.wa);a.target="_blank";a.rel="noopener"});
document.getElementById("f").addEventListener("submit",function(e){e.preventDefault();var d=e.target;
var t="Hola BROWN, soy "+d.n.value+". Me interesa: "+(d.c.value||"ver camisas")+". Talla: "+d.t.value+"."+(d.m.value?" "+d.m.value:"");
window.open(wa(t),"_blank","noopener")});
var T={inicio:"BROWN | Camisas de fútbol en El Tigre, Venezuela",camisas:"Camisas de fútbol en El Tigre | BROWN",contacto:"Contacto y WhatsApp | BROWN"};
function route(){var h=(location.hash||"#inicio").slice(1);if(!Object.prototype.hasOwnProperty.call(T,h))h="inicio";
document.querySelectorAll(".page").forEach(function(p){p.classList.toggle("on",p.id===h)});
document.querySelectorAll("nav a").forEach(function(a){a.getAttribute("href")==="#"+h?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")});
document.title=T[h];window.scrollTo(0,0)}
document.documentElement.classList.add("js");
window.addEventListener("hashchange",route);route();
if(FIX)toast("Ajustamos tu carrito a lo que hay disponible.");

/* ---------- modo claro / oscuro ---------- */
(function(){var tb=document.getElementById("tb"),h=document.documentElement,mt=document.querySelector('meta[name="theme-color"]');
function ap(l){if(l)h.setAttribute("data-theme","light");else h.removeAttribute("data-theme");tb.setAttribute("aria-checked",l?"true":"false");if(mt)mt.setAttribute("content",l?"#ffffff":"#000000")}
var l=h.getAttribute("data-theme")==="light";ap(l);
tb.addEventListener("click",function(){l=!l;ap(l);try{localStorage.setItem("brown_tema",l?"light":"dark")}catch(e){}})})();
