// AutoVox's live listing (Firestore products/{ID}): price, "Coming soon" and the product itself.
// Used by the store's plugin card and the /autovox landing page. Plugins → Products in the Hyard Mac app stays the one place
// to change the price or switch "Coming soon" off; these pages follow it.
(() => {
  const ID = 'xJxOiiHVRdzyhl0UTbRK';
  const H = window.HyardFirebase;
  const SV = window.HyardServices;
  const load = H.ready.then(async (fb) => {
    if (!fb.configured) return { fb, p: null, failed: fb.failed };
    try {
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, 'products', ID));
      return { fb, p: snap.exists() ? { ...snap.data(), id: snap.id } : null };
    } catch (err) { console.warn('AutoVox did not load', err); return { fb, p: null, failed: true }; }
  });
  const isSoon = (p) => !p || p.active === false || SV.isSoon(p) || !SV.hasPrice(p.price);
  const label = (p) => isSoon(p) ? 'Coming soon' : H.euro(p.price);
  load.then(({ p, failed }) => {
    document.querySelectorAll('[data-av-price]').forEach((el) => { el.textContent = failed ? '' : label(p); });
    if (failed) document.querySelectorAll('[data-av-buy]').forEach(SV.pricingError);
  });
  window.HyardAutoVox = { ID, load, label, isSoon };
})();
