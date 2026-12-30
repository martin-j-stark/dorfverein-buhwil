// Adresse der Google-Verbindung (endet auf /exec). Leer = die Seite zeigt die festen Inhalte unten.
window.API_URL = 'https://script.google.com/macros/s/AKfycbxwIPGgdre7VOv-YQJh1xqO51P4mSUHnMzmm3FuOu3uV41b5VBIE3Kdm69EpwkPtmbvyA/exec';

// Feste Inhalte: sofort sichtbar, und Reserve, falls Google einmal nicht antwortet.
window.INHALT = {
  anlaesse: [
    { titel: 'Chlaus', datum: '2026-12-06', zeit: 'ab 16 Uhr', ort: 'Mehrzweckgebäude', text: '' },
    { titel: 'Silvesterlä', datum: '2026-12-31', zeit: '3 Uhr morgens', ort: 'Mehrzweckgebäude', text: '' },
    { titel: 'Dorfznacht-Racletteplausch', datum: '2027-02-20', zeit: '', ort: '', text: '' }
  ],
  marktplatz: [
    { angebot: 'Kleinere Veloreparaturen', name: 'Sercan Degermenci (gelernter Fahrradmechaniker)', kontakt: '076 208 88 63' }
  ],
  vorstand: [
    { name: 'Maria Hänsli', funktion: 'Präsidentin' },
    { name: 'Michèle Nobs', funktion: 'Vizepräsidentin' },
    { name: 'Nicoletta Castagna', funktion: 'Kassierin' },
    { name: 'Julia Stark', funktion: 'Aktuarin' },
    { name: 'Fabienne Püntener', funktion: 'Marketing, Neuzuzüger' },
    { name: 'Kathrina Kreier', funktion: 'Festwirtschaft, Vertreterin GAB' },
    { name: 'Mägi Räss', funktion: 'Rechnungsrevisorin' },
    { name: 'Thomas Raschle', funktion: 'Rechnungsrevisor' }
  ],
  alben: [
    { titel: 'Mitgliederversammlung 2026', bilder: [{ klein: 'assets/mitgliederversammlung-2026.jpg', gross: 'assets/mitgliederversammlung-2026.jpg' }] }
  ],
  dokumente: [
    { titel: 'Statuten 2025', url: 'https://drive.google.com/file/d/1qBVaElNWFznwoLP_OWmTl-gmDlGVThMy/view' }
  ],
  titelbild: 'assets/kopf.jpg?v=2'
};
