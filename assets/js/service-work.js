(() => {
  const gallery = document.querySelector('main');
  const toggle = document.querySelector('.nav-toggle');
  toggle.hidden = false;
  const setNav = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  };
  toggle.onclick = () => setNav(toggle.getAttribute('aria-expanded') === 'false');
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setNav(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setNav(false);
      toggle.focus();
    }
  });
  document.querySelector('.site-header').addEventListener('focusout', event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setNav(false);
  });
  const slides = [
    ['Velmara　 /　 Brass Ember', 'velmara', '/assets/products/A12.webp'],
    ['Nordvale　 /　 Arc One', 'nordvale', '/assets/products/B06-leather.webp'],
    ['Axilume　 /　 M1', 'axilume', '/assets/products/C04-module.webp'],
    ['Aurevia　 /　 Dew Ritual', 'aurevia', '/demos/aurevia/web/film-cover.webp']
  ];
  let active = 0;
  gallery.querySelectorAll('[data-step]').forEach(button => {
    button.onclick = () => {
      active = (active + Number(button.dataset.step) + slides.length) % slides.length;
      const [label, id, src] = slides[active];
      const link = gallery.querySelector('#featured');
      link.textContent = label;
      link.href = '#' + id;
      gallery.querySelector('#hero-shot').src = src;
      gallery.querySelector('#position').textContent = '0' + (active + 1);
      gallery.querySelector('.track').style.setProperty('--progress', (active + 1) * 25 + '%');
    };
  });
  const demos = gallery.querySelectorAll('[data-demo]');
  const screen = gallery.querySelector('.screen');
  demos.forEach(link => {
    link.setAttribute('role','button');
    link.onkeydown = event => {
      if (event.key === ' ') { event.preventDefault(); link.click(); }
    };
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      demos.forEach(el => el.setAttribute('aria-pressed', el === link));
      const base = '/assets/products/' + link.dataset.demo;
      const label = link.textContent.slice(2).trim();
      screen.querySelector('.desktop').src = base + '1360.webp';
      screen.querySelector('.desktop').alt = label + ' desktop and mobile preview';
      screen.querySelector('.phone').src = base + '390.webp';
      screen.href = gallery.querySelector('.demo-link').href = link.href;
      if (window.matchMedia('(max-width:800px)').matches && screen.getBoundingClientRect().top < 75) {
        screen.scrollIntoView({block:'center'});
      }
    };
  });

  // Preserve each underlying viewer, including video time and scroll, until Back.
  const layers = [];
  const views = () => history.state?.projectViews || [];
  const top = () => layers[layers.length - 1];
  const back = () => history.back();
  const pause = panel => panel?.querySelector('video')?.pause();
  function bind(panel) {
    panel.querySelector('button[autofocus]').onclick = back;
    panel.oncancel = e => { e.preventDefault(); back(); };
    panel.onclick = e => {
      if (e.target !== panel) return;
      const r = panel.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) back();
    };
  }
  function push(view) {
    history.pushState({...history.state,projectViews:[...views(),view]}, '');
    syncViews(true);
  }
  function preview(link) {
    const path = link.pathname;
    const demo = [...demos].find(d => path.startsWith(d.pathname));
    const title = demo ? demo.textContent.slice(2).trim() :
      path.endsWith('.mp4') ? 'Product film' :
      /\.(png|webp)$/.test(path) ? link.querySelector('img')?.alt || 'Image detail' :
      'Arc One · M1';
    push({url:link.href,title});
  }
  function connect(frame) {
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !doc.querySelector('dialog[open]')) {
        e.preventDefault();
        back();
      }
    });
    doc.addEventListener('click', e => {
      const link = e.target.closest('a[href]');
      if (!link || link.hasAttribute('download')) return;
      e.preventDefault();
      e.stopPropagation();
      if (link.pathname === '/creative-services') {
        history.go(-layers.filter(l => l.view.url).length);
      } else if (link.pathname === doc.location.pathname) {
        const target = doc.getElementById(link.hash.slice(1));
        if (target) target.scrollIntoView();
        else frame.contentWindow.scrollTo(0,0);
        doc.querySelector('#links.open') && doc.querySelector('#menu')?.click();
      } else if (link.origin === location.origin) {
        if (layers[layers.length-2]?.view.url === link.href) back();
        else preview(link);
      }
    },true);
  }
  function makePanel(view) {
    const panel = document.createElement('dialog');
    panel.className = 'work-view preview-layer';
    panel.setAttribute('aria-label',view.title);
    const bar = document.createElement('div');
    const button = document.createElement('button');
    button.autofocus = true;
    button.textContent = '← Back to ' + (top()?.view.title.replace('Aurevia Dew Ritual','Aurevia').replace('Nordvale Arc One','Arc One') || 'Creative Services');
    const label = document.createElement('strong');
    label.textContent = view.title;
    bar.append(button,label);
    if (layers.length) {
      const close = document.createElement('button');
      close.textContent = '×';
      close.setAttribute('aria-label','Close all previews');
      close.onclick = () => history.go(-layers.length);
      bar.append(close);
    }
    panel.append(bar);
    const path = new URL(view.url).pathname;
    const kind = path.endsWith('.mp4') ? 'video' : /\.(webp|png)$/.test(path) ? 'img' : 'iframe';
    const media = document.createElement(kind);
    if (kind === 'iframe') {
      media.title = view.title;
      media.setAttribute('sandbox','allow-scripts allow-same-origin');
      // Bind before first interaction, even when images take seconds to load.
      media.inert = true;
      const ready = () => {
        if (!media.isConnected || !media.inert) return;
        const doc = media.contentDocument;
        if (doc && doc.URL !== 'about:blank') {
          connect(media);
          media.inert = false;
        } else if (doc) {
          requestAnimationFrame(ready);
        }
      };
      media.onload = ready;
      requestAnimationFrame(ready);
    } else if (kind === 'img') media.alt = view.title;
    else { media.controls = true; media.playsInline = true; }
    media.src = view.url;
    panel.append(media);
    gallery.append(panel);
    return panel;
  }
  function syncViews(play = false) {
    const next = views();
    while (layers.length > next.length) {
      const {panel,view} = layers.pop();
      pause(panel);
      panel.close();
      if (view.url) panel.remove();
    }
    for (const view of next.slice(layers.length)) {
      pause(top()?.panel);
      const panel = view.url ? makePanel(view) : document.getElementById('work-' + view.id);
      layers.push({panel,view});
      bind(panel);
      panel.showModal();
      const video = panel.querySelector('video');
      if (video?.dataset.poster) video.poster = video.dataset.poster;
      if (video && play) video.play().catch(() => video.focus());
    }
  }
  window.addEventListener('popstate', () => syncViews());
  window.addEventListener('pagehide', () => pause(top()?.panel));
  gallery.querySelectorAll('[data-view]').forEach(card => {
    card.setAttribute('aria-haspopup','dialog');
    card.onclick = e => {
      e.preventDefault();
      const id = card.dataset.view;
      if (id === 'candle') {
        history.pushState({...history.state,velmara:{scent:selected}}, '');
        candle.showModal();
      } else push({id,title:document.getElementById('title-' + id).textContent});
    };
  });
  gallery.querySelectorAll('a[href^="/demos/"]:not([data-demo],[data-view]),a[href*="/materials.html"]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.onclick = e => { e.preventDefault(); preview(link); };
  });
  gallery.querySelector('#work-reel a[href="#services"]').onclick = e => {
    e.preventDefault();
    window.addEventListener('popstate', () => requestAnimationFrame(() =>
      document.getElementById('services').scrollIntoView()), {once:true});
    back();
  };
  syncViews();
  const choices = gallery.querySelectorAll('.scent-picker button');
  let selected = 0;
  function pick(i) {
    selected = i;
    const b = choices[i];
    choices.forEach(el => el.setAttribute('aria-pressed', el === b));
    const image = gallery.querySelector('.scent-photo');
    image.src = '/assets/products/A13-' + i + '.webp';
    image.alt = b.textContent + ' in a ' + ['living room','spa','reading nook'][i];
    gallery.querySelector('[data-pack]').href = '/assets/products/' + (i ? 'A10-' + i : 'A05') + '.webp';
    gallery.querySelector('[data-print]').href = '/assets/products/Print' + i + '.webp';
  }
  const candle = document.getElementById('work-candle');
  const art = document.getElementById('candle-art');
  const links = [...candle.querySelectorAll('a[href$=".webp"]')];
  choices.forEach((button,i) => button.onclick = () => {
    pick(i);
    history.replaceState({...history.state,velmara:{scent:i}}, '');
  });

  function restore() {
    const view = history.state?.velmara;
    if (!view || view.detail == null) art.close();
    if (!view) {
      candle.close();
      return;
    }
    if (selected !== view.scent) pick(view.scent);
    if (!candle.open) candle.showModal();
    const link = links[view.detail];
    if (!link) return;
    const label = link.textContent + (view.detail === 2 ? '' : ' · ' + choices[selected].textContent);
    art.querySelector('h3').textContent = label;
    const image = art.querySelector('img');
    image.alt = 'Velmara ' + label;
    image.src = link.href;
    if (!art.open) art.showModal();
  }
  links.forEach((link,detail) => {
    link.setAttribute('aria-haspopup','dialog');
    link.onclick = e => {
      e.preventDefault();
      link.focus({preventScroll:true});
      history.pushState({...history.state,velmara:{scent:selected,detail}}, '');
      restore();
    };
  });
  // Button, Escape, backdrop and browser Back all unwind the same stack.
  [art,candle].forEach(bind);
  window.addEventListener('popstate', restore);
  restore();
})();
