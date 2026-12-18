// Colours. A ramp goes from light to dark: [highlight, base, shade, dark].
// Potato and peeled colours are the ones used in public/icons/cookie0.png and cookie6.png.

export type Ramp = [string, string, string, string];

export const R = {
  potato: ['#d7b988', '#c8a462', '#af8a4c', '#8f6420'],
  peeled: ['#fcf18e', '#eed471', '#dcb955', '#b9944b'],
  brown: ['#a9713c', '#85522a', '#643b1d', '#472812'],
  wood: ['#d9a066', '#b97c45', '#965d31', '#6e4020'],
  soil: ['#8a5a35', '#6b4226', '#52301a', '#3b2111'],
  green: ['#a4d65e', '#6bb03f', '#458a35', '#2c6130'],
  teal: ['#8fe3cf', '#45b8a5', '#2b8a84', '#1d5f63'],
  blue: ['#9fd4f5', '#539fdc', '#3575b5', '#234e85'],
  navy: ['#5c6bb0', '#3c4786', '#292f63', '#191c42'],
  red: ['#f58a6c', '#d94a3a', '#ac2f30', '#7a1f28'],
  pink: ['#fcc3d3', '#ee87a8', '#cb5b85', '#963c67'],
  purple: ['#cda2f2', '#9561d1', '#6c41a5', '#472873'],
  orange: ['#ffc46b', '#f0912f', '#c96a1e', '#934515'],
  gold: ['#fff3a3', '#fbce3c', '#dc9a1f', '#a56513'],
  steel: ['#f4f7f9', '#c3ced6', '#8f9eab', '#5d6b7a'],
  grey: ['#b4b6bd', '#888b95', '#646772', '#43454f'],
  white: ['#ffffff', '#f0ebe3', '#d3cabf', '#a89c90'],
  cream: ['#fff8e2', '#f7e5b8', '#e0c284', '#b8935a'],
  skin: ['#ffdcb8', '#f2b98a', '#d69363', '#a86a45'],
  black: ['#55505f', '#37333f', '#25222c', '#16141b'],
} satisfies Record<string, Ramp>;

/** Single letters for drawings written out as rows of text. '.' and ' ' are transparent. */
export const LETTERS: Record<string, string> = {
  k: '#25222c', K: '#55505f',
  w: '#ffffff', W: '#d3cabf',
  s: '#c3ced6', S: '#8f9eab', d: '#5d6b7a',
  r: '#d94a3a', R: '#ac2f30',
  o: '#f0912f', O: '#c96a1e',
  y: '#fbce3c', Y: '#dc9a1f', l: '#fff3a3',
  g: '#6bb03f', G: '#458a35', L: '#a4d65e',
  b: '#539fdc', B: '#3575b5', c: '#9fd4f5',
  n: '#3c4786', N: '#292f63',
  p: '#9561d1', P: '#6c41a5', q: '#cda2f2',
  i: '#ee87a8', I: '#cb5b85',
  t: '#c8a462', T: '#af8a4c', u: '#d7b988', U: '#613f20',
  e: '#eed471', E: '#dcb955', f: '#fcf18e',
  m: '#85522a', M: '#643b1d',
  h: '#f2b98a', H: '#d69363', j: '#ffdcb8',
  a: '#45b8a5', A: '#2b8a84',
};
