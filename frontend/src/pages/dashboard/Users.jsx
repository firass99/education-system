import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { userService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { Button, Card, ConfirmModal, Field, Modal, PageHeader, RoleBadge, Table, roleLabel } from '../../components/ui';

const blank = { name: '', email: '', password: '', role_id: '', parent_id: '', phone: '' };

function Users() {
  const { user: me } = useAuth();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [query, setQuery] = useState({ search: '', role: '' });
  const [roles, setRoles] = useState([]);
  const [parents, setParents] = useState([]);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setQuery({ search, role }), 300);
    return () => clearTimeout(t);
  }, [search, role]);

  const { data: users, loading, reload } = useFetch(() => {
    const params = Object.fromEntries(Object.entries(query).filter(([, v]) => v));
    return userService.getAll(params);
  }, [query]);

  useEffect(() => {
    userService.getRoles().then(setRoles).catch(() => {});
    userService.getAll({ role: 'parent' }).then(setParents).catch(() => {});
  }, []);

  const studentRoleId = roles.find((r) => r.name === 'student')?.id;
  const isStudentForm = form && String(form.role_id) === String(studentRoleId);

  const openEdit = (u) => {
    setErrors({});
    setForm({ id: u.id, name: u.name, email: u.email, password: '', role_id: u.role_id, parent_id: u.parent_id || '', phone: u.phone || '' });
  };

  const save = async () => {
    setBusy(true);
    setErrors({});
    const { id, ...rest } = form;
    const payload = { ...rest, parent_id: isStudentForm ? rest.parent_id || null : null, phone: rest.phone || null };
    if (!payload.password) delete payload.password;
    try {
      if (id) await userService.update(id, payload); else await userService.create(payload);
      toast.success(id ? 'Utilisateur mis à jour.' : 'Utilisateur créé.');
      setForm(null);
      reload();
    } catch (err) {
      const fe = err.response?.data?.errors || {};
      setErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v[0]])));
    } finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await userService.delete(deleting.id);
      toast.success('Utilisateur supprimé.');
      setDeleting(null);
      reload();
    } catch (e) { setDeleting(null); } finally { setBusy(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <PageHeader
        title="Utilisateurs"
        subtitle="Gérez les comptes et les rôles"
        actions={<Button onClick={() => { setErrors({}); setForm(blank); }}>+ Nouvel utilisateur</Button>}
      />
      <Card className="mb-4 grid gap-3 sm:grid-cols-3">
        <input className="input sm:col-span-2" placeholder="Rechercher par nom ou e-mail..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Tous les rôles</option>
          {Object.entries(roleLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </Card>
      <Card>
        <Table
          rows={users || []}
          empty={loading ? 'Chargement...' : 'Aucun utilisateur trouvé'}
          columns={[
            { key: 'name', header: 'Nom' },
            { key: 'email', header: 'E-mail' },
            { key: 'role', header: 'Rôle', render: (u) => <RoleBadge role={u.role?.name} /> },
            { key: 'phone', header: 'Téléphone', render: (u) => u.phone || '—' },
            {
              key: 'actions', header: '',
              render: (u) => (
                <div className="flex gap-1">
                  <Button variant="ghost" onClick={() => openEdit(u)}>Modifier</Button>
                  {u.id !== me.id && <Button variant="ghost" className="text-red-600" onClick={() => setDeleting(u)}>Supprimer</Button>}
                </div>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={!!form}
        title={form?.id ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
        onClose={() => setForm(null)}
        footer={<><Button variant="secondary" onClick={() => setForm(null)}>Annuler</Button><Button loading={busy} onClick={save}>Enregistrer</Button></>}
      >
        {form && (
          <div className="space-y-4">
            <Field label="Nom" error={errors.name}><input className="input" value={form.name} onChange={set('name')} /></Field>
            <Field label="Adresse e-mail" error={errors.email}><input type="email" className="input" value={form.email} onChange={set('email')} /></Field>
            <Field label={form.id ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe'} error={errors.password}>
              <input type="password" className="input" value={form.password} onChange={set('password')} />
            </Field>
            <Field label="Rôle" error={errors.role_id}>
              <select className="input" value={form.role_id} onChange={set('role_id')} disabled={form.id === me.id}>
                <option value="">Choisir...</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{roleLabel[r.name] || r.name}</option>)}
              </select>
            </Field>
            {isStudentForm && (
              <Field label="Parent" error={errors.parent_id}>
                <select className="input" value={form.parent_id} onChange={set('parent_id')}>
                  <option value="">Aucun</option>
                  {parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Field>
            )}
            <Field label="Téléphone" error={errors.phone}><input className="input" value={form.phone} onChange={set('phone')} /></Field>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!deleting}
        title="Supprimer l'utilisateur"
        message={`Supprimer ${deleting?.name} ? Cette action est irréversible.`}
        confirmText="Supprimer"
        loading={busy}
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

export default Users;
