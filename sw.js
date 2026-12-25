// Glossa service worker: keeps the program available offline after the first visit.
const V="glossa-0a83758c52";
const CORE=["./", "index.html", "manifest.webmanifest", "data/dict.425370daa5.bin", "about.html", "privacy.html", "updates.html", "guide.html", "guide-da.html", "site.css", "icons/logo.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "fonts/vEFL2-RHBgUK5fbjKxRpbBtJPyRpocKUf7P-rQ.woff2", "fonts/vEFL2-RHBgUK5fbjKxRpbBtJPyRpocKWf7P-rQ.woff2", "fonts/vEFL2-RHBgUK5fbjKxRpbBtJPyRpocKYf7M.woff2", "fonts/vEFL2-RHBgUK5fbjKxRpbBtJPyRpocKbf7P-rQ.woff2", "fonts/vEFN2-RHBgUK5fbjKxRpbBtJPyRpocKdT73mqfPV.woff2", "fonts/vEFN2-RHBgUK5fbjKxRpbBtJPyRpocKdT7HmqQ.woff2", "fonts/vEFN2-RHBgUK5fbjKxRpbBtJPyRpocKdT7LmqfPV.woff2", "fonts/vEFN2-RHBgUK5fbjKxRpbBtJPyRpocKdT7_mqfPV.woff2", "fonts/vEFO2-RHBgUK5fbjKxRpbBtJPyRpocojWqbBjM4.woff2", "fonts/vEFO2-RHBgUK5fbjKxRpbBtJPyRpocojWqbCjM7sfA.woff2", "fonts/vEFO2-RHBgUK5fbjKxRpbBtJPyRpocojWqbNjM7sfA.woff2", "fonts/vEFO2-RHBgUK5fbjKxRpbBtJPyRpocojWqbPjM7sfA.woff2", "fonts/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxQKYbABA.woff2", "fonts/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxdKYbABA.woff2", "fonts/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxeKYY.woff2"];
const LAZY=["lib/pdf.min.js", "lib/pdf.worker.min.js", "lib/mammoth.browser.min.js", "lib/tesseract/tesseract.min.js", "lib/tesseract/worker.min.js", "lib/tesseract/tesseract-core-simd-lstm.wasm.js", "lib/lang/grc.traineddata.gz", "lib/lang/dan.traineddata.gz"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==V&&k.startsWith("glossa-"))await caches.delete(k);
  await self.clients.claim();
  const c=await caches.open(V);                       // the readers, in the background
  for(const u of LAZY){if(!(await c.match(u)))await c.add(u).catch(()=>{});}
})());});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin||u.pathname.includes("/download/"))return;
  if(r.mode==="navigate"){                           // pages: the newest when online, the saved copy when offline
    // ask the server every time (no-cache), so an update shows at once instead of after the browser's 10-minute copy expires
    const fresh=fetch(r.url,{cache:"no-cache",credentials:"same-origin",redirect:"manual"}).then(res=>res.type==="opaqueredirect"||!res.ok?fetch(r):res);
    e.respondWith(fresh.then(res=>{if(res.ok&&!res.redirected){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;})
      .catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))));return;
  }
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{
    if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;})));
});
