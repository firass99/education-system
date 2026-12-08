import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { courseService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { CourseOverview, formatPrice } from '../../components/catalog';
import { Card, EmptyState, LinkButton, PageLoader } from '../../components/ui';

/** Public, read-only course page: information plus a call to action. No enroll/edit/delete here. */
function CourseDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { data: course, loading } = useFetch(() => courseService.getById(id, { public: true, silent: true }), [id]);

  if (loading && !course) return <PageLoader text="Chargement du cours..." />;
  if (!course) {
    return <EmptyState title="Cours introuvable" action={<Link to="/courses" className="text-brand-700 hover:underline">Retour aux cours</Link>} />;
  }

  return (
    <div>
      <Link to="/courses" className="mb-4 inline-block text-sm text-slate-600 hover:text-brand-700">← Retour aux cours</Link>
      <div className="grid gap-6 lg:grid-cols-3">
        <CourseOverview course={course} />
        <Card className="h-fit">
          <p className="text-sm text-slate-500">Prix</p>
          <p className="text-3xl font-bold">{formatPrice(course.price)}</p>
          <div className="mt-4 space-y-3">
            {isAuthenticated ? (
              <LinkButton to={`/dashboard/courses/${course.id}`} className="w-full">Ouvrir dans mon tableau de bord</LinkButton>
            ) : (
              <>
                <LinkButton to="/register" className="w-full">Créer un compte pour s’inscrire</LinkButton>
                <p className="text-center text-sm text-slate-600">
                  Déjà inscrit ? <Link to="/login" className="font-medium text-brand-700 hover:underline">Se connecter</Link>
                </p>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default CourseDetail;
