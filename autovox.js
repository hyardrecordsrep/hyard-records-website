// AutoVox landing page (/autovox): buy buttons that follow the live listing, and the signal-chain
// rail that lights up the module you're reading, like the plugin's own sidebar.
(() => {
  const H = window.HyardFirebase;
  const SV = window.HyardServices;
  const AV = window.HyardAutoVox;
  const $ = (id) => document.getElementById(id);

  // ---------- Signal chain rail ----------
  const links = [...document.querySelectorAll('[data-av-jump]')];
  const mods = links.map((a) => document.getElementById(a.dataset.avJump)).filter(Boolean);
  const setOn = (id) => links.forEach((a) => {
    const on = a.dataset.avJump === id;
    a.classList.toggle('is-on', on);
    if (on) { a.setAttribute('aria-current', 'true'); if (a.closest('.av-rail-list').scrollWidth > a.closest('.av-rail-list').clientWidth) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
    else a.removeAttribute('aria-current');
  });
  if ('IntersectionObserver' in window && mods.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setOn(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    mods.forEach((m) => io.observe(m));
  }

  // ---------- Buy bar: slides in once the main buy box has scrolled away ----------
  const bar = $('av-bar');
  const box = $('av-buybox');
  if (bar && box && 'IntersectionObserver' in window) {
    const nav = document.querySelector('.nav');
    const place = () => { bar.style.top = `${nav ? nav.getBoundingClientRect().bottom : 0}px`; };
    place();
    window.addEventListener('resize', place);
    new IntersectionObserver(([e]) => {
      const show = !e.isIntersecting && e.boundingClientRect.top < 0;
      place();
      bar.classList.toggle('is-on', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
    }).observe(box);
  }

  // ---------- Buy ----------
  const boxes = [...document.querySelectorAll('[data-av-buy]')];
  const status = (html) => document.querySelectorAll('[data-av-status]').forEach((el) => { el.innerHTML = html; });
  AV.load.then(async ({ fb, p }) => {
    const soon = !p || p.active === false || SV.isSoon(p);
    const priced = !soon && SV.hasPrice(p.price);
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
    const arrow = '<svg aria-hidden="true"><use href="#i-arrow"/></svg>';
    const render = () => boxes.forEach((b) => {
      b.innerHTML = owned ? `<a class="news-btn display" href="dashboard#orders">Bought · Download ${arrow}</a>`
        : soon ? `<a class="news-btn display" href="https://instagram.com/hyardrecords" target="_blank" rel="noopener">Get notified ${arrow}</a><p class="mono muted av-buy-note">Not out yet. Follow @hyardrecords on Instagram to hear the day it comes out.</p>`
        : inCart ? `<a class="news-btn display" href="cart">In your cart · Checkout ${arrow}</a>`
        : `<button type="button" class="news-btn display" data-av-add${priced ? '' : ' disabled'}>Buy AutoVox ${arrow}</button><p class="mono muted av-buy-note">No account needed. Pay with your email; the Windows and Mac downloads arrive straight after.</p>`;
    });
    render();
    document.addEventListener('click', async (e) => {
      const add = e.target.closest('[data-av-add]');
      if (!add || soon) return;
      boxes.forEach((b) => b.querySelectorAll('[data-av-add]').forEach((x) => { x.disabled = true; }));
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
