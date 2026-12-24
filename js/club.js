// Everything that belongs to one club, in one place. The app reads it from here, so another club needs only a
// different copy of this file (plus its crest in assets/). First step of the club template; more moves here over time.
export const CLUB = {
  name: 'TTSC Buchen',            // full name, on graphics and texts
  short: 'TTSC',                  // short name, in score lines
  founded: 1972,
  slogans: ['Wir lieben Fußball', 'Ein Team, eine Leidenschaft'],   // can go at the bottom of every studio graphic
  crest: 'assets/logo.png',
  league: 'Kreisklasse A · Kreis Buchen',   // shown until the fussball.de table brings its own name
  formation: [1, 4, 2, 3, 1],      // goalkeeper, defence, midfield lines, attack — used for "team of the week"
  colors: { accent: '#C8102E', accentDeep: '#7E0718', gold: '#F2C14E' },
  links: {
    website: 'https://ttscbuchen.de/',
    shop: 'https://ttsc-buchen.fan12.de/',
    instagram: 'https://www.instagram.com/ttscbuchen/',
    fussball: 'https://www.fussball.de/verein/ttsc-buchen-baden/-/id/00ES8GN9B800002IVV0AG08LVUPGND5I',
  },
};
