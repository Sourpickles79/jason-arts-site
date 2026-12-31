import { bookPath } from './book-list.js';
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset = value => /^\/?assets\/[a-zA-Z0-9/_.-]+$/.test(value || '') ? '/' + value.replace(/^\//,'') : '';
const safeLink = value => { try { const u = new URL(value,'https://jasonarts.com'); return ['http:','https:'].includes(u.protocol) ? u.href : '#'; } catch (_) { return '#'; } };

function cardSources(image, home) {
 const match = /^\/assets\/images\/(chapel-collection|cooper-credenza|quest-gaming-tv|ashby-cabinet-bed)\.webp$/.exec(asset(image));
 if (!match) return '';
 const prefix = '/assets/images/responsive/' + match[1];
 return ` srcset="${prefix}-480.webp 480w, ${prefix}-960.webp 960w, ${asset(image)} 1200w" sizes="(max-width: 900px) 88vw, ${home ? '35vw' : '29vw'}"`;
}
export function portfolioCards(items, home = false) {
 return items.map(item=>`<article class="card" data-category="${esc(item.category)}" data-has-video="${Boolean(item.video)}" data-modeled="${Boolean(item.modeled)}">${item.video ? `<video controls preload="none" poster="${esc(asset(item.image))}"><source src="${esc(asset(item.video))}" type="video/mp4"></video>` : `<img src="${esc(asset(item.image))}"${cardSources(item.image, home)}${asset(item.fullImage) ? ` data-full="${asset(item.fullImage)}"` : ""} alt="${esc(item.title)} - ${esc(item.category)} by Jason Arts" loading="lazy">`}<div class="card-body"><span class="category">${esc(item.category)}</span><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div></article>`).join('\n');
}
export function bookCards(items) {
 return items.map((book,index)=>`<article class="book-feature${index%2?' flipped':''}" id="book-${esc((book.buyUrl.match(/\/dp\/([a-zA-Z0-9]+)/)||[])[1] || index)}"><div class="book-mockup large" style="--book-accent:${/^#[a-fA-F0-9]{3,8}$/.test(book.accent||'')?book.accent:'#d8903c'}"><div class="book-cover"><img src="${esc(asset(book.cover))}" alt="${esc(book.title)} cover" loading="lazy"></div></div><div class="book-feature-copy"><span class="category">${esc(book.type)}</span><h2>${esc(book.title)}</h2><p>${esc(book.description)}</p><div class="book-specs"><span>${esc(book.age)}</span><span>${esc(book.pages)}</span><span>${esc(book.format)}</span></div>${book.rating?`<p class="rating-line"><span class="stars">${'★'.repeat(Math.max(0,Math.min(5,Math.round(book.rating))))}${'☆'.repeat(Math.max(0,5-Math.round(book.rating)))}</span> ${Number(book.rating).toFixed(1)}${book.reviewCount?' ('+Number(book.reviewCount)+')':''}</p>`:''}<a class="button primary" href="${esc(safeLink(book.buyUrl))}" target="_blank" rel="noopener">Buy on Amazon</a>${bookPath(book)?`<a class="button secondary book-more" href="${bookPath(book)}" aria-label="Look inside ${esc(book.title)}">Look inside →</a>`:""}</div></article>`).join('\n');
}
export function aiCards(items) {
 return items.map((item,index)=>{
  const video = item.kind === 'video';
  const preview = asset(item.preview) || asset(video ? item.poster : item.src);
  const media = video
   ? `<video controls playsinline preload="none" poster="${esc(preview)}"><source src="${esc(asset(item.src))}" type="video/mp4"></video><span class="play-badge" aria-hidden="true">&#9654;</span>`
   : `<img src="${esc(preview)}" data-full="${esc(asset(item.src))}" alt="${esc(item.title)} — AI artwork by Jason Arts" loading="lazy" decoding="async">`;
  const label = item.type==='Short'?'AI Short':item.type==='Frame'?'Story Frame':'Concept Art';
  // Leave later previews and video posters inert until a filter or Show more reveals them.
  const deferred = index >= 12;
  return `<article class="ai-card" data-category="${esc(item.type)}"${deferred?' hidden':''}><div class="ai-media">${deferred?'<template>'+media+'</template>':media}</div><div class="ai-card-body"><span class="category">${label}</span><h3>${esc(item.title)}</h3><p>${esc(item.desc)}</p></div></article>`;
 }).join('\n');
}
export function replaceShowcase(html,id,markup) {
 const regex=new RegExp(`(<div\\b[^>]*id="${id}"[^>]*>)[\\s\\S]*?<\\/div><!-- ${id}-end -->`);
 return html.replace(regex,(_,open)=>open+markup+`</div><!-- ${id}-end -->`);
}
export async function siteContent(request,env) {
 const r=await env.ASSETS.fetch(new Request(new URL('/assets/data/content.js',request.url)));
 if(!r.ok)throw new Error('Content unavailable');
 return JSON.parse((await r.text()).replace(/^\s*window\.SITE_CONTENT\s*=\s*/,'').replace(/;\s*$/,''));
}
export async function handleShowcase(request,env) {
 const headers=new Headers(request.headers);headers.delete('If-None-Match');headers.delete('If-Modified-Since');
 const response=await env.ASSETS.fetch(new Request(request.url,{method:'GET',headers}));
 if(!response.ok || response.status!==200)return response;
 let html=await response.text();
 try {
  const content=await siteContent(request,env);
  if(html.includes('id="portfolioGrid"')) {
   const items = content.portfolio || [];
   const isHome = new URL(request.url).pathname === '/';
   html=replaceShowcase(html,'portfolioGrid',portfolioCards(isHome ? items.slice(0,4) : items, isHome));
  }
  if(html.includes('id="bookList"'))html=replaceShowcase(html,'bookList',bookCards(content.books||[]));
  if(html.includes('id="aiGrid"')){
   const r=await env.ASSETS.fetch(new Request(new URL('/assets/data/ai-work.json',request.url)));
   if(r.ok)html=replaceShowcase(html,'aiGrid',aiCards(await r.json()));
  }
 }catch(error){console.warn('Using saved showcase HTML:',error.message);}
 const output=new Headers(response.headers);
 for(const h of ['Content-Length','Content-Encoding','ETag','Last-Modified'])output.delete(h);
 output.set('Content-Type','text/html; charset=utf-8');output.set('Cache-Control','public, max-age=300');
 return new Response(request.method==='HEAD'?null:html,{status:200,headers:output});
}

function channelExcerpt(value) {
 const text=String(value||'').replace(/\*\*/g,'').replace(/\*(?=\S)|(?<=\S)\*/g,'').trim();
 if (!text || /[.!?…]["”’\)]?$/.test(text)) return text;
 const last=text.lastIndexOf(' ');
 return (last>40?text.slice(0,last):text).trimEnd()+'…';
}
export function videoCards(videos,tag) {
 return videos.map((v,i)=>{const orb=tag==='The Orb'||tag==='Music'||tag==='ASMR / Sleep', url=`https://www.youtube.com/watch?v=${esc(v.id)}`, title=esc(v.title), image=`<img src="${esc(v.image)}" alt="${title}" loading="lazy">`;return `<article class="book-feature${i%2?' flipped':''}"><div class="book-mockup large" style="--book-accent:#1c242a"><div class="book-cover video-thumb">${orb?`<a class="orb-feed-thumb" href="${url}" target="_blank" rel="noopener" aria-label="Watch ${title} on YouTube">${image}<span aria-hidden="true">▶</span></a>`:image}</div></div><div class="book-feature-copy"><span class="category">${esc(tag)}</span><h2>${title}</h2><p>${esc(tag==='The Orb' && v.id==='u7fONBIl0mo' ? 'The official trailer for The Orb: The Story So Far introduces the Traveler, his horse and the mysterious power at the heart of their journey.' : orb?channelExcerpt(v.description):v.description)}</p>${v.date?`<p class="rating-line">${esc(new Date(v.date).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'America/Chicago'}))}</p>`:''}<a class="button primary" href="${url}" target="_blank" rel="noopener">Watch on YouTube</a></div></article>`}).join('\n');
}
