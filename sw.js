// Guarda la aplicación y los sonidos para abrirla al instante y sin conexión. Los datos de la hoja nunca pasan por aquí.
const V = "piano-7870793cda", C = V + "r", SON = "piano-sonidos-1", FIJOS = ["./", "manifest.webmanifest", "icono-192.png?v=2", "icono-512.png?v=2"];
// ---- Apertura inmediata: bloque común a todas las aplicaciones. Fuente y explicación: ops/docs/informes/apertura-rapida.md ----
// Se enseña lo guardado sin esperar a la red. Unos segundos después se comprueba si hay versión nueva y, si la hay,
// se guarda entera para la próxima apertura: nunca se mezclan archivos de dos versiones.
const AQUI=self.registration.scope,abs=u=>new URL(u,AQUI).href,raiz=u=>{const x=new URL(u);return x.origin+x.pathname==AQUI||x.origin+x.pathname==AQUI+'index.html'};
const citados=h=>[...h.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m=>abs(m[1])).filter(u=>u.startsWith(AQUI)&&/\.(js|css|woff2|svg|png|json|webmanifest)(\?|$)/.test(u));
const pesado=u=>/\.(glb|wasm|woff2|webp|mp3)(\?|$)/.test(u),bien=r=>r.ok&&!r.redirected;
async function guardaTodo(c,h){const u=[...new Set([...FIJOS.map(abs).filter(u=>!raiz(u)),...citados(h)])],hay=new Set((await c.keys()).map(q=>q.url));
  const l=await Promise.all(u.filter(x=>!(hay.has(x)&&pesado(x))).map(async x=>[x,await fetch(x,{cache:'no-cache'})]));if(l.some(([,r])=>!r.ok))throw Error('incompleto');for(const[x,r]of l)await c.put(x,r)}
async function instala(){const c=await caches.open(C),r=await fetch(AQUI,{cache:'no-cache'});if(!bien(r))throw Error('sin página');await guardaTodo(c,await r.clone().text());await c.put(AQUI,r)}
let mirado=0;
async function alDia(){if(Date.now()-mirado<15e3)return;mirado=Date.now();await new Promise(r=>setTimeout(r,ESPERA));
  try{const c=await caches.open(C),r=await fetch(AQUI,{cache:'no-cache'});if(!bien(r))return;const h=await r.clone().text();await guardaTodo(c,h);await c.put(AQUI,r);
    const n=new Map(citados(h).map(u=>[u.split('?')[0],u]));for(const q of await c.keys()){const b=q.url.split('?')[0];if(n.has(b)&&n.get(b)!=q.url&&q.url.includes('?v='))await c.delete(q)}}catch{mirado=0}}
/** Página, código, letras e imágenes: lo guardado. Datos pedidos por el código: primero la red, como siempre. */
async function sirve(e){const q=e.request,c=await caches.open(C),p=q.mode=='navigate'&&raiz(q.url),k=p?AQUI:q.url,dato=!q.destination&&!pesado(q.url)&&!FIJOS.some(f=>abs(f)==q.url),g=await c.match(k);
  const red=()=>fetch(q.url,{cache:'no-cache'}).then(r=>{if(r.ok&&(p||q.mode!='navigate'))e.waitUntil(c.put(k,r.clone()).catch(()=>{}));return r});
  if(p){e.waitUntil(alDia());if(g)return g}else if(g&&!dato&&q.mode!='navigate'){if(!/[?&]v=/.test(k)&&!pesado(k))e.waitUntil(new Promise(r=>setTimeout(r,ESPERA)).then(red).catch(()=>{}));return g}
  try{return await red()}catch{return g||await c.match(k,{ignoreSearch:true})||(q.mode=='navigate'?await c.match(AQUI):null)||Response.error()}}
const ESPERA=4000;
self.addEventListener('install',e=>e.waitUntil(instala().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('piano-')&&k!=C&&k!=SON).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET") return;
  if (u.hostname === "cdn.jsdelivr.net") return e.respondWith(caches.open(SON).then(async c => (await c.match(e.request)) ?? fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  if (u.href.startsWith(AQUI)) e.respondWith(sirve(e)); });
