// AutoVox's live listing (Firestore products/{ID}): price, "Coming soon" and the product itself.
// Used by the store's plugin card and the /autovox landing page. Plugins → Products in the Hyard Mac app stays the one place
// to change the price or switch "Coming soon" off; these pages follow it.
(() => {
  const ID = 'xJxOiiHVRdzyhl0UTbRK';
  const H = window.HyardFirebase;
  const SV = window.HyardServices;
  const load = H.ready.then(async (fb) => {
    if (!fb.configured) return { fb, p: null };
    try {
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, 'products', ID));
      return { fb, p: snap.exists() ? { ...snap.data(), id: snap.id } : null };
    } catch (err) { console.warn('AutoVox did not load', err); return { fb, p: null }; }
  });
  const label = (p) => (!p || p.active === false ? 'Coming soon'
    : SV.isSoon(p) ? 'Coming soon' : SV.hasPrice(p.price) ? H.euro(p.price) : 'Price coming soon');
  load.then(({ p }) => { document.querySelectorAll('[data-av-price]').forEach((el) => { el.textContent = label(p); }); });
  window.HyardAutoVox = { ID, load, label };
})();
