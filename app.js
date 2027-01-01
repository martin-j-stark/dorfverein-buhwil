(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  function el(tag, attr, kinder) {
    var e = document.createElement(tag);
    Object.keys(attr || {}).forEach(function (k) { if (k === 'text') e.textContent = attr[k]; else if (k === 'klick') e.addEventListener('click', attr[k]); else e.setAttribute(k, attr[k]); });
    (kinder || []).forEach(function (k) { if (k) e.appendChild(k); });
    return e;
  }
  function leeren(e) { e.replaceChildren(); return e; }
  function lesen(k, ort) { try { return ort.getItem(k); } catch (e) { return null; } }
  function merken(k, v, ort) { try { v === null ? ort.removeItem(k) : ort.setItem(k, v); } catch (e) {} }

  /* ---------- Öffentliche Inhalte ---------- */
  function tag(iso) { var t = iso.split('-'); return new Date(+t[0], t[1] - 1, +t[2]); }
  function langesDatum(iso) { return tag(iso).toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function heute() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function kalender(a) {
    var s = function (t) { return String(t || '').replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n'); };
    var bis = tag(a.datum); bis.setDate(bis.getDate() + 1);
    var kurz = function (d) { return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dorfverein Buhwil//DE', 'BEGIN:VEVENT', 'UID:' + a.datum + '-' + encodeURIComponent(a.titel) + '@dorfvereinbuhwil.ch',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + kurz(tag(a.datum)), 'DTEND;VALUE=DATE:' + kurz(bis),
      'SUMMARY:' + s(a.titel), 'LOCATION:' + s(a.ort), 'DESCRIPTION:' + s([a.zeit, a.text].filter(Boolean).join('\n')), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    speichern(new Blob([ics], { type: 'text/calendar' }), a.titel + '.ics');
  }
  function speichern(blob, name) {
    var u = URL.createObjectURL(blob), l = el('a', { href: u, download: name });
    document.body.appendChild(l); l.click(); l.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }

  /* Flyer: Bild öffnet sich gross, PDF in einem neuen Tab. */
  function flyer(a) {
    var f = a.flyer; if (!f || !/^https:/.test(f.url || f.gross || '')) return null;
    if (!f.klein) return el('a', { class: 'flyerlink', href: f.url, target: '_blank', rel: 'noopener', text: 'Flyer ansehen' });
    var b = el('img', { src: f.klein, alt: 'Flyer ' + a.titel });
    var k = f.pdf ? el('a', { class: 'flyer', href: f.url, target: '_blank', rel: 'noopener' }, [b, el('span', { text: 'Flyer öffnen (PDF)' })])
      : el('button', { class: 'flyer', klick: function () { gross({ titel: 'Flyer ' + a.titel, bilder: [f] }, 0); } }, [b, el('span', { text: 'Flyer vergrössern' })]);
    /* Datei nicht öffentlich oder gelöscht: nichts Kaputtes zeigen. */
    b.addEventListener('error', function () { var li = k.closest('li'); if (li) li.classList.remove('mit'); k.remove(); });
    return k;
  }

  function zeigen(d) {
    var alle = (d.anlaesse || []).filter(function (a) { return /^\d{4}-\d\d-\d\d$/.test(a.datum); }).sort(function (a, b) { return a.datum < b.datum ? -1 : 1; });
    var kommend = alle.filter(function (a) { return tag(a.datum) >= heute(); });
    var vorbei = alle.filter(function (a) { return tag(a.datum) < heute(); }).reverse();
    leeren($('#kommend')).append.apply($('#kommend'), kommend.length ? kommend.map(function (a, i) {
      var t = tag(a.datum), rest = Math.round((t - heute()) / 864e5), teil = function (o) { return t.toLocaleDateString('de-CH', o); };
      var wann = rest === 0 ? 'Heute' : rest === 1 ? 'Morgen' : i === 0 ? 'Nächster Anlass' : '';
      var fl = flyer(a);
      return el('li', fl && a.flyer.klein ? { class: 'mit' } : {}, [
        el('p', { class: 'datum' }, [el('span', { class: 'zahl', text: String(t.getDate()) }), el('span', {}, [el('span', { text: teil({ month: 'long', year: 'numeric' }) }), el('span', { text: teil({ weekday: 'long' }) + (wann ? ', ' + wann.toLowerCase().replace('nächster anlass', 'nächster Anlass') : '') })])]),
        el('h2', { text: a.titel }),
        el('p', { class: 'wo', text: [a.zeit, a.ort].filter(Boolean).join(', ') || 'Zeit und Ort folgen' }),
        a.text ? el('p', { class: 'text', text: a.text }) : null,
        fl,
        el('button', { class: 'knopf hohl', text: 'In Kalender speichern', 'aria-label': a.titel + ' in Kalender speichern', klick: function () { kalender(a); } })
      ]);
    }) : [el('li', {}, [el('h2', { text: 'Die nächsten Anlässe folgen in Kürze' })])]);
    $('#vergangen').hidden = !vorbei.length;
    leeren($('#vergangen ul')).append.apply($('#vergangen ul'), vorbei.map(function (b) { return el('li', { text: b.titel + ', ' + langesDatum(b.datum) }); }));

    $('#marktplatz ul').hidden = !(d.marktplatz || []).length;
    leeren($('#angebote')).append.apply($('#angebote'), (d.marktplatz || []).map(function (m) {
      var tel = String(m.kontakt || ''), href = /@/.test(tel) ? 'mailto:' + tel : /^[+\d][\d\s/()-]{8,}$/.test(tel) ? 'tel:' + tel.replace(/[^+\d]/g, '') : '';
      return el('li', {}, [el('span', { text: m.angebot }), el('span', { text: m.name }), href ? el('a', { href: href, text: tel }) : el('span', { text: tel })]);
    }));

    leeren($('#vorstand')).append.apply($('#vorstand'), (d.vorstand || []).map(function (v) { return el('div', {}, [el('dt', { text: v.name }), el('dd', { text: v.funktion })]); }));

    var alben = (d.alben || []).filter(function (x) { return x.bilder.length; });
    if (!alben.length) alben = window.INHALT.alben;
    leeren($('#alben')).append.apply($('#alben'), alben.length ? alben.map(function (x) {
      return el('div', { class: 'album' }, [el('h3', { text: x.titel }), el('div', { class: 'bilder' }, x.bilder.slice(0, 6).map(function (b, i) {
        var rest = i === 5 ? x.bilder.length - 6 : 0;
        return el('button', { 'aria-label': x.titel + ', Bild ' + (i + 1) + ' vergrössern' + (rest ? ', ' + rest + ' weitere Bilder' : ''), klick: function () { gross(x, i); } }, [el('img', { src: b.klein, alt: '', loading: 'lazy' })].concat(rest ? [el('span', { text: '+' + rest })] : []));
      }))]);
    }) : [el('p', { text: 'Hier erscheinen die Bilder unserer Anlässe.' })]);

    $('#dokumente').hidden = !(d.dokumente || []).length;
    leeren($('#doks')).append.apply($('#doks'), (d.dokumente || []).map(function (x) {
      return el('li', {}, [el('a', { href: /^https:/.test(x.url) ? x.url : '#', target: '_blank', rel: 'noopener', text: x.titel }), el('span', { class: 'neben', text: 'PDF' })]);
    }));
    var bildQ = d.titelbild || window.INHALT.titelbild; if ($('#titelbild').getAttribute('src') !== bildQ) $('#titelbild').src = bildQ;
  }

  /* ---------- Bildansicht ---------- */
  var album, nr, dlg = $('#gross');
  function bild(i) { nr = (i + album.bilder.length) % album.bilder.length; var im = dlg.querySelector('img'); im.src = album.bilder[nr].gross; im.alt = album.titel + ', Bild ' + (nr + 1); dlg.querySelector('span').textContent = (nr + 1) + ' von ' + album.bilder.length; }
  function gross(a, i) { album = a; $('#zurueck').hidden = $('#weiter').hidden = a.bilder.length < 2; bild(i); dlg.showModal(); }
  $('#zurueck').onclick = function () { bild(nr - 1); }; $('#weiter').onclick = function () { bild(nr + 1); }; $('#zu').onclick = function () { dlg.close(); };
  dlg.addEventListener('keydown', function (e) { if (album.bilder.length < 2) return; if (e.key === 'ArrowLeft') bild(nr - 1); if (e.key === 'ArrowRight') bild(nr + 1); });

  /* ---------- Interner Bereich ---------- */
  var token = lesen('dvb-token', sessionStorage), pfad = [];
  function melden(t) { $('#meldung').textContent = t || ''; }
  function fragen(daten) {
    // text/plain, damit der Browser keine Vorabfrage schickt, die Google nicht beantwortet
    return fetch(window.API_URL, { method: 'POST', body: JSON.stringify(daten) }).then(function (r) { return r.json(); }).then(function (a) {
      if (a.ok) return a;
      if (a.fehler === 'abgelaufen') { abmelden(); throw new Error('Deine Anmeldung ist abgelaufen. Melde dich nochmals an.'); }
      throw new Error(a.fehler);
    }, function () { throw new Error('Google antwortet gerade nicht. Versuch es in einer Minute nochmals.'); });
  }
  function abmelden() { token = null; pfad = []; merken('dvb-token', null, sessionStorage); leeren($('#dateien')); leeren($('#pfad')); leeren($('#werkzeuge')); $('#ablage').hidden = true; $('#login').hidden = false; melden(''); }
  $('#abmelden').onclick = abmelden;
  $('#login').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = this.querySelector('button'); b.disabled = true; melden('Anmeldung läuft …');
    fragen({ aktion: 'login', passwort: $('#pw').value }).then(function (a) {
      token = a.token; merken('dvb-token', token, sessionStorage); $('#pw').value = ''; return ordner('', 'Übersicht');
    }).catch(function (f) { melden(f.message); }).finally(function () { b.disabled = false; });
  });
  function ordner(id, name) {
    melden('Ordner wird geladen …');
    return fragen({ aktion: 'ordner', token: token, id: id }).then(function (a) {
      var i = pfad.findIndex(function (p) { return p.id === id; });
      if (i >= 0) pfad = pfad.slice(0, i + 1); else pfad.push({ id: id, name: name });
      $('#login').hidden = true; $('#ablage').hidden = false; melden(a.eintraege.length ? '' : 'Dieser Ordner ist leer.');
      leeren($('#werkzeuge')).append.apply($('#werkzeuge'), a.links.map(function (l) { return el('a', { class: 'knopf hohl', href: l.url, target: '_blank', rel: 'noopener', text: l.titel }); }));
      leeren($('#pfad')).append.apply($('#pfad'), pfad.map(function (p) { return el('button', { class: 'textknopf', text: p.name, klick: function () { oeffnen(p.id, p.name); } }); }));
      leeren($('#dateien')).append.apply($('#dateien'), a.eintraege.map(function (x) {
        var k = el('button', { class: 'textknopf', text: x.name });
        k.addEventListener('click', function () { x.ordner ? oeffnen(x.id, x.name) : datei(x, k); });
        return el('li', {}, [k, el('span', { class: 'neben', text: x.ordner ? 'Ordner' : x.datum })]);
      }));
    });
  }
  function oeffnen(id, name) { ordner(id, name).catch(function (f) { melden(f.message); }); }
  function datei(x, k) {
    k.disabled = true; melden('«' + x.name + '» wird geladen …');
    fragen({ aktion: 'datei', token: token, id: x.id }).then(function (a) {
      var roh = atob(a.inhalt), b = new Uint8Array(roh.length);
      for (var i = 0; i < roh.length; i++) b[i] = roh.charCodeAt(i);
      speichern(new Blob([b], { type: a.typ }), a.name); melden('«' + a.name + '» ist heruntergeladen.');
    }).catch(function (f) { melden(f.message); }).finally(function () { k.disabled = false; });
  }

  /* ---------- Navigation ---------- */
  var kopf = $('.kopf'), mk = $('#menue');
  function menue(auf) { kopf.classList.toggle('offen', auf); mk.setAttribute('aria-expanded', auf); mk.textContent = auf ? 'Schliessen' : 'Menü'; }
  mk.onclick = function () { menue(!kopf.classList.contains('offen')); };
  kopf.addEventListener('click', function (e) { if (e.target.closest('a')) menue(false); });
  kopf.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menue(false); mk.focus(); } });
  function route() {
    var ziel = location.hash.slice(1), innen = ziel === 'intern';
    $('#oeffentlich').hidden = innen; $('#intern').hidden = !innen;
    document.querySelectorAll('.kopf nav a').forEach(function (a) { a.getAttribute('href') === '#' + ziel ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    if (innen) {
      scrollTo(0, 0);
      if (!window.API_URL) { $('#login').hidden = true; melden('Der interne Bereich wird noch mit Google Drive verbunden.'); }
      else if (token && !pfad.length) oeffnen('', 'Übersicht');
    } else if (ziel && document.getElementById(ziel)) document.getElementById(ziel).scrollIntoView();
  }
  addEventListener('hashchange', route);

  var gemerkt = null; try { gemerkt = JSON.parse(lesen('dvb-inhalt', localStorage)); } catch (e) {}
  zeigen(window.API_URL && gemerkt || window.INHALT); route();
  if (window.API_URL) fetch(window.API_URL).then(function (r) { return r.json(); }).then(function (d) {
    if (!d.ok) return;
    var neu = JSON.stringify(d.inhalt);
    if (neu !== JSON.stringify(gemerkt)) zeigen(d.inhalt);
    merken('dvb-inhalt', neu, localStorage);
  }).catch(function () {});
})();
