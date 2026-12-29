(function () {
  var api = 'https://api.vintageadvertising.online';
  var form = document.getElementById('order'), el = form.elements, price = document.getElementById('o-price'), msg = form.querySelector('.msg');
  var plans = {};
  function usd(n) { return '$' + n.toLocaleString('en-US'); }
  function show() {
    var p = plans[el.namedItem('pack').value]; if (!p) return;
    price.textContent = p.once != null
      ? usd(p.once) + ' one-time. 50% deposit due now: ' + usd(Math.round(p.once / 2)) + '.' + (p.month ? (el.namedItem('pack').value.indexOf('websites:') === 0 ? ' Optional care plan: ' : ' Optional monthly plan: ') + usd(p.month) + ' per month.' : '')
      : usd(p.month) + ' per month. First month due now.';
  }
  fetch(api + '/api/pricing').then(function (r) { return r.json(); }).then(function (d) {
    d.categories.forEach(function (c) { c.plans.forEach(function (p) {
      var k = c.key + ':' + p.name; plans[k] = p; el.namedItem('pack').add(new Option(c.label + ' ' + p.name, k));
    }); });
    var want = new URLSearchParams(location.search).get('p'); if (plans[want]) el.namedItem('pack').value = want;
    show();
  }).catch(function () { msg.textContent = 'Packages could not load. Please refresh or contact us.'; });
  el.namedItem('pack').addEventListener('change', show);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = form.querySelector('[type=submit]'), k = el.namedItem('pack').value.split(':');
    b.disabled = true; msg.textContent = 'Sending…';
    fetch(api + '/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: el.namedItem('name').value, email: el.namedItem('email').value, category: k[0], plan: k[1], terms: el.namedItem('terms').checked, website: el.namedItem('website').value }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || j.message || 'Something went wrong.'); msg.textContent = j.message; form.reset(); show(); }); })
      .catch(function (err) { msg.textContent = err.message; })
      .then(function () { b.disabled = false; });
  });
})();
