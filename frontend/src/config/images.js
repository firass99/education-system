/** Real, theme-matched photos (Unsplash) used across the public pages. */
const unsplash = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const heroImage = unsplash('1522202176988-66273c2fd55f', 1600); // students studying together
export const classroomImage = unsplash('1509062522246-3755977927d7', 1400); // teacher and class

/** One photo per category, matched by slug. */
const categoryPhotos = {
  mathematiques: '1635070041078-e363dbe005cb',
  sciences: '1532094349884-543bc11b234d',
  langues: '1457369804613-52c61a468e7d',
  informatique: '1461749280684-dccba630e2f6',
  'arts-et-musique': '1460661419201-fd4cecdf8a8b',
  'histoire-et-geographie': '1524661135-423995f22d0b',
  'economie-et-gestion': '1551288049-bebda4e38f71',
  methodologie: '1434030216411-0b793f4b4173',
};

/** Generic study photos for anything without a match. */
const generic = ['1456513080510-7bf3a84b82f8', '1503676260728-1c00da094a0b', '1497633762265-9d179a990aa6', '1501504905252-473c47e087f8'];

const slugify = (s = '') => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export function categoryImage(category, w) {
  const slug = category?.slug || slugify(category?.name);
  const id = categoryPhotos[slug] || generic[Number(category?.id || 0) % generic.length];
  return unsplash(id, w);
}
