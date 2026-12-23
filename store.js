// Store (/store): three tiles (Plugins, Services, Merch). Plugins link to their own landing pages (AutoVox: /autovox). Services and products can be browsed by
// anyone, and buying needs no account: the first "Add to cart" makes a guest, who gets a real
// account with the email they pay with (see HyardFirebase.ensureUser and claimGuest in functions).
(() => {
  const H = window.HyardFirebase;
  const SV = window.HyardServices;
  const $ = (id) => document.getElementById(id);
  const esc = H.esc;
  const TABS = ['plugins', 'services'];
  // Old links to store#products now open the plugins
  if (location.hash === '#products') history.replaceState(null, '', '#plugins');

  // ---------- Tiles: the address hash opens a section (store#services, store#products) ----------
  const showTab = (scroll) => {
    const name = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : '';
    document.querySelectorAll('[data-store-panel]').forEach((p) => { p.hidden = p.id !== name; });
    document.querySelectorAll('[data-store-tab]').forEach((a) => {
      const on = a.dataset.storeTab === name;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.querySelector('.store-hub').classList.toggle('has-active', !!name);
    // After logging in, come back to the same section
    document.querySelectorAll('[data-store-login]').forEach((a) => {
      const u = new URL(a.getAttribute('href'), location.href);
      u.searchParams.set('next', `store${name ? `#${name}` : ''}`);
      a.setAttribute('href', `account${u.search}`);
    });
    if (scroll && name) {
      const top = $(name).getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    if (window.hyardObserve) window.hyardObserve();
  };
  window.addEventListener('hashchange', () => showTab(true));
  showTab(false);
  if (location.hash) requestAnimationFrame(() => showTab(true));

  // Merch: "Coming soon" on hover, focus or tap
  const merch = document.querySelector('.store-soon');
  merch.addEventListener('click', () => merch.classList.toggle('is-flipped'));
  merch.addEventListener('mouseleave', () => merch.classList.remove('is-flipped'));

  const loginHref = () => `account?mode=signup&next=${encodeURIComponent(`store${location.hash || ''}`)}`;

  H.ready.then(async (fb) => {
    if (!fb.configured) {
      $('svc-status').textContent = 'The store opens soon.';
      return;
    }
    const user = await H.userReady;
    // No account needed to buy: the first "Add to cart" makes a guest (see HyardFirebase.ensureUser)
    let uid = user ? user.uid : null;
    $('store-account').hidden = !!user && !H.isGuest(user);
    document.querySelectorAll('[data-cart-only]').forEach((a) => { a.hidden = !uid; });
    const needUid = async () => {
      if (uid) return uid;
      const u = await H.ensureUser();
      if (!u) { location.assign(loginHref()); return null; }
      uid = u.uid;
      document.querySelectorAll('[data-cart-only]').forEach((a) => { a.hidden = false; });
      return uid;
    };
    const buyButton = (cls, disabled) => `<button type="button" class="news-btn display ${cls}"${disabled ? ' disabled' : ''}>Add to cart <svg aria-hidden="true"><use href="#i-arrow"/></svg></button>`;
    // The login link always brings people back to the section they were on
    document.addEventListener('click', (e) => { const a = e.target.closest('[data-login]'); if (a) a.href = loginHref(); });

    // ---------- Services ----------
    const grid = $('svc-grid');
    let services = [];
    const svcCard = (s) => {
      const perTrack = SV.hasPrice(s.pricePerTrack) ? `${H.euro(s.pricePerTrack)} per track` : 'Price coming soon';
      return `
      <article class="svc" data-svc="${esc(s.id)}">
        <h3 class="display svc-name">${esc(s.name)}</h3>
        <p class="svc-summary">${esc(s.summary || '')}</p>
        <ul class="svc-includes">${(s.includes || []).map((x) => `<li class="mono">${esc(x)}</li>`).join('')}</ul>
        <p class="mono muted svc-meta">${esc([s.turnaround, s.revisions].filter(Boolean).join(' · '))}</p>
        <fieldset class="svc-options">
          <legend class="visually-hidden">Choose an option for ${esc(s.name)}</legend>
          <label class="svc-opt">
            <input type="radio" name="opt-${esc(s.id)}" value="track" checked>
            <span class="svc-opt-box"><span class="mono">Per track</span><span class="mono muted">${esc(perTrack)}</span></span>
          </label>
          ${(s.packages || []).map((p) => `
          <label class="svc-opt">
            <input type="radio" name="opt-${esc(s.id)}" value="${esc(p.id)}">
            <span class="svc-opt-box"><span class="mono">${esc(p.name)} package · ${esc(p.tracks)} tracks</span><span class="mono muted">${esc(SV.hasPrice(p.price) ? H.euro(p.price) : 'Price coming soon')}</span></span>
          </label>`).join('')}
        </fieldset>
        <div class="svc-foot">
          <label class="svc-tracks"><span class="mono muted">Tracks</span><input type="number" min="1" max="30" value="1" inputmode="numeric"></label>
          <span class="display svc-total" aria-live="polite"></span>
          ${buyButton('svc-add')}
        </div>
      </article>`;
    };
    const updateCard = (card) => {
      const s = services.find((x) => x.id === card.dataset.svc);
      const opt = card.querySelector('input[type=radio]:checked').value;
      const tracksBox = card.querySelector('.svc-tracks');
      tracksBox.hidden = opt !== 'track';
      const n = Math.min(30, Math.max(1, Number(tracksBox.querySelector('input').value) || 1));
      const price = SV.linePrice(s, { option: opt, tracks: n });
      card.querySelector('.svc-total').textContent = price == null ? 'Price coming soon' : H.euro(price);
      const add = card.querySelector('.svc-add');
      if (add) {
        add.disabled = price == null;
        add.title = price == null ? 'Bookings open once prices are set' : '';
      }
    };
    SV.load(fb).then(({ list }) => {
      // The store sells the three single services; the old all-in-one bundle stays out
      services = list.filter((s) => ['production', 'mixing', 'mastering'].includes(s.id));
      list = services;
      grid.innerHTML = list.map(svcCard).join('');
      grid.querySelectorAll('.svc').forEach(updateCard);
      if (!list.some((s) => SV.hasPrice(s.pricePerTrack) || (s.packages || []).some((p) => SV.hasPrice(p.price)))) {
        $('svc-status').textContent = 'Prices are coming soon. Bookings open as soon as they are set.';
      }
    });
    grid.addEventListener('input', (e) => { const c = e.target.closest('.svc'); if (c) updateCard(c); });
    grid.addEventListener('click', async (e) => {
      const btn = e.target.closest('.svc-add');
      if (!btn) return;
      const card = btn.closest('.svc');
      const opt = card.querySelector('input[type=radio]:checked').value;
      const tracks = Number(card.querySelector('.svc-tracks input').value) || 1;
      btn.disabled = true;
      try {
        if (!(await needUid())) return;
        const items = await SV.addToCart(fb, uid, { serviceId: card.dataset.svc, option: opt, tracks });
        $('svc-status').innerHTML = `Added to your cart. <a href="cart">Go to cart (${items.length})</a>`;
      } catch (err) { $('svc-status').textContent = err.code === 'cart/full' ? err.message : H.message(err); }
      btn.disabled = false;
    });

  });
})();
