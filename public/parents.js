/* Crimson Chateau: the parents of the couple at the end of the letter (shown only when written). */
(function () {
  function fill() {
    var box = document.getElementById('vlParents'), D = window.WEDDING_DATA || {}, C = D.couple || {}; if (!box) return;
    var old = false, shown = 0;
    [[C.p1Of, C.p1], [C.p2Of, C.p2]].forEach(function (r, i) {
      var d = box.children[i], on = !old && String(r[1] || '').trim(); d.style.display = on ? '' : 'none';
      if (on) { shown++; d.firstChild.textContent = r[0] || ''; d.lastChild.textContent = r[1]; }
    });
    box.style.display = shown ? '' : 'none'; box.classList.toggle('one', shown === 1); box.parentNode.classList.toggle('has-par', shown > 0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
