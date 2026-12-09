// Instant filter for the Papers page. Without JavaScript the full list still shows.
(function () {
  var input = document.getElementById('paper-filter');
  var status = document.getElementById('paper-status');
  var empty = document.getElementById('no-results');
  if (!input) return;

  var groups = Array.prototype.slice.call(document.querySelectorAll('#paper-list .year-group'));
  var items = [];
  groups.forEach(function (group) {
    var year = group.id.replace('y', '');
    group.querySelectorAll('.entry').forEach(function (el) {
      items.push({ el: el, group: group, text: normalise(year + ' ' + el.textContent) });
    });
  });
  var total = items.length;

  function normalise(s) {
    // lower-case and strip accents so "pais" matches "países"
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function apply() {
    var terms = normalise(input.value.trim()).split(/\s+/).filter(Boolean);
    var shown = 0;
    var visibleInGroup = new Map();
    items.forEach(function (it) {
      var match = terms.every(function (t) { return it.text.indexOf(t) !== -1; });
      it.el.hidden = !match;
      if (match) {
        shown++;
        visibleInGroup.set(it.group, true);
      }
    });
    groups.forEach(function (g) { g.hidden = !visibleInGroup.get(g); });
    empty.hidden = shown !== 0;
    status.textContent = terms.length ? shown + ' of ' + total + ' papers' : '';
    // per-year counts and year links describe the full list, so hide them while filtering
    document.body.classList.toggle('is-filtering', terms.length > 0);
  }

  var timer;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(apply, 80);
  });
  input.hidden = false;

  // Allow linking to a filtered view, e.g. papers.html?q=basel
  var q = new URLSearchParams(location.search).get('q');
  if (q) { input.value = q; apply(); }
})();
