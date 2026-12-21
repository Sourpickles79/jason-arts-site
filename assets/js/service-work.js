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

  for (const card of gallery.querySelectorAll('[data-view]')) {
    const dialog = document.getElementById('work-' + card.dataset.view);
    if (!dialog.showModal) continue;
    const video = dialog.querySelector('video');
    card.setAttribute('aria-haspopup','dialog');
    card.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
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
      if (e.target.closest('a')) dialog.close();
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    };
    dialog.onclose = () => video?.pause();
    window.addEventListener('pagehide', () => video?.pause());
  }
  const choices = gallery.querySelectorAll('.scent-picker button');
  choices.forEach((b,i) => b.onclick = () => {
    choices.forEach(el => el.setAttribute('aria-pressed', el === b));
    const image = gallery.querySelector('.scent-photo');
    image.src = '/assets/products/A13-' + i + '.webp';
    image.alt = b.textContent + ' in a ' + ['living room','spa','reading nook'][i];
    gallery.querySelector('[data-pack]').href = '/assets/products/' + (i ? 'A10-' + i : 'A05') + '.webp';
    gallery.querySelector('[data-print]').href = '/assets/products/Print' + i + '.webp';
  });
})();
