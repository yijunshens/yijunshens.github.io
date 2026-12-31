(() => {
  const root = document.documentElement;
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('toggle');
  const header = document.querySelector('.site-header');
  toggle.hidden = false;
  header.classList.add('enhanced');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  }
  toggle.addEventListener('click', event => {
    const opening = !nav.classList.contains('open');
    setMenu(opening);
    if (opening && event.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });

  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let active = -1;
  function moveTrack() {
    const link = links[active];
    if (!link) return;
    nav.style.setProperty('--pill', link.offsetWidth + 'px');
    nav.style.setProperty('--offset', link.offsetLeft + 'px');
  }
  function updateNav() {
    let current = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= header.offsetHeight + 65) current = index;
    });
    // On tall displays, the last two section links can scroll to the same position.
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 3) {
      const target = links.findIndex(link => link.hash === location.hash);
      current = target >= 0 && sections[target].getBoundingClientRect().top >= header.offsetHeight
        ? target : links.length - 1;
    }
    if (current === active) return;
    if (links[active]) links[active].removeAttribute('aria-current');
    links[current].setAttribute('aria-current', 'location');
    active = current;
    moveTrack();
  }
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateNav);
  window.addEventListener('hashchange', updateNav);
  new ResizeObserver(moveTrack).observe(nav);
  document.querySelectorAll('details').forEach(details => details.addEventListener('toggle', updateNav));

  // Links to the originals remain usable when dialogs or JavaScript are unavailable.
  const viewer = document.getElementById('viewer');
  if (!viewer.showModal) return;
  const image = viewer.querySelector('img');
  const stage = viewer.querySelector('.figure-stage');
  const zoom = document.getElementById('zoom');
  const options = viewer.querySelector('.figure-options');
  const preview = document.getElementById('show-preview');
  const pipeline = document.getElementById('show-pipeline');
  let currentLink;

  function setZoom(enlarge, x = .5, y = .5) {
    stage.classList.toggle('zoomed', enlarge);
    zoom.setAttribute('aria-pressed', String(enlarge));
    zoom.title = enlarge ? 'Zoom out' : 'Zoom in';
    zoom.setAttribute('aria-label', zoom.title);
    zoom.querySelector('use').setAttribute('href', enlarge ? '#zoom-out' : '#zoom-in');
    if (enlarge) {
      stage.style.setProperty('--zoom-size', Math.max(1050, stage.clientWidth * 1.8) + 'px');
      stage.scrollLeft = x * stage.scrollWidth - stage.clientWidth / 2;
      stage.scrollTop = y * stage.scrollHeight - stage.clientHeight / 2;
    }
  }

  function showFigure(usePreview) {
    const thumb = currentLink.querySelector('img');
    const src = usePreview ? thumb.src : currentLink.href;
    image.alt = usePreview ? thumb.alt : currentLink.dataset.pipelineAlt || thumb.alt;
    image.src = src;
    viewer.querySelector('a').href = src;
    preview.setAttribute('aria-pressed', String(usePreview));
    pipeline.setAttribute('aria-pressed', String(!usePreview));
    setZoom(false);
    stage.scrollTo(0, 0);
  }
  preview.addEventListener('click', () => showFigure(true));
  pipeline.addEventListener('click', () => showFigure(false));

  document.querySelectorAll('a[data-method]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      currentLink = link;
      options.hidden = !link.dataset.preview;
      preview.textContent = link.dataset.preview || '';
      viewer.querySelector('h3').textContent = link.dataset.method + (options.hidden ? ' · Pipeline' : '');
      showFigure(!options.hidden);
      viewer.showModal();
    });
  });
  image.addEventListener('click', event => {
    const bounds = image.getBoundingClientRect();
    setZoom(!stage.classList.contains('zoomed'),
      (event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height);
  });
  zoom.addEventListener('click', () => setZoom(!stage.classList.contains('zoomed')));
  document.getElementById('dismiss').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();
