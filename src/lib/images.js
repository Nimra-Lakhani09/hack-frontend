// Apni pics lagani hon tau sirf yahan URL badlein
const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;
export const CATEGORY_IMG = {
  home: u('1600585154340-be6161a56a0c'),
  health: u('1579684385127-1ef15d508118'),
  bills: u('1563013544-824ae1b704d3'),
  tutoring: u('1522202176988-66273c2fd55f'),
};
const BY_NAME = [
  [/\bac\b|cooling|electric|\bups\b|inverter/i, u('1621905252507-b35492cc74b4')],
  [/plumb|pipe|leak/i, u('1585704032915-c3400ca199e7')],
];
export const serviceImg = (s) =>
  BY_NAME.find(([r]) => r.test(s.name || s.title || ''))?.[1] || CATEGORY_IMG[s.category] || CATEGORY_IMG.home;
