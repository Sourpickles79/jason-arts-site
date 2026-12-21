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
    ['Velmaraã€€ /ã€€ Brass Ember', 'velmara', '/assets/products/A12.webp'],
    ['Nordvaleã€€ /ã€€ Arc One', 'nordvale', '/assets/products/B06-leather.webp'],
    ['Axilumeã€€ /ã€€ M1', 'axilume', '/assets/products/C04-module.webp'],
    ['Aureviaã€€ /ã€€ Dew Ritual', 'aurevia', '/demos/aurevia/web/film-cover.webp']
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

  for (const card of gallery.querySelectorAll('[data-view]')) {
    const dialog = document.getElementById('work-' + card.dataset.view);
    if (!dialog.showModal) continue;
    const video = dialog.querySelector('video');
    card.setAttribute('aria-haspopup','dialog');
    card.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      if (dialog.id === 'work-candle') {
        history.pushState({...history.state, velmara: {scent: selected}}, '');
      }
      dialog.showModal();
      if (video) {
        video.poster = video.dataset.poster;
        video.play().catch(() => video.focus());
      }
    };
    if (dialog.dataset.bound) continue;
    dialog.dataset.bound = 'true';
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclick = e => {
      const link = e.target.closest('a');
      if (link) {
        if (link.hash === '#services' && link.pathname === location.pathname) dialog.close();
        else if (video) {
          video.pause();
          history.replaceState({...history.state,film:{id:dialog.id,time:video.currentTime}}, '');
        }
        return;
      }
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    };
    dialog.onclose = () => {
      video?.pause();
      if (history.state?.film?.id === dialog.id) history.replaceState({...history.state,film:null}, '');
    };
    window.addEventListener('pagehide', () => video?.pause());
  }
  // Restore the paused film even if the browser discarded the previous page.
  window.addEventListener('pageshow', () => {
    const film = history.state?.film;
    if (!film) return;
    const dialog = document.getElementById(film.id);
    const video = dialog?.querySelector('video');
    if (!video || dialog.open) return;
    dialog.showModal();
    video.poster = video.dataset.poster;
    video.preload = 'auto';
    video.currentTime = film.time;
  });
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
    const label = link.textContent + (view.detail === 2 ? '' : ' Â· ' + choices[selected].textContent);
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
  for (const panel of [art,candle]) {
    panel.querySelector('button[autofocus]').onclick = () => history.back();
    panel.oncancel = e => { e.preventDefault(); history.back(); };
    panel.onclick = e => {
      if (e.target !== panel) return;
      const r = panel.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) history.back();
    };
  }
  window.addEventListener('popstate', restore);
  restore();
})();
