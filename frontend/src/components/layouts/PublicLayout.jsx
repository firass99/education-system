import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { courseService } from "../../services";
import useFetch from "../../hooks/useFetch";
import Logo from "../Logo";
import Icon from "../icons";
import CourseImage from "../CourseImage";
import { Avatar, LinkButton } from "../ui";
import { publicNav } from "../../config/navigation";

const linkClass = ({ isActive }) =>
  `px-3 py-2 text-sm font-medium transition ${isActive ? "text-white" : "text-slate-300 hover:text-white"}`;

/** Auth actions: sign in / join for guests, dashboard + log out for signed-in users. */
function AuthActions({ stacked = false }) {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const item = stacked ? "flex-1" : "";

  const handleLogout = async () => {
    await logout();
    toast.success("Vous êtes déconnecté.");
    navigate("/login", { replace: true });
  };

  if (loading) return null; // avoid flashing guest buttons while the session is restored

  if (user) {
    return (
      <>
        <LinkButton to="/dashboard" className={item}>
          <Avatar name={user.name} className="h-6 w-6 !bg-white/20 !text-xs !text-white" />
          Tableau de bord
        </LinkButton>
        <button
          type="button"
          onClick={handleLogout}
          className={`${item} rounded-md border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10`}
        >
          Déconnexion
        </button>
      </>
    );
  }
  return (
    <>
      <Link to="/login" className={`${item} rounded-md px-4 py-2 text-center text-sm font-semibold text-slate-200 transition hover:text-white`}>
        Connexion
      </Link>
      <LinkButton to="/register" className={item}>
        S'inscrire
      </LinkButton>
    </>
  );
}

function PublicHeader() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Logo light />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
          {publicNav.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <AuthActions />
        </div>
        <button
          className="rounded-md p-2 text-slate-200 hover:bg-white/10 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Afficher le menu"
          aria-expanded={open}
        >
          <Icon name={open ? "x" : "menu"} className="h-6 w-6" />
        </button>
      </div>
      {open && (
        <div className="space-y-1 border-t border-white/10 px-4 py-3 md:hidden">
          {publicNav.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={(s) => `block ${linkClass(s)}`}>
              {l.label}
            </NavLink>
          ))}
          <div className="flex gap-2 pt-2">
            <AuthActions stacked />
          </div>
        </div>
      )}
    </header>
  );
}

function FooterTitle({ children }) {
  return (
    <p className="text-sm font-semibold text-white">
      {children}
      <span className="mt-2 block h-0.5 w-8 bg-brand-500" />
    </p>
  );
}

const footLink = "transition hover:text-white";

function PublicFooter() {
  const { user } = useAuth();
  const { data: courses } = useFetch(() => courseService.getAll({}, { public: true, silent: true }), []);
  const recent = [...(courses || [])]
    .filter((c) => c.is_published !== false)
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 2);

  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="mx-auto max-w-7xl px-4">
        {/* Call-to-action row */}
        <div className="flex flex-col gap-6 border-b border-white/10 py-12 md:flex-row md:items-center md:justify-between">
          <h2 className="text-2xl font-bold leading-snug text-white sm:text-3xl">
            Commencez gratuitement.<br />Apprenons ensemble.
          </h2>
          <div className="flex flex-wrap gap-3">
            <LinkButton to={user ? "/dashboard" : "/register"}>
              {user ? "Mon tableau de bord" : "Créer un compte gratuit"} <Icon name="arrow" className="h-4 w-4" />
            </LinkButton>
            <Link to="/courses" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">
              Voir les cours
            </Link>
          </div>
        </div>

        {/* Link columns */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed">
              Un espace simple et connecté où élèves, parents et enseignants gèrent l'apprentissage.
            </p>
          </div>
          <div>
            <FooterTitle>Explorer</FooterTitle>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/courses" className={footLink}>Cours</Link></li>
              <li><Link to="/categories" className={footLink}>Catégories</Link></li>
              <li><Link to="/about" className={footLink}>À propos</Link></li>
            </ul>
          </div>
          <div>
            <FooterTitle>Compte</FooterTitle>
            <ul className="mt-4 space-y-2 text-sm">
              {user ? (
                <li><Link to="/dashboard" className={footLink}>Mon tableau de bord</Link></li>
              ) : (
                <>
                  <li><Link to="/login" className={footLink}>Connexion</Link></li>
                  <li><Link to="/register" className={footLink}>Créer un compte</Link></li>
                </>
              )}
            </ul>
          </div>
          <div>
            <FooterTitle>Nouveaux cours</FooterTitle>
            <ul className="mt-4 space-y-4">
              {recent.map((c) => (
                <li key={c.id}>
                  <Link to={`/courses/${c.id}`} className="group flex items-center gap-3">
                    <CourseImage course={c} className="h-12 w-14 shrink-0 rounded" />
                    <span className="line-clamp-2 text-sm font-medium text-slate-200 group-hover:text-white">{c.title}</span>
                  </Link>
                </li>
              ))}
              {courses && recent.length === 0 && <li className="text-sm">Les cours apparaîtront bientôt ici.</li>}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs">© {new Date().getFullYear()} Academia. Tous droits réservés.</p>
      </div>
    </footer>
  );
}

/** Shell for guest pages. `contained` wraps content in the standard max-width container. */
export default function PublicLayout({ contained = true }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className={`flex-1 ${contained ? "mx-auto w-full max-w-7xl px-4 py-8" : ""}`}>
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
