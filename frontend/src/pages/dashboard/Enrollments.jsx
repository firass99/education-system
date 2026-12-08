import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { enrollmentService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { Button, Card, ConfirmModal, EmptyState, Field, LinkButton, Modal, PageHeader, PageLoader, ProgressBar, StatusBadge, Table } from '../../components/ui';

function Enrollments() {
  const { isAdmin, isStudent, isTeacher, isParent } = useAuth();
  const { data, loading, reload } = useFetch(() => enrollmentService.getAll(), []);
  const [dropping, setDropping] = useState(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [edit, setEdit] = useState({ progress: 0, grade: '' });

  if (loading && !data) return <PageLoader />;
  const rows = (data || []).filter((e) => e.status !== 'dropped');

  const drop = async () => {
    setBusy(true);
    try {
      await enrollmentService.drop(dropping.id);
      toast.success('Inscription annulée.');
      setDropping(null);
      reload();
    } catch (e) { /* interceptor toast */ } finally { setBusy(false); }
  };

  const openEdit = (row) => {
    setEditing(row);
    setEdit({ progress: row.progress, grade: row.grade ?? '' });
  };

  const saveEdit = async () => {
    setBusy(true);
    try {
      await enrollmentService.updateProgress(editing.id, {
        progress: Number(edit.progress),
        grade: edit.grade === '' ? null : Number(edit.grade),
      });
      toast.success('Inscription mise à jour.');
      setEditing(null);
      reload();
    } catch (e) { /* interceptor toast */ } finally { setBusy(false); }
  };

  const columns = [
    (isAdmin() || isTeacher() || isParent()) && { key: 'student', header: 'Élève', render: (r) => r.student?.name },
    { key: 'course', header: 'Cours', render: (r) => <Link className="font-medium text-brand-700 hover:underline" to={`/dashboard/courses/${r.course?.id}`}>{r.course?.title}</Link> },
    { key: 'status', header: 'Statut', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'progress', header: 'Progression', render: (r) => <div className="w-32"><ProgressBar value={r.progress} /><span className="text-xs text-slate-500">{r.progress} %</span></div> },
    { key: 'grade', header: 'Note', render: (r) => (r.grade != null ? `${r.grade} %` : '—') },
    {
      key: 'actions', header: '',
      render: (r) => (
        <div className="flex gap-2">
          {isAdmin() && <Button variant="secondary" onClick={() => openEdit(r)}>Modifier</Button>}
          {r.status === 'active' && (isAdmin() || isStudent()) && <Button variant="ghost" className="text-red-600" onClick={() => setDropping(r)}>Abandonner</Button>}
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <div>
      <PageHeader title={isAdmin() ? 'Toutes les inscriptions' : isTeacher() ? 'Inscriptions à mes cours' : isParent() ? 'Inscriptions de mes enfants' : 'Mes inscriptions'} />
      {rows.length === 0 ? (
        <EmptyState title="Aucune inscription pour le moment" action={<LinkButton to="/dashboard/courses">Voir les cours</LinkButton>} />
      ) : (
        <Card><Table rows={rows} columns={columns} /></Card>
      )}

      <ConfirmModal
        open={!!dropping}
        title="Abandonner le cours"
        message={`Abandonner « ${dropping?.course?.title} » ? Vous pourrez vous réinscrire plus tard, mais la progression sera remise à zéro.`}
        confirmText="Abandonner"
        loading={busy}
        onConfirm={drop}
        onClose={() => setDropping(null)}
      />

      <Modal
        open={!!editing}
        title={`Modifier ${editing?.student?.name} — ${editing?.course?.title}`}
        onClose={() => setEditing(null)}
        footer={<><Button variant="secondary" onClick={() => setEditing(null)}>Annuler</Button><Button loading={busy} onClick={saveEdit}>Enregistrer</Button></>}
      >
        <div className="space-y-4">
          <Field label="Progression (0-100)" hint="À 100, le cours est marqué comme terminé">
            <input type="number" min="0" max="100" className="input" value={edit.progress} onChange={(e) => setEdit({ ...edit, progress: e.target.value })} />
          </Field>
          <Field label="Note (0-100)">
            <input type="number" min="0" max="100" className="input" value={edit.grade} onChange={(e) => setEdit({ ...edit, grade: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  );
}

export default Enrollments;
