// Run from site after changing book data: node src/build-books.mjs
import fs from 'node:fs'
import {bookCards,replaceShowcase} from './showcase.js'
import {titles,bookPath} from './book-list.js'
import {publishedPosts,renderBlogCollection,handleSearchSitemap} from './seo.js'
const read=file=>fs.readFileSync(file,'utf8'), write=(path,s)=>fs.writeFileSync(path,s.trim()+'\n')
const content=JSON.parse(read('assets/data/content.js').replace(/^window\.SITE_CONTENT\s*=\s*/,'').replace(/;\s*$/,''))
const {books}=content, origin='https://jasonarts.com'
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const catalog=read('books.html')
const header=catalog.match(/<a class="skip-link"[\s\S]+?<\/header>/)[0].replace('assets/images/jason-arts-logo.jpg','/assets/images/jason-arts-logo.svg').replace('href="/books"','href="/books" aria-current="page"')
const footer=`<footer class="footer"><a class="brand" href="/"><img src="/assets/images/jason-arts-logo.svg" alt=""><small>Jason Arts</small></a><a href="/books">Browse all books</a><a href="/about">About the author</a></footer><script src="/assets/js/header.js"></script>`
const meta=(path,title,desc,cover,type,graph)=>`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)} | Jason Arts Johnson</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${origin+path}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:title" content="${e(title)}">
<meta property="og:type" content="${type}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:image" content="${origin+'/'+cover}">
<meta property="og:image:alt" content="${e(title)}">
<meta property="og:url" content="${origin+path}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(title)}">
<meta name="twitter:description" content="${e(desc)}">
<meta name="twitter:image" content="${origin+'/'+cover}">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/assets/css/shelf.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[graph,{'@type':'BreadcrumbList',itemListElement:[['Home','/'],[type==='article'?'Blog':'Books',type==='article'?'/blog':'/books'],[title,path]].map(([name,p],i)=>({'@type':'ListItem',position:i+1,name,item:origin+p}))}]}).replaceAll('<','\\u003c')}</script>`
const art='/assets/images/books/',activity='/books/corgo-activities',article='/blog-i-spy-games-for-preschoolers'
const author={'@type':'Person',name:'Jason Arts Johnson',url:origin+'/about'}
const start=`</head><body class="shelf-page">${header}<main id="main-content" tabindex="-1"><a class="back" href="/books">← All books</a>`
const link=(href,label,primary=false)=>`<a class="button ${primary?'primary':'secondary'}" href="${e(href)}"${href.startsWith('https:')?' target="_blank" rel="noopener"':''}>${e(label)}</a>`
const related=arr=>`<div class="suggestions">${arr.map(b=>`<a href="${bookPath(b)}"><img src="/${b.cover}" loading="lazy" width="900" height="900" alt=""><div><span class="category">${e(b.type)}</span><h3>${e(b.title)}</h3><span class="back">Look inside →</span></div></a>`).join('')}</div>`
fs.mkdirSync('books',{recursive:true})
const listing=JSON.parse(catalog.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
for(const item of listing.itemListElement){
 const b=books.find(x=>x.title===item.name)
 if(b&&bookPath(b)){item.url=origin+bookPath(b);item.description=b.description;item.sameAs=b.buyUrl}
}
write('books.html',replaceShowcase(catalog,'bookList',bookCards(books)).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>'<script type="application/ld+json">\n'+JSON.stringify(listing,null,2).replaceAll('<','\\u003c')+'\n</script>'))
for(const b of books){
 const id=b.buyUrl.match(/\/dp\/([A-Z0-9]+)/)[1]
 if(!titles[id])continue
 const [slug,hook,description,tip,q,a,captions]=titles[id]
 const path=bookPath(b),isKid=b.type==='Picture Book'
 const rest=books.filter(x=>x!==b&&bookPath(x)),similar=rest.filter(x=>x.type===b.type)
 if(isKid)similar.push(rest.find(x=>x.title.includes('Tranquil Corgi')))
 const purchase=link(b.buyUrl,'Buy on Amazon ↗',true)
 const formats=[b.pages,b.format].join(' ').includes('Hardcover')?['Hardcover','Paperback']:isKid?['EBook','Paperback']:['Paperback']
 const graph={'@type':'Book',name:b.title,author,url:origin+path,image:origin+'/'+b.cover,description,inLanguage:'en',sameAs:b.buyUrl,identifier:{'@type':'PropertyValue',propertyID:'ASIN',value:id},bookFormat:formats.map(x=>'https://schema.org/'+x)}
 const image=(i)=>art+slug+'-'+(i+1)+'.webp'
 const faq=[[q,a],['Who is this book for?',isKid?'Children ages 3–6 can search the pictures with a grown-up. A child can point to each object before they can read the clues.':'This '+b.type.toLowerCase()+' is for '+b.age.toLowerCase()+'. '+(b.type==='Puzzle Book'?'Open a sample to check the grid size.':'Use the samples to check the level of detail.')]]
 const ink=['#125150','#80354b','#86412b','#793453','#433b79','#245347','#5a4828','#284774','#413971','#742936'][books.indexOf(b)]||'#254853'
 const [main,sub]=b.title.split(': ')
 write('.'+path+'.html',meta(path,b.title,b.description,b.cover,'book',graph)+'<link rel="stylesheet" href="/assets/css/edition.css"><script defer src="/assets/js/reader.js"></script>'+start.replace('<main ',`<main style="--ink:${ink};--scene:url('${image(isKid?1:0)}')" `)+`
 <section class="edition">
  <div class="cover-shadow"><img class="jacket" src="/${b.cover}" width="900" height="900" fetchpriority="high" alt="${e(b.title)} cover"></div>
  <div><p class="eyebrow">${e(b.type)} · ${e(b.age)}</p>
  <h1>${e(main)}${sub?`: <em>${e(sub)}</em>`:''}</h1><p class="byline">By <a href="/about">Jason Arts Johnson</a></p>
  <p>${e(b.description)}</p><p class="edition-facts">${e(b.pages)} &nbsp; / &nbsp; ${e(b.format)}</p>
  <div class="actions">${purchase} ${link('#samples','Look inside ↓')}</div>
  <small>Choose your format and see current pricing on Amazon.</small></div>
 </section>
 <dialog id="reader" aria-label="Inside the book"><nav aria-label="Sample controls"><button class="prev" aria-label="Previous sample">←</button><output aria-live="polite"></output><button class="next" aria-label="Next sample">→</button><button class="zoom">Zoom in</button><button class="close">Close</button></nav><div class="stage"><img alt=""></div></dialog>
 <section id="samples" class="chapter"><p class="eyebrow">Inside the book</p><h2>${e(hook)}</h2>
 <p>${e(description)}</p><div class="samples">${captions.map((cap,i)=>`<a href="${image(i)}" class="sample"><img loading="lazy" src="${image(i)}" alt="${e(cap)}"><span>Enlarge page ${i+1} ↗</span></a>`).join('')}</div>
 <aside class="prompt"><h3>${isKid?'Try this together':'Try this on your first page'}</h3><p>${e(tip)}</p>${isKid?`<div class="actions">${link(activity,'Free Corgo activities')} ${link('/corgo/','Play the game')}</div>`:''}</aside></section>
 <section class="chapter"><h2>Before you choose</h2>${faq.map(([question,answer])=>`<details><summary>${e(question)}</summary><p>${e(answer)}</p></details>`).join('')}<div class="actions">${purchase} ${link('/books#book-'+id,'Back to the collection')}</div></section>
 <section class="chapter"><h2>More from Jason Arts Johnson</h2><p>Jason is a 3D artist and author who makes picture hunts, coloring books and puzzles. <a class="back" href="/about">Meet Jason →</a></p>${related(similar.slice(0,2))}</section>
 </main>${footer}</body></html>`)
}
const park='assets/images/books/park-clues.webp'
const title='Free Corgo activities for ages 3–6'
const desc='Play a picture hunt at the dog park, print a corgi coloring sheet or try the free Corgo search-and-find game with a grown-up.'
write('.'+activity+'.html',meta(activity,title,desc,park,'website',{'@type':'WebPage',name:title,url:origin+activity,description:desc,image:origin+'/'+park,author})+start+`
<section class="chapter first"><p class="eyebrow">Corgo’s activity corner · Ages 3–6</p><h1>Can you spot it?</h1><p>Explore the dog park together. Read a clue, let your child point to a match, then trade places.</p>
<div class="actions">${link('/corgo/','Play the free game',true)} ${link('#print','Print an activity')} ${link('#stories','Meet the books')}</div>
<div class="park"><img src="/${park}" width="1536" height="864" alt="Corgo at a busy dog park with a bench, a rainbow ramp, a hoop and a tunnel."></div>
<div class="prompt"><h2>This week’s hunt</h2><p>Check each item as you find it. A different set of clues comes up each week.</p>
<div id="clues"><label><input type="checkbox"> A purple backpack</label><label><input type="checkbox"> A dog in a tunnel</label><label><input type="checkbox"> A hat up high</label></div>
<button type="button" class="button secondary" id="nextHunt" hidden>Try another hunt</button><p role="status" id="success"></p></div>
<p><a class="back" href="${article}">For grown-ups · Five ways to play I Spy together →</a></p></section>
<section class="chapter" id="print"><h2>Take a page with you</h2><p>Two free, single-page activities for home or the classroom. Print the park hunt in color or choose the black-and-white corgi drawing.</p>
<div class="actions">${link('/assets/downloads/corgo-park-hunt.pdf','Park hunt PDF',true)} ${link('/assets/downloads/corgi-coloring.pdf','Coloring sheet PDF')}</div></section>
<section class="chapter" id="stories"><p class="eyebrow">The Adventures of Corgo</p><h2>Which adventure comes next?</h2><p>Start at the ball field or look for toys in a busy living room. Open either book to see the actual pages before you choose.</p>${related(books.filter(b=>b.type==='Picture Book'))}</section>
</main>${footer}<script src="/assets/js/park-hunt.js"></script></body></html>`)
const post=content.blogPosts.find(p=>p.url===article)
const prose=read('src/park-guide.txt').trim()
const articleBody=prose.split(/\r?\n\r?\n/).map(p=>p.startsWith('## ')?'<h2>'+e(p.slice(3))+'</h2>':'<p>'+e(p)+'</p>').join('\n')
write('.'+article+'.html',meta(article,post.title,post.excerpt,park,'article',{'@type':'BlogPosting',headline:post.title,description:post.excerpt,author,publisher:author,image:origin+'/'+park,datePublished:post.publishAt,mainEntityOfPage:origin+article})+`
<meta name="publish-at" content="${post.publishAt}"><meta name="publish-status" content="published">
<meta name="author" content="Jason Arts Johnson"><link rel="stylesheet" href="/assets/css/blog-post.css">
</head><body class="blog-post">${header.replace(' aria-current="page"','')}<main id="main-content" tabindex="-1"><section class="section" style="padding-top:140px">
<div class="post-header"><a class="back" href="/blog">← Blog</a><p class="blog-meta">Books &amp; Activities · Jason Arts Johnson · December 18, 2026</p><h1>${e(post.title)}</h1></div>
<div class="post-cover"><img src="/${park}" alt="${e(post.seo.coverAlt)}" width="1536" height="864"></div>
<article class="post-body">${articleBody}
<p><a href="${activity}">Open the free park hunt and printables</a> or try the first spread of <a href="/books/corgo-big-toy-hunt#samples">The Big Toy Hunt</a>.</p></article>
<div class="post-cta">${link(activity,'Play the park hunt',true)} ${link('/books/corgo-pawsome-adventure','Look inside Corgo’s first adventure')}</div>
</section></main>${footer}</body></html>`)
write('blog.html',read('blog.html').replace(/<div id="blogCollection">[\s\S]*?<\/div><!-- blog-collection-end -->/,()=>renderBlogCollection(publishedPosts(content))))
const map=await handleSearchSitemap(new Request(origin+'/sitemap.xml'),{ASSETS:{fetch:async()=>new Response(read('assets/data/content.js'))}})
write('sitemap.xml',await map.text())
