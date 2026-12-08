import React from 'react';
import { Link } from 'react-router-dom';
import { categoryService, dashboardService, enrollmentService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import Icon from '../../components/icons';
import CourseImage from '../../components/CourseImage';
import { BarList, ColumnChart, DonutChart, TrendChart, chartColors } from '../../components/charts';
import {
  Badge, Card, EmptyState, LinkButton, PageHeader, ProgressBar, SectionTitle, Skeleton, StatCard, StatusBadge, Table, formatDate,
} from '../../components/ui';

const pct = (v) => `${Math.round(v)} %`;
const statusSlices = (active, completed, dropped) => [
  { label: 'En cours', value: active, color: chartColors.active },
  { label: 'Terminés', value: completed, color: chartColors.completed },
  { label: 'Abandonnés', value: dropped, color: chartColors.dropped },
];

/** Enrollments per month for the last `n` months (oldest first). */
function monthlyTrend(enrollments, n = 6) {
  const now = new Date();
  const buckets = Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString('fr-FR', { month: 'short' }), value: 0 };
  });
  enrollments.forEach((e) => {
    const raw = e.enrolled_at || e.created_at;
    if (!raw) return;
    const d = new Date(raw);
    const b = buckets.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (b) b.value += 1;
  });
  return buckets;
}

const linkCls = 'text-sm font-medium text-brand-700 hover:underline';

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
      <div className="grid gap-6 lg:grid-cols-3"><Skeleton className="h-72 lg:col-span-2" /><Skeleton className="h-72" /></div>
    </div>
  );
}

function AdminDashboard({ stats, enrollments, categories }) {
  const dropped = Math.max(stats.total_enrollments - stats.active_enrollments - stats.completed_enrollments, 0);
  const completionRate = stats.total_enrollments ? Math.round((stats.completed_enrollments / stats.total_enrollments) * 100) : 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Élèves" value={stats.total_students} icon="cap" hint={`${stats.total_parents} parents`} />
        <StatCard label="Cours publiés" value={`${stats.published_courses}/${stats.total_courses}`} icon="book" tone="amber" hint={`${stats.total_categories} catégories`} />
        <StatCard label="Inscriptions en cours" value={stats.active_enrollments} icon="list" tone="sky" hint={`${stats.total_enrollments} au total`} />
        <StatCard label="Taux de réussite" value={`${completionRate} %`} icon="trophy" tone="green" hint={`${stats.completed_enrollments} cours terminés`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle>Inscriptions sur les 6 derniers mois</SectionTitle>
          <TrendChart data={monthlyTrend(enrollments)} />
        </Card>
        <Card>
          <SectionTitle>Statut des inscriptions</SectionTitle>
          <DonutChart data={statusSlices(stats.active_enrollments, stats.completed_enrollments, dropped)} centerLabel="Inscriptions" />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle action={<Link to="/dashboard/courses" className={linkCls}>Tous les cours</Link>}>Cours populaires</SectionTitle>
          <BarList data={stats.popular_courses.map((c) => ({ label: c.title, value: c.enrollments_count }))} format={(v) => `${v} en cours`} />
        </Card>
        <Card>
          <SectionTitle action={<Link to="/dashboard/categories" className={linkCls}>Gérer</Link>}>Cours par catégorie</SectionTitle>
          <BarList
            color={chartColors.teal}
            data={categories.map((c) => ({ label: c.name, value: c.courses_count || 0 })).sort((a, b) => b.value - a.value).slice(0, 6)}
            format={(v) => `${v} cours`}
          />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle action={<Link to="/dashboard/enrollments" className={linkCls}>Tout voir</Link>}>Inscriptions récentes</SectionTitle>
          <Table
            rows={stats.recent_enrollments}
            empty="Aucune inscription pour le moment"
            columns={[
              { key: 'student', header: 'Élève', render: (r) => r.student?.name },
              { key: 'course', header: 'Cours', render: (r) => r.course?.title },
              { key: 'status', header: 'Statut', render: (r) => <StatusBadge status={r.status} /> },
              { key: 'enrolled_at', header: 'Date', render: (r) => formatDate(r.enrolled_at || r.created_at) },
            ]}
          />
        </Card>
        <Card>
          <SectionTitle>Actions rapides</SectionTitle>
          <div className="flex flex-col gap-2">
            <LinkButton to="/dashboard/courses/create"><Icon name="plus" className="h-4 w-4" /> Nouveau cours</LinkButton>
            <LinkButton to="/dashboard/categories" variant="secondary">Gérer les catégories</LinkButton>
            <LinkButton to="/dashboard/users" variant="secondary">Gérer les utilisateurs</LinkButton>
          </div>
        </Card>
      </div>
    </>
  );
}

function TeacherDashboard({ stats }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Mes cours" value={stats.total_courses} icon="book" hint={`${stats.published_courses} publiés`} />
        <StatCard label="Élèves" value={stats.total_students} icon="users" tone="sky" hint={`${stats.active_enrollments} inscriptions en cours`} />
        <StatCard label="Cours terminés" value={stats.completed} icon="trophy" tone="green" />
        <StatCard label="Moyenne des notes" value={stats.average_grade ? pct(stats.average_grade) : '—'} icon="chart" tone="amber" hint={`Progression moyenne : ${pct(stats.average_progress)}`} />
      </div>

      {stats.courses.length === 0 ? (
        <div className="mt-6"><EmptyState title="Aucun cours attribué" text="Un administrateur peut vous attribuer des cours." /></div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <SectionTitle>Élèves inscrits par cours</SectionTitle>
              <BarList data={stats.courses.map((c) => ({ label: c.title, value: c.active_count }))} format={(v) => `${v} en cours`} />
            </Card>
            <Card>
              <SectionTitle>Statut des inscriptions</SectionTitle>
              <DonutChart
                data={statusSlices(stats.active_enrollments, stats.completed, 0).slice(0, 2)}
                centerLabel="Inscriptions"
              />
            </Card>
          </div>

          <SectionTitle action={<Link to="/dashboard/courses" className={linkCls}>Catalogue</Link>}>
            <span className="mt-8 block">Mes cours</span>
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {stats.courses.map((c) => (
              <Card key={c.id} className="overflow-hidden !p-0">
                <CourseImage course={c} className="h-32 w-full" />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{c.title}</h3>
                    {!c.is_published && <Badge color="amber">Non publié</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{c.category?.name}</p>
                  <p className="mt-3 text-sm text-slate-600">
                    {c.active_count} en cours · {c.completed_count} terminé{c.completed_count > 1 ? 's' : ''}
                    {c.max_students ? ` · ${c.max_students} places` : ''}
                  </p>
                  <Link to={`/dashboard/courses/${c.id}`} className={`mt-3 inline-block ${linkCls}`}>Voir le cours →</Link>
                </div>
              </Card>
            ))}
          </div>

          <Card className="mt-6">
            <SectionTitle action={<Link to="/dashboard/enrollments" className={linkCls}>Tout voir</Link>}>Inscriptions récentes</SectionTitle>
            <Table
              rows={stats.recent_enrollments}
              empty="Aucune inscription pour le moment"
              columns={[
                { key: 'student', header: 'Élève', render: (r) => r.student?.name },
                { key: 'course', header: 'Cours', render: (r) => r.course?.title },
                { key: 'status', header: 'Statut', render: (r) => <StatusBadge status={r.status} /> },
                { key: 'progress', header: 'Progression', render: (r) => `${r.progress} %` },
                { key: 'enrolled_at', header: 'Date', render: (r) => formatDate(r.enrolled_at || r.created_at) },
              ]}
            />
          </Card>
        </>
      )}
    </>
  );
}

function StudentDashboard({ stats }) {
  const list = stats.enrollments.filter((e) => e.status !== 'dropped');
  const dropped = stats.enrollments.length - list.length;
  const active = list.filter((e) => e.status === 'active');

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Cours suivis" value={stats.total_enrolled} icon="book" />
        <StatCard label="Terminés" value={stats.completed} icon="trophy" tone="green" />
        <StatCard label="En cours" value={stats.in_progress} icon="clock" tone="amber" />
        <StatCard label="Moyenne" value={stats.average_grade ? pct(stats.average_grade) : '—'} icon="chart" tone="sky" hint={`Progression moyenne : ${pct(stats.average_progress)}`} />
      </div>

      {stats.enrollments.length > 0 && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <SectionTitle>Progression par cours</SectionTitle>
            <ColumnChart data={active.map((e) => ({ label: e.course?.title, value: Number(e.progress) || 0 }))} empty="Aucun cours en cours" />
          </Card>
          <Card>
            <SectionTitle>Mes cours par statut</SectionTitle>
            <DonutChart data={statusSlices(stats.in_progress, stats.completed, dropped)} centerLabel="Cours" />
          </Card>
        </div>
      )}

      <SectionTitle action={<Link to="/dashboard/courses" className={linkCls}>Parcourir le catalogue</Link>}>
        <span className="mt-8 block">Mes cours</span>
      </SectionTitle>
      {list.length === 0 ? (
        <EmptyState title="Aucun cours pour le moment" text="Parcourez le catalogue et inscrivez-vous à votre premier cours." action={<LinkButton to="/dashboard/courses">Voir les cours</LinkButton>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((enr) => (
            <Card key={enr.id} className="overflow-hidden !p-0">
              <CourseImage course={enr.course} className="h-32 w-full" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">{enr.course?.title}</h3>
                  <StatusBadge status={enr.status} />
                </div>
                <p className="mt-1 text-sm text-slate-500">{enr.course?.category?.name}</p>
                <div className="mt-4"><ProgressBar value={enr.progress} /></div>
                <p className="mt-1 text-xs text-slate-500">{enr.progress} % terminé{enr.grade != null ? ` · note ${enr.grade} %` : ''}</p>
                <Link to={`/dashboard/courses/${enr.course?.id}`} className={`mt-3 inline-block ${linkCls}`}>Voir le cours →</Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

function ParentDashboard({ stats }) {
  const totalEnrolled = stats.children.reduce((s, c) => s + c.total_enrolled, 0);
  const totalCompleted = stats.children.reduce((s, c) => s + c.completed, 0);
  const active = stats.enrollments.filter((e) => e.status === 'active').length;
  const dropped = stats.enrollments.filter((e) => e.status === 'dropped').length;

  if (stats.children.length === 0) {
    return <EmptyState title="Aucun enfant relié" text="Demandez à un administrateur de relier les comptes de vos enfants." />;
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Enfants" value={stats.children.length} icon="users" />
        <StatCard label="Inscriptions" value={totalEnrolled} icon="book" tone="sky" />
        <StatCard label="Terminés" value={totalCompleted} icon="trophy" tone="green" />
        <StatCard label="En cours" value={active} icon="clock" tone="amber" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle>Progression moyenne par enfant</SectionTitle>
          <ColumnChart data={stats.children.map((c) => ({ label: c.student.name, value: Math.round(c.average_progress) }))} />
        </Card>
        <Card>
          <SectionTitle>Statut des inscriptions</SectionTitle>
          <DonutChart data={statusSlices(active, totalCompleted, dropped)} centerLabel="Inscriptions" />
        </Card>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.children.map((c) => (
          <Card key={c.student.id}>
            <h3 className="font-semibold">{c.student.name}</h3>
            <p className="text-sm text-slate-500">{c.student.email}</p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
              <div><dt className="text-slate-500">Inscrit</dt><dd className="font-bold">{c.total_enrolled}</dd></div>
              <div><dt className="text-slate-500">Terminés</dt><dd className="font-bold">{c.completed}</dd></div>
              <div><dt className="text-slate-500">Moyenne</dt><dd className="font-bold">{c.average_grade ? pct(c.average_grade) : '—'}</dd></div>
            </dl>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <SectionTitle action={<Link to="/dashboard/children" className={linkCls}>Détails</Link>}>Inscriptions</SectionTitle>
        <Table
          rows={stats.enrollments}
          empty="Aucune inscription pour le moment"
          columns={[
            { key: 'student', header: 'Élève', render: (r) => r.student?.name },
            { key: 'course', header: 'Cours', render: (r) => r.course?.title },
            { key: 'status', header: 'Statut', render: (r) => <StatusBadge status={r.status} /> },
            { key: 'progress', header: 'Progression', render: (r) => `${r.progress} %` },
            { key: 'grade', header: 'Note', render: (r) => (r.grade != null ? `${r.grade} %` : '—') },
          ]}
        />
      </Card>
    </>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const role = user?.role?.name;

  // Admin additionally pulls all enrollments (trend chart) and categories (distribution chart)
  const { data, loading } = useFetch(async () => {
    const stats = await dashboardService.getStats();
    if (role !== 'admin') return { stats };
    const [enrollments, categories] = await Promise.all([enrollmentService.getAll(), categoryService.getAll()]);
    return { stats, enrollments, categories };
  }, [role]);

  if (loading && !data) return <DashboardSkeleton />;
  if (!data) return <EmptyState title="Impossible de charger le tableau de bord" text="Veuillez réessayer plus tard." />;

  const subtitles = {
    admin: "Vue d'ensemble et activité de la plateforme.",
    teacher: 'Vos cours et vos élèves en un coup d’œil.',
    student: 'Votre apprentissage en un coup d’œil.',
    parent: 'Comment se portent vos enfants.',
  };

  return (
    <div>
      <PageHeader title={`Bonjour, ${user?.name?.split(' ')[0]}`} subtitle={subtitles[role]} />
      {role === 'admin' && <AdminDashboard stats={data.stats} enrollments={data.enrollments} categories={data.categories} />}
      {role === 'teacher' && <TeacherDashboard stats={data.stats} />}
      {role === 'student' && <StudentDashboard stats={data.stats} />}
      {role === 'parent' && <ParentDashboard stats={data.stats} />}
    </div>
  );
}

export default Dashboard;
