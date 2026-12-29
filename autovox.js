// AutoVox landing page (/autovox): screenshot gallery, the signal-path module stepper,
// buy buttons that follow the live listing, and the floating buy pill.
(() => {
  const H = window.HyardFirebase;
  const SV = window.HyardServices;
  const AV = window.HyardAutoVox;
  const $ = (id) => document.getElementById(id);

  // ---------- Gallery: thumbnails swap the big screenshot ----------
  const mainImg = $('av-main-img');
  document.querySelectorAll('.av-thumb').forEach((t) => t.addEventListener('click', () => {
    mainImg.src = t.dataset.src;
    mainImg.alt = t.dataset.alt;
    document.querySelectorAll('.av-thumb').forEach((x) => {
      x.classList.toggle('is-on', x === t);
      x.setAttribute('aria-pressed', x === t ? 'true' : 'false');
    });
  }));

  // ---------- Signal path: one module at a time ----------
  const steps = [...document.querySelectorAll('.av-step')];
  const panels = [...document.querySelectorAll('[data-stop-panel]')];
  let cur = 0;
  const show = (i) => {
    cur = (i + panels.length) % panels.length;
    panels.forEach((p, n) => { p.hidden = n !== cur; });
    steps.forEach((s, n) => {
      s.classList.toggle('is-on', n === cur);
      s.classList.toggle('is-past', n < cur);
      s.setAttribute('aria-pressed', n === cur ? 'true' : 'false');
    });
    const on = steps[cur];
    const list = on.closest('.av-steps');
    if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: on.offsetLeft - list.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
    const next = document.querySelector('.av-nav-next');
    if (next) next.textContent = cur === panels.length - 1 ? 'Start again →' : 'Next module →';
  };
  steps.forEach((s) => s.addEventListener('click', () => show(Number(s.dataset.stop))));
  document.querySelectorAll('[data-stop-step]').forEach((b) => b.addEventListener('click', () => show(cur + Number(b.dataset.stopStep))));
  // A link straight to a module (#m-eq) opens that stop
  const fromHash = panels.findIndex((p) => `#${p.id}` === location.hash);
  if (fromHash >= 0) show(fromHash);

  // ---------- Floating buy pill: shows once the main offer has scrolled away ----------
  const pill = $('av-pill');
  const offer = $('buy');
  const end = document.querySelector('.av-end-card');
  if (pill && offer && 'IntersectionObserver' in window) {
    let pastOffer = false;
    let atEnd = false;
    let inDemo = false;
    const sync = () => {
      const show = pastOffer && !atEnd && !inDemo;
      pill.classList.toggle('is-on', show);
      pill.setAttribute('aria-hidden', show ? 'false' : 'true');
    };
    new IntersectionObserver(([e]) => { pastOffer = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(offer);
    if (end) new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; sync(); }, { threshold: 0.2 }).observe(end);
    // the pill steps aside while the demo fills the middle of the screen, so it never covers a control
    const demoBox = $('av-demo');
    if (demoBox) new IntersectionObserver(([e]) => { inDemo = e.isIntersecting; sync(); }, { rootMargin: '-30% 0px -10% 0px' }).observe(demoBox);
  }

  // ---------- Buy ----------
  const boxes = [...document.querySelectorAll('[data-av-buy]')];
  const status = (html) => document.querySelectorAll('[data-av-status]').forEach((el) => { el.innerHTML = html; });
  AV.load.then(async ({ fb, p }) => {
    const soon = !p || p.active === false || SV.isSoon(p);
    const priced = !soon && SV.hasPrice(p.price);
    const price = priced ? H.euro(p.price) : '';
    let uid = null;
    let inCart = false;
    let owned = false;
    if (fb.configured && p) {
      const user = await H.userReady;
      uid = user ? user.uid : null;
      if (uid) {
        const [cart, orders] = await Promise.all([
          SV.getCart(fb, uid).catch(() => []),
          fb.F.getDocs(fb.F.query(fb.F.collection(fb.db, 'orders'), fb.F.where('uid', '==', uid))).then((s) => s.docs.map((d) => d.data())).catch(() => []),
        ]);
        inCart = cart.some((i) => i.productId === p.id);
        owned = orders.some((o) => o.uid === uid && ['paid', 'in_progress', 'delivered'].includes(o.status) && (o.downloads || []).some((d) => d.productId === p.id));
      }
    }
    const ig = 'https://instagram.com/hyardrecords';
    const btn = (kind, label, attrs) => (kind === 'a'
      ? `<a class="av-cta" ${attrs}>${label}</a>` : `<button type="button" class="av-cta" ${attrs}>${label}</button>`);
    const render = () => boxes.forEach((b) => {
      const pill = b.dataset.avBuy === 'pill';
      b.innerHTML = owned ? btn('a', pill ? 'Download' : 'Bought · Download →', 'href="dashboard#orders"')
        : soon ? btn('a', pill ? 'Notify me' : 'Coming soon · Follow for the release →', `href="${ig}" target="_blank" rel="noopener"`)
          + (pill ? '' : '<p class="av-small av-cta-note">AutoVox is not out yet. We announce the release on Instagram at @hyardrecords.</p>')
        : inCart ? btn('a', pill ? 'Checkout' : 'In your cart · Checkout →', 'href="cart"')
        : btn('button', pill ? 'Buy' : `Buy AutoVox${price ? ` · ${price}` : ''} →`, `data-av-add${priced ? '' : ' disabled'}`)
          + (pill ? '' : '<p class="av-small av-cta-note">No account needed. Pay with your email and both downloads, Windows and Mac, come straight after.</p>');
    });
    render();
    // The closing card's big price line only matters once there is a price
    document.querySelectorAll('.av-end-price').forEach((el) => { el.hidden = !priced; });
    document.addEventListener('click', async (e) => {
      const add = e.target.closest('[data-av-add]');
      if (!add || soon) return;
      document.querySelectorAll('[data-av-add]').forEach((x) => { x.disabled = true; });
      try {
        // No account needed: the first "Add to cart" makes a guest, who gets a real account after paying
        if (!uid) {
          const u = await H.ensureUser();
          if (!u) { location.assign(`account?mode=signup&next=${encodeURIComponent('autovox')}`); return; }
          uid = u.uid;
        }
        await SV.addToCart(fb, uid, { productId: p.id });
        location.assign('cart');
      } catch (err) {
        render();
        status(err.code === 'cart/full' ? err.message : H.message(err));
      }
    });
  });
})();

// The clickable demo of the window: fetched only when its section comes near the screen
(() => {
  const demo = document.getElementById('av-demo');
  if (!demo) return;
  const load = () => {
    const s = document.createElement('script');
    s.src = 'autovox-demo.js?v=1';
    document.body.appendChild(s);
  };
  if (!('IntersectionObserver' in window)) { load(); return; }
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    load();
  }, { rootMargin: '600px' });
  near.observe(demo);
})();
