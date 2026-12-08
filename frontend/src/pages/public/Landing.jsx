import React from 'react';
import { Link } from 'react-router-dom';
import { courseService, categoryService } from '../../services';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import Icon from '../../components/icons';
import CourseImage from '../../components/CourseImage';
import { CourseCard, formatPrice } from '../../components/catalog';
import { Avatar, LinkButton, Skeleton } from '../../components/ui';
import { categoryImage, heroImage } from '../../config/images';

const quickLinks = [
  { icon: 'book', title: 'Catalogue de cours', to: '/courses' },
  { icon: 'chart', title: 'Suivi de progression', to: '/register' },
  { icon: 'users', title: 'Comptes famille', to: '/about' },
];

const benefits = ['Inscription à tous les cours publiés', 'Suivi de la progression et des notes', 'Les parents suivent chaque enfant'];

const roles = [
  { name: 'Élèves', icon: 'cap', items: ["S'inscrire aux cours", 'Suivre sa progression et ses notes', 'Tableau de bord personnel'] },
  { name: 'Parents', icon: 'users', items: ['Relier ses enfants', 'Voir leurs cours', 'Suivre leurs résultats'] },
  { name: 'Enseignants', icon: 'book', items: ['Retrouver leurs cours', 'Voir les élèves inscrits', 'Suivre la progression de la classe'] },
  { name: 'Administrateurs', icon: 'shield', items: ['Gérer les cours et catégories', 'Gérer les utilisateurs et rôles', 'Tableau de bord analytique'] },
];

/** Centered two-tone heading: `title` in dark, `accent` in brand colour with an underline. */
function SectionHeading({ title, accent, text }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        {title}{' '}
        <span className="text-brand-600 underline decoration-brand-300 decoration-2 underline-offset-8">{accent}</span>
      </h2>
      {text && <p className="mt-4 text-slate-500">{text}</p>}
    </div>
  );
}

/** Large featured course: image with the details laid over a dark tint. */
function FeaturedCourse({ course: c }) {
  return (
    <Link to={`/courses/${c.id}`} className="group relative block min-h-[22rem] overflow-hidden rounded-lg lg:col-span-2">
      <CourseImage course={c} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" />
      <div className="absolute inset-0 bg-slate-900/60" />
      <div className="absolute inset-x-0 bottom-0 p-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200">
          <span className="rounded bg-brand-600 px-2 py-1 font-semibold text-white">{c.category?.name}</span>
          <span className="flex items-center gap-1"><Icon name="users" className="h-4 w-4" />{c.enrollments_count || 0} {c.enrollments_count === 1 ? 'élève' : 'élèves'}</span>
          <span className="font-semibold text-white">{formatPrice(c.price)}</span>
        </div>
        <h3 className="mt-3 max-w-md text-2xl font-bold text-white">{c.title}</h3>
        <div className="mt-4 flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm text-slate-200">
            <Avatar name={c.instructor?.name || '?'} className="h-8 w-8 !text-xs" /> {c.instructor?.name}
          </span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white transition group-hover:bg-brand-500">
            <Icon name="arrow" className="h-5 w-5 -rotate-45" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function Landing() {
  const { isAuthenticated } = useAuth();
  const { data: courses, loading: loadingCourses } = useFetch(() => courseService.getAll({}, { public: true }), []);
  const { data: categories } = useFetch(() => categoryService.getAll({ public: true }), []);

  const published = (courses || []).filter((c) => c.is_published !== false);
  const popular = [...published].sort((a, b) => (b.enrollments_count || 0) - (a.enrollments_count || 0));
  const featured = popular.slice(0, 3);
  const more = popular.slice(3, 5);
  const learners = published.reduce((s, c) => s + (c.enrollments_count || 0), 0);
  const activeCategories = (categories || []).filter((c) => c.is_active !== false);

  // Unique instructors, with how many published courses and students each has
  const allInstructors = Object.values(
    published.reduce((acc, c) => {
      if (!c.instructor) return acc;
      const k = c.instructor.id ?? c.instructor.name;
      acc[k] = acc[k] || { ...c.instructor, courses: 0, students: 0, subjects: {} };
      acc[k].courses += 1;
      acc[k].students += c.enrollments_count || 0;
      if (c.category?.name) acc[k].subjects[c.category.name] = (acc[k].subjects[c.category.name] || 0) + 1;
      return acc;
    }, {})
  )
    .map((t) => ({ ...t, subject: Object.entries(t.subjects).sort((a, b) => b[1] - a[1])[0]?.[0] }))
    .sort((a, b) => b.students - a.students);
  const instructors = allInstructors.slice(0, 3);

  const stats = [
    { icon: 'book', value: courses ? published.length : '—', label: 'Cours publiés' },
    { icon: 'tag', value: categories ? activeCategories.length : '—', label: 'Catégories' },
    { icon: 'cap', value: courses ? learners : '—', label: 'Inscriptions' },
    { icon: 'user', value: courses ? allInstructors.length : '—', label: 'Enseignants' },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 lg:block">
          <img src={heroImage} alt="Élèves travaillant ensemble" className="h-full w-full bg-slate-800 object-cover" />
          <div className="absolute inset-0 bg-slate-900/30" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-36 pt-20 sm:pt-28">
          <div className="max-w-xl lg:max-w-[48%]">
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-400">
              <span className="h-2 w-2 rounded-full bg-brand-500" /> Pour les élèves, les parents et les écoles
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Apprendre, suivre et progresser au même endroit
            </h1>
            <p className="mt-6 text-lg text-slate-300">
              Academia réunit élèves, parents et enseignants autour d'un catalogue de cours clair, d'inscriptions simples et d'un suivi précis de la progression.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to={isAuthenticated ? '/dashboard' : '/register'} className="px-6 py-3 text-base">
                {isAuthenticated ? 'Mon tableau de bord' : 'Commencer'} <Icon name="arrow" className="h-4 w-4" />
              </LinkButton>
              <Link to="/courses" className="inline-flex items-center gap-2 rounded-md border border-white/40 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/10">
                Voir les cours <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick links overlapping the hero */}
      <section className="relative z-10 mx-auto -mt-16 max-w-5xl px-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {quickLinks.map((q) => (
            <Link key={q.title} to={q.to} className="group flex items-center gap-4 rounded-lg bg-white p-5 shadow-lg ring-1 ring-slate-200 transition hover:-translate-y-0.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Icon name={q.icon} className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold text-slate-900">{q.title}</span>
                <span className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500 group-hover:text-brand-600">
                  En savoir plus <Icon name="arrow" className="h-3.5 w-3.5" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Most popular courses */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <SectionHeading title="Les cours les plus" accent="populaires" text="Les cours qui attirent le plus d'élèves en ce moment." />
        <div className="mt-12 grid gap-6 lg:grid-cols-4">
          {loadingCourses && !courses && (
            <>
              <Skeleton className="h-[22rem] lg:col-span-2" />
              <Skeleton className="h-[22rem]" />
              <Skeleton className="h-[22rem]" />
            </>
          )}
          {featured[0] && <FeaturedCourse course={featured[0]} />}
          {featured.slice(1).map((c) => <CourseCard key={c.id} course={c} to={`/courses/${c.id}`} />)}
          {courses && featured.length === 0 && <p className="col-span-full text-center text-slate-500">Les cours apparaîtront bientôt ici.</p>}
        </div>
        <div className="mt-10 text-center">
          <LinkButton to="/courses" variant="secondary">Voir tous les cours <Icon name="arrow" className="h-4 w-4" /></LinkButton>
        </div>
      </section>

      {/* Register block */}
      <section className="relative pb-20">
        <div className="absolute inset-y-0 right-0 hidden w-[45%] overflow-hidden bg-slate-900 lg:block" aria-hidden="true">
          <p className="absolute left-10 top-10 select-none whitespace-nowrap text-5xl font-extrabold uppercase tracking-tight text-white/5 2xl:text-6xl">Rejoignez-nous</p>
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[1.4fr_1fr] lg:pt-12">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {isAuthenticated ? 'Continuez,' : 'Inscrivez-vous'}{' '}
              <span className="text-brand-600">{isAuthenticated ? 'choisissez votre' : 'dès maintenant'}</span>
              <br />{isAuthenticated ? 'prochain cours' : 'et commencez à apprendre'}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {more.map((c) => <CourseCard key={c.id} course={c} to={`/courses/${c.id}`} />)}
              {courses && more.length === 0 && (
                <p className="text-slate-500">D'autres cours arrivent bientôt. <Link to="/courses" className="font-medium text-brand-700 hover:underline">Voir le catalogue</Link></p>
              )}
            </div>
          </div>
          <div className="self-start rounded-lg bg-white p-8 shadow-xl ring-1 ring-slate-200 lg:mt-24">
            <h3 className="text-xl font-bold text-slate-900">
              {isAuthenticated ? 'Votre tableau de bord vous attend' : 'Créez votre compte gratuit'}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {isAuthenticated ? 'Vos cours, votre progression et vos notes vous attendent.' : 'Inscrivez-vous comme élève ou parent en moins d\'une minute.'}
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {benefits.map((b) => (
                <li key={b} className="flex items-center gap-2"><Icon name="check" className="h-5 w-5 text-brand-600" /> {b}</li>
              ))}
            </ul>
            <LinkButton to={isAuthenticated ? '/dashboard' : '/register'} className="mt-8 w-full py-3">
              {isAuthenticated ? 'Mon tableau de bord' : "S'inscrire maintenant"}
            </LinkButton>
            {!isAuthenticated && (
              <p className="mt-4 text-center text-sm text-slate-500">
                Vous avez déjà un compte ? <Link to="/login" className="font-medium text-brand-700 hover:underline">Se connecter</Link>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      {activeCategories.length > 0 && (
        <section className="bg-brand-50 py-20">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeading title="Nos" accent="catégories" text="Choisissez une matière pour découvrir tous ses cours." />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {activeCategories.map((c) => (
                <Link key={c.id} to={`/courses?category_id=${c.id}`} className="group overflow-hidden rounded-lg bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                  <div className="h-32 overflow-hidden bg-slate-200">
                    <img src={categoryImage(c, 600)} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div className="relative px-5 pb-6 pt-9 text-center">
                    <span className="absolute -top-7 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-white text-brand-600 shadow-md">
                      <Icon name="tag" className="h-6 w-6" />
                    </span>
                    <p className="font-bold text-slate-900 group-hover:text-brand-700">{c.name}</p>
                    <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                      {c.courses_count ?? 0} cours
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stats band */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="grid grid-cols-2 gap-8 rounded-lg bg-slate-900 px-6 py-12 text-center lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-brand-400">
                <Icon name={s.icon} className="h-7 w-7" />
              </span>
              <p className="mt-4 text-4xl font-extrabold text-white">{s.value}</p>
              <p className="mt-1 text-sm text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Instructors */}
      {instructors.length > 0 && (
        <section className="bg-slate-900 py-20">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Nos <span className="text-brand-400">enseignants</span>
                </h2>
                <p className="mt-3 text-slate-400">Les personnes derrière les cours les plus suivis d'Academia.</p>
              </div>
              <LinkButton to="/courses">Tous les cours <Icon name="arrow" className="h-4 w-4" /></LinkButton>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {instructors.map((t) => (
                <div key={t.id ?? t.name} className="overflow-hidden rounded-lg bg-white">
                  <div className="flex h-44 items-center justify-center bg-slate-100">
                    <Avatar name={t.name || '?'} className="h-24 w-24 !text-3xl" />
                  </div>
                  <div className="p-5">
                    {t.subject && <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{t.subject}</p>}
                    <p className="mt-1 font-bold text-slate-900">{t.name}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {t.courses} cours · {t.students} {t.students === 1 ? 'élève' : 'élèves'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Roles */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <SectionHeading title="Une plateforme," accent="quatre rôles" text="Chacun voit ce qui compte pour lui." />
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {roles.map((r) => (
            <div key={r.name} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Icon name={r.icon} className="h-6 w-6" /></span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{r.name}</h3>
              <ul className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
                {r.items.map((i) => <li key={i} className="flex items-center gap-2"><Icon name="check" className="h-5 w-5 text-brand-600" /> {i}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default Landing;
