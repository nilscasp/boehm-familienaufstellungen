/* ========================================
   Systemische Wochenimpulse 2027: Anmeldung + Einblendung
   ----------------------------------------
   EINZIGE EINSTELLUNG: BREVO_FORM = Adresse des Brevo-Anmeldeformulars „Bertram Böhm · Wochenimpulse 2027“
   (https://….sibforms.com/serve/…). Double-Opt-in, Weiterleitung nach der Bestätigung auf
   https://boehm-familienaufstellungen.de/wochenimpulse-danke.html
   Ist sie leer, erscheint live keine Einblendung und kein Formular nimmt Daten an.
   Auf localhost wird nie etwas gesendet, damit beim Testen keine echten Kontakte entstehen.
   ======================================== */
(function () {
  var BREVO_FORM = 'https://f66d0849.sibforms.com/serve/MUIFAA2B_8buktoADcR6xn4T6uyf-UIx8tr1l13LGawrZdHGevSB7ZZU2Wm-B5YgfGY6QKtrGi6iVPHPSERT_2nooJb2BewupO5E0gMvO29UOZt_UwuTBFf7EXF769Y93scdtxy3qhTAZ6yipxyJviYo7rugFk8TOjx7Fb0dYz36gwwKdCFaNxo77fbMOaY1mC8DLrpXTn_KrVs-';
  var NAMENSFELD = 'VORNAME'; // Name des Kontaktattributs in Brevo

  var KEY = 'bbWochenimpulse'; // 'angemeldet' oder Zeitpunkt des Schließens
  var PAUSE_TAGE = 60;
  var lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var bereit = /^https:\/\/[a-z0-9]+\.sibforms\.com\/serve\//.test(BREVO_FORM);
  var zaehler = 0;

  function lesen() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function merken(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* privat/blockiert */ } }

  function formular(ziel) {
    var id = 'impuls-' + (++zaehler);
    ziel.innerHTML =
      '<form class="impuls-form" novalidate>' +
        '<div class="form-group"><label for="' + id + '-name">Ihr Name</label>' +
          '<input type="text" id="' + id + '-name" name="' + NAMENSFELD + '" autocomplete="name" maxlength="100" required></div>' +
        '<div class="form-group"><label for="' + id + '-mail">Ihre E-Mail-Adresse</label>' +
          '<input type="email" id="' + id + '-mail" name="EMAIL" autocomplete="email" inputmode="email" required></div>' +
        '<input type="text" name="email_address_check" value="" class="impuls-form__falle" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<input type="hidden" name="locale" value="de">' +
        '<button type="submit" class="btn btn--primary">Kalender kostenlos anfordern</button>' +
        '<p class="impuls-form__hinweis">Mit der Anforderung willigen Sie ein, dass ich Ihnen den Kalender und danach gelegentlich E-Mails mit Gedanken zur systemischen Arbeit und Einladungen zu meinen Aufstellungstagen sende. Abmelden geht jederzeit über den Link in jeder E-Mail. <a href="datenschutz.html#newsletter">Datenschutz</a></p>' +
        '<div class="form-status" role="status" aria-live="polite" hidden></div>' +
      '</form>';
    var form = ziel.firstChild, btn = form.querySelector('button'), status = form.querySelector('.form-status');

    function melden(art, text) {
      status.className = 'form-status form-status--' + art;
      status.textContent = text;
      status.hidden = false;
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.hidden = true;
      var name = form.elements[NAMENSFELD], mail = form.elements.EMAIL;
      name.value = name.value.trim();
      mail.value = mail.value.trim();
      if (!name.value) { melden('error', 'Bitte geben Sie Ihren Namen ein.'); name.focus(); return; }
      if (!mail.value || !mail.checkValidity()) { melden('error', 'Bitte prüfen Sie Ihre E-Mail-Adresse.'); mail.focus(); return; }
      if (!bereit || lokal) {
        melden('error', lokal ? 'Entwurf: Auf diesem Rechner wird nichts gesendet.'
          : 'Die Anmeldung ist gerade nicht möglich. Bitte schreiben Sie mir an RA.Boehm@t-online.de.');
        return;
      }
      var beschriftung = btn.textContent;
      btn.disabled = true; btn.textContent = 'Wird gesendet …';
      fetch(BREVO_FORM + '?isAjax=1', { method: 'POST', body: new FormData(form) })
        .then(function (res) { return res.json().then(function (d) { if (!res.ok || !d.success) throw new Error(); }); })
        .then(function () {
          merken('angemeldet');
          ziel.innerHTML = '<div class="form-status form-status--success" role="status" tabindex="-1"><strong>Fast geschafft.</strong> Ich habe Ihnen eine E-Mail geschickt. Bitte klicken Sie darin auf den Bestätigungslink, danach öffnet sich Ihr Kalender. Nichts angekommen? Schauen Sie bitte auch im Spam-Ordner nach.</div>';
          ziel.firstChild.focus();
        })
        .catch(function () {
          btn.disabled = false; btn.textContent = beschriftung;
          melden('error', 'Das hat leider nicht geklappt. Bitte versuchen Sie es noch einmal oder schreiben Sie mir an RA.Boehm@t-online.de.');
        });
    });
  }

  // --- Einblendung: unten rechts, ohne die Seite zu sperren; auf dem Handy nur ein kurzer Hinweis ---
  function einblenden() {
    var box = document.createElement('aside');
    box.className = 'impuls-popup';
    box.setAttribute('aria-labelledby', 'impuls-popup-titel');
    box.innerHTML =
      '<button type="button" class="impuls-popup__zu" aria-label="Hinweis schließen">&times;</button>' +
      '<p class="impuls-popup__oben">Kostenlos für 2027</p>' +
      '<h2 class="impuls-popup__titel" id="impuls-popup-titel">Systemische Wochenimpulse</h2>' +
      '<p class="impuls-popup__text">Jeden Montag ein Gedanke und eine kleine Übung, direkt im Kalender Ihres Handys.</p>' +
      '<div class="impuls-popup__form"></div>' +
      '<a class="btn btn--primary impuls-popup__link" href="wochenimpulse.html#anfordern">Kalender ansehen</a>';
    formular(box.querySelector('.impuls-popup__form'));
    function schliessen() {
      if (lesen() !== 'angemeldet') merken(String(Date.now()));
      document.removeEventListener('keydown', taste);
      box.remove();
    }
    function taste(ev) { if (ev.key === 'Escape') schliessen(); }
    box.querySelector('.impuls-popup__zu').addEventListener('click', schliessen);
    box.querySelector('.impuls-popup__link').addEventListener('click', function () { merken(String(Date.now())); });
    document.addEventListener('keydown', taste);
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('sichtbar'); }); });
  }

  function planen() {
    if (!bereit && !lokal) return;
    var stand = lesen();
    if (stand === 'angemeldet' || (Number(stand) && Date.now() - Number(stand) < PAUSE_TAGE * 864e5)) return;
    var gezeigt = false, start = Date.now();
    function pruefen() {
      if (gezeigt) return;
      var weg = document.documentElement.scrollHeight - window.innerHeight;
      var gelesen = weg > 0 && window.scrollY / weg > 0.4;
      if (!gelesen && Date.now() - start < 30000) return;
      if (document.getElementById('consent-banner') || document.body.classList.contains('nav-open')) return; // erst Cookies, dann Kalender
      if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
      gezeigt = true;
      clearInterval(takt);
      window.removeEventListener('scroll', pruefen);
      einblenden();
    }
    var takt = setInterval(pruefen, 1000);
    window.addEventListener('scroll', pruefen, { passive: true });
  }

  function init() {
    var plaetze = document.querySelectorAll('[data-impuls-form]');
    plaetze.forEach(formular);
    if (!document.body.hasAttribute('data-ohne-einblendung')) planen();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
