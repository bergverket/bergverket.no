// Faste buketter i butikken. [art, antall, farge?]
export const FERDIGE = {
  grofta: { navn: 'Grøftekanten', pris: 645, wrap: 'rosa', inn: [['valmue', 4, 0], ['vikke', 5], ['prestekrage', 6], ['kornblomst', 4], ['bregne', 2], ['gress', 2]], kam: { d: 104, y: 9.5 } },
  takk: { navn: 'Takk for sist', pris: 325, wrap: 'bla', inn: [['ranunkel', 2, 0], ['ranunkel', 2, 2], ['ranunkel', 1, 1], ['gress', 3]], kam: { d: 90, y: 7 } },
  bursdag: { navn: 'Hurra', pris: 890, wrap: 'krukke', inn: [['dahlia', 2, 0], ['dahlia', 1, 2], ['lovemunn', 3, 0], ['lovemunn', 2, 1], ['tulipan', 2, 0], ['tulipan', 2, 1], ['ranunkel', 1, 2], ['eukalyptus', 2]], kam: { d: 93, y: 5 } },
  sondag: { navn: 'Søndag', pris: 740, wrap: 'glass', inn: [['peon', 3, 0], ['peon', 1, 2], ['peon', 1, 1], ['kornblomst', 3], ['prestekrage', 2], ['eukalyptus', 3]], kam: { d: 90, y: 5 } },
  hvit: { navn: 'Hvit', wrap: 'glass', inn: [['peon', 3, 1], ['julerose', 3, 0], ['ranunkel', 3, 3], ['tulipan', 3, 3], ['lovemunn', 2, 2], ['bregne', 2], ['eukalyptus', 3]], kam: { d: 98, y: 5.5 } },
  stell: { navn: 'Stell', wrap: '_fiolett', inn: [['peon', 2, 2], ['prestekrage', 4], ['kornblomst', 3], ['tulipan', 3, 1], ['vikke', 2], ['eukalyptus', 2]], kam: { d: 100, y: 4 } },
};
export const START = [['valmue', 2, 0], ['vikke', 2], ['prestekrage', 3], ['ranunkel', 1, 2], ['bregne', 1]];
let teller = 1;
export const stilk = (sp, farge) => { const id = teller++; return { id, sp, farge, seed: (id * .6180339 + .137) % 1 }; };
export const utvid = liste => liste.flatMap(([sp, n, f]) => Array.from({ length: n }, () => stilk(sp, f)));
