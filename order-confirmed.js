// Order confirmed: shows the order and waits for Stripe's confirmation to reach the database
(() => {
  const H = window.HyardFirebase;
  const $ = (id) => document.getElementById(id);
  const id = new URLSearchParams(location.search).get('order') || '';

  H.ready.then(async (fb0) => {
    if (!fb0.configured || !/^[A-Za-z0-9]{10,40}$/.test(id)) return;
    // Guests come back from Stripe still signed in as the guest; the server makes their account
    const signedIn = await H.userReady;
    const { fb } = signedIn ? { fb: fb0 } : await H.requireUser();
    const { F, db } = fb;
    H.setCartHint(0);
    let stop = null;
    let refreshed = false;
    const hr = document.documentElement.lang === 'hr';
    stop = F.onSnapshot(F.doc(db, 'orders', id), (snap) => {
      if (!snap.exists()) return;
      const o = snap.data();
      $('oc-order').hidden = false;
      $('oc-number').textContent = `Order HYO-${id.slice(0, 6).toUpperCase()}`;
      $('oc-date').textContent = H.fmtDate(o.paidAt || o.createdAt);
      $('oc-status').textContent = H.ORDER_STATUS[o.status] || o.status;
      $('oc-lines').innerHTML = (o.items || []).map((i) => `<li><span class="mono">${H.esc(i.label)}</span><span class="mono muted">${H.esc(H.euro(i.amount) || '')}</span></li>`).join('');
      $('oc-total').textContent = H.euro(o.total) || '';
      if (o.status === 'awaiting_payment') {
        $('oc-kicker').textContent = 'Confirming your payment';
        $('oc-text').textContent = 'We\'re waiting for the payment confirmation from Stripe. This page updates by itself, usually within a minute.';
      } else if (['paid', 'in_progress', 'delivered'].includes(o.status)) {
        $('oc-kicker').textContent = 'Payment received';
        $('oc-text').textContent = 'Your order is confirmed. A receipt from Stripe is on its way to your email.';
        if (o.accountCreated && !refreshed) {
          // The guest is now a real account: load the new details so the menu shows the dashboard
          refreshed = true;
          H.refreshUser(fb).catch(() => {});
          $('oc-text').textContent = hr
            ? `Vaša narudžba je potvrđena. Napravili smo vam Hyard račun s adresom ${o.email} i ovdje ste prijavljeni. U potvrdi o plaćanju je poveznica za postavljanje lozinke, pa se možete prijaviti i na drugim uređajima.`
            : `Your order is confirmed. We made your Hyard account with ${o.email} and you're signed in here. Your receipt has a link to set a password, so you can log in on other devices too.`;
        } else if (o.guestUid && signedIn && o.guestUid === signedIn.uid) {
          $('oc-text').innerHTML = hr
            ? `Vaša narudžba je potvrđena. ${H.esc(o.email)} već ima Hyard račun, pa smo ovu narudžbu dodali na njega. <a href="account?next=dashboard%23orders">Prijavite se</a> da biste je vidjeli zajedno s preuzimanjima.`
            : `Your order is confirmed. ${H.esc(o.email)} already has a Hyard account, so we added this order to it. <a href="account?next=dashboard%23orders">Log in</a> to see it and your downloads.`;
        }
        // guest orders: keep listening until the server has made (or matched) the account
        if (stop && (!o.guest || o.accountCreated || o.guestUid || o.email)) { stop(); stop = null; }
      } else {
        location.replace(`payment-failed?order=${encodeURIComponent(id)}&reason=failed`);
      }
    }, () => {});
  });
})();
