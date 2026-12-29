(function () {
  // Close open menus on outside click or Escape
  var menus = document.querySelectorAll('.nav details, .menu');
  document.addEventListener('click', function (e) {
    menus.forEach(function (m) { if (!m.contains(e.target)) m.open = false; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    menus.forEach(function (m) { if (m.open) { m.open = false; m.querySelector('summary').focus(); } });
  });

  // Phone call bar steps aside while the hero's own call button is on screen
  var bar = document.querySelector('.bar-m');
  var hero = document.querySelector('.hero .btn-call');
  if (bar && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      bar.classList.toggle('off', en[0].isIntersecting);
    }, { threshold: 0.9 }).observe(hero);
  }

  // Legal headings carry their section number ("01Agreement"); set it apart visually
  document.querySelectorAll('.legalbody h2').forEach(function (h) {
    var t = h.firstChild;
    if (!t || t.nodeType !== 3 || !/^\d\d/.test(t.data)) return;
    t.splitText(2);
    var n = document.createElement('span');
    n.className = 'num';
    h.replaceChild(n, t);
    n.appendChild(t);
  });

  // Forms
  document.querySelectorAll('form[data-send]').forEach(function (form) {
    var out = form.querySelector('.status');
    var btn = form.querySelector('button[type=submit]');
    var date = form.querySelector('input[type=date]');
    if (date) {
      var d = new Date();
      date.min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    }
    function say(text, bad) {
      out.className = 'status full' + (bad ? ' bad' : '');
      out.textContent = text;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      var data = new FormData(form);
      data.set('_page', window.location.href);
      btn.disabled = true;
      say('Sending your request…');
      var unsure = 'We could not confirm that your message was sent. It may have been saved. Please call (202) 609-9803 or email info@airmasterdmv.com.';
      fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          return r.json().then(function (j) {
            if (r.ok && j && j.ok === true) say('Thanks, your message was sent.');
            else say('Your message did not send. Please try again, or call (202) 609-9803.', true);
          });
        })
        .catch(function () { say(unsure, true); })
        .then(function () { btn.disabled = false; });
    });
  });
})();
