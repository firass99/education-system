import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { courseService, enrollmentService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { CourseOverview, formatPrice } from '../../components/catalog';
import { Button, Card, ConfirmModal, EmptyState, LinkButton, PageLoader, ProgressBar, StatusBadge } from '../../components/ui';

/** Dashboard course page: enroll (students), edit/delete (admins). */
function CourseDetail() {
  const { id } = useParams();
  const { isAdmin, isStudent } = useAuth();
  const navigate = useNavigate();
  const { data: course, loading, reload } = useFetch(() => courseService.getById(id), [id]);
  const [enrolling, setEnrolling] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (loading && !course) return <PageLoader text="Chargement du cours..." />;
  if (!course) return <EmptyState title="Cours introuvable" action={<Link to="/dashboard/courses" className="text-brand-700 hover:underline">Retour aux cours</Link>} />;

  const enrollment = course.enrollment;
  const canEnroll = isStudent() && !enrollment && course.is_published;
  const full = course.max_students && course.enrollments_count >= course.max_students;

  const enroll = async () => {
    setEnrolling(true);
    try {
      await enrollmentService.enroll(course.id);
      toast.success('Vous êtes maintenant inscrit à ce cours !');
      reload();
    } catch (e) { /* toast shown by interceptor */ } finally { setEnrolling(false); }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await courseService.delete(course.id);
      toast.success('Cours supprimé.');
      navigate('/dashboard/courses');
    } catch (e) { setDeleting(false); setConfirmDelete(false); }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Link to="/dashboard/courses" className="text-sm text-slate-600 hover:text-brand-700">← Retour aux cours</Link>
        {isAdmin() && (
          <div className="flex gap-2">
            <LinkButton to={`/dashboard/courses/${course.id}/edit`} variant="secondary">Modifier</LinkButton>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>Supprimer</Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <CourseOverview course={course} extraBadges={enrollment && <StatusBadge status={enrollment.status} />}>
          {enrollment && (
            <div className="mt-6 rounded-lg bg-slate-50 p-4">
              <h3 className="font-semibold">Votre progression</h3>
              <div className="mt-2"><ProgressBar value={enrollment.progress} /></div>
              <p className="mt-1 text-sm text-slate-600">{enrollment.progress} % terminé</p>
              {enrollment.grade != null && <p className="mt-1 text-sm">Note : <strong>{enrollment.grade} %</strong></p>}
            </div>
          )}
        </CourseOverview>

        <Card className="h-fit">
          <p className="text-sm text-slate-500">Prix</p>
          <p className="text-3xl font-bold">{formatPrice(course.price)}</p>
          <div className="mt-4 space-y-3">
            {canEnroll && <Button className="w-full" loading={enrolling} disabled={!!full} onClick={enroll}>{full ? 'Cours complet' : "S'inscrire"}</Button>}
            {enrollment && <LinkButton to="/dashboard/enrollments" variant="secondary" className="w-full">Voir mes inscriptions</LinkButton>}
            {!canEnroll && !enrollment && !isAdmin() && (
              <p className="text-sm text-slate-500">{isStudent() ? "Ce cours n'est pas ouvert aux inscriptions." : 'Seuls les comptes élèves peuvent s’inscrire aux cours.'}</p>
            )}
          </div>
        </Card>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Supprimer le cours"
        message={`Supprimer « ${course.title} » ? Ses inscriptions seront aussi supprimées. Cette action est irréversible.`}
        confirmText="Supprimer"
        loading={deleting}
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}

export default CourseDetail;
