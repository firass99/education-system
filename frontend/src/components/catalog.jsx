import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { categoryService, courseService } from '../services';
import useFetch from '../hooks/useFetch';
import CourseImage from './CourseImage';
import Icon from './icons';
import { Avatar, Badge, Card, EmptyState, LevelBadge, PageLoader, formatPrice, statusColor } from './ui';

/**
 * Presentation + data helpers shared by the public catalog and the dashboard catalog.
 * Nothing here knows about roles: each page decides which actions to add around it.
 */

const emptyFilters = { search: '', category_id: '', level: '' };

/** Filters (debounced search), category list and course list. `publicView` ignores the session entirely. */
export function useCourseCatalog({ publicView = false } = {}) {
  const [searchParams] = useSearchParams();
  const cfg = publicView ? { public: true } : {};
  const [filters, setFilters] = useState({ ...emptyFilters, category_id: searchParams.get('category_id') || '' });
  const [debounced, setDebounced] = useState(filters);

  // Debounce so typing does not fire a request per keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebounced(filters), 300);
    return () => clearTimeout(t);
  }, [filters]);

  const { data: categories } = useFetch(() => categoryService.getAll(cfg), []);
  const { data: courses, loading } = useFetch(() => {
    const params = Object.fromEntries(Object.entries(debounced).filter(([, v]) => v !== ''));
    return courseService.getAll(params, cfg);
  }, [debounced]);

  return { filters, setFilters, clear: () => setFilters(emptyFilters), categories: categories || [], courses, loading };
}

export function CourseFilterBar({ filters, setFilters, clear, categories }) {
  const set = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  return (
    <Card className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <input name="search" className="input" placeholder="Rechercher un cours..." value={filters.search} onChange={set} aria-label="Rechercher un cours" />
      <select name="category_id" className="input" value={filters.category_id} onChange={set} aria-label="Catégorie">
        <option value="">Toutes les catégories</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <select name="level" className="input" value={filters.level} onChange={set} aria-label="Niveau">
        <option value="">Tous les niveaux</option>
        <option value="beginner">Débutant</option>
        <option value="intermediate">Intermédiaire</option>
        <option value="advanced">Avancé</option>
      </select>
      <button type="button" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={clear}>Effacer les filtres</button>
    </Card>
  );
}

export { formatPrice };

export function CourseCard({ course: c, to }) {
  return (
    <Link to={to} className="group block h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-lg">
        <div className="relative overflow-hidden">
          <CourseImage course={c} className="h-44 w-full transition duration-300 group-hover:scale-105" />
          <span className="absolute bottom-0 right-0 bg-slate-900 px-3 py-1.5 text-sm font-bold text-white">{formatPrice(c.price)}</span>
          {!c.is_published && <span className="absolute left-3 top-3"><Badge color="amber">Non publié</Badge></span>}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="rounded bg-brand-50 px-2 py-1 font-semibold text-brand-600">{c.category?.name}</span>
            <span className="flex items-center gap-1"><Icon name="users" className="h-4 w-4" />{c.enrollments_count || 0} {c.enrollments_count === 1 ? 'élève' : 'élèves'}</span>
          </div>
          <h3 className="mt-3 font-bold leading-snug text-slate-900 group-hover:text-brand-700">{c.title}</h3>
          <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600">{c.description || 'Aucune description.'}</p>
          <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
            <LevelBadge level={c.level} />
            {c.duration_hours && <span className="flex items-center gap-1"><Icon name="clock" className="h-4 w-4" />{c.duration_hours} h</span>}
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
            <Avatar name={c.instructor?.name || '?'} className="h-7 w-7 !text-xs" />
            <span className="truncate text-sm font-medium text-slate-700">{c.instructor?.name}</span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function CourseGrid({ courses, loading, linkTo }) {
  if (loading && !courses) return <PageLoader text="Chargement des cours..." />;
  if (!courses || courses.length === 0) return <EmptyState title="Aucun cours trouvé" text="Essayez de modifier vos filtres." />;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((c) => <CourseCard key={c.id} course={c} to={linkTo(c)} />)}
    </div>
  );
}

/** Main information card of a course page. `children` renders extra, page-specific content at the bottom. */
export function CourseOverview({ course, extraBadges, children }) {
  return (
    <Card className="lg:col-span-2">
      <CourseImage course={course} className="-mx-5 -mt-5 mb-5 h-56 w-[calc(100%+2.5rem)] rounded-t-xl sm:h-72" />
      <div className="flex flex-wrap items-center gap-2">
        <LevelBadge level={course.level} />
        {!course.is_published && <Badge color="amber">Non publié</Badge>}
        {extraBadges}
      </div>
      <h1 className="mt-3 text-3xl font-bold text-slate-900">{course.title}</h1>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div><dt className="text-slate-500">Catégorie</dt><dd className="font-medium">{course.category?.name}</dd></div>
        <div><dt className="text-slate-500">Enseignant</dt><dd className="font-medium">{course.instructor?.name}</dd></div>
        <div><dt className="text-slate-500">Durée</dt><dd className="font-medium">{course.duration_hours ? `${course.duration_hours} heures` : '-'}</dd></div>
        <div><dt className="text-slate-500">Élèves</dt><dd className="font-medium">{course.enrollments_count || 0}{course.max_students ? ` / ${course.max_students}` : ''}</dd></div>
      </dl>
      <h2 className="mt-6 text-lg font-semibold">À propos de ce cours</h2>
      <p className="mt-2 whitespace-pre-line text-slate-600">{course.description || 'Aucune description disponible.'}</p>
      {children}
    </Card>
  );
}

export { statusColor };
