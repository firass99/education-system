/** Role groups shared by the sidebar and the route guards in App.jsx so the two cannot drift apart. */
export const ROLES = {
  admin: ['admin'],
  parent: ['parent'],
  teacher: ['teacher'],
  enrollments: ['admin', 'student', 'parent', 'teacher'],
};

/** Single source of truth for role-aware navigation. `roles` omitted = every authenticated user. */
export const dashboardNav = [
  {
    heading: 'Principal',
    items: [
      { to: '/dashboard', label: "Vue d'ensemble", icon: 'squares', end: true },
      { to: '/dashboard/courses', label: 'Cours', icon: 'book' },
      { to: '/dashboard/categories', label: 'Catégories', icon: 'tag' },
      { to: '/dashboard/enrollments', label: 'Inscriptions', icon: 'list', roles: ROLES.enrollments },
      { to: '/dashboard/children', label: 'Mes enfants', icon: 'users', roles: ROLES.parent },
    ],
  },
  {
    heading: 'Administration',
    roles: ROLES.admin,
    items: [
      { to: '/dashboard/users', label: 'Utilisateurs', icon: 'users', roles: ROLES.admin },
    ],
  },
  {
    heading: 'Compte',
    items: [
      { to: '/dashboard/profile', label: 'Profil', icon: 'user' },
    ],
  },
];

export const publicNav = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/courses', label: 'Cours' },
  { to: '/categories', label: 'Catégories' },
  { to: '/about', label: 'À propos' },
];

export const canSee = (entry, role) => !entry.roles || entry.roles.includes(role);

export const navForRole = (role) =>
  dashboardNav
    .filter((g) => canSee(g, role))
    .map((g) => ({ ...g, items: g.items.filter((i) => canSee(i, role)) }))
    .filter((g) => g.items.length);
