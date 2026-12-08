import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services';
import AuthShell from '../../components/layouts/AuthShell';
import { Button, Field } from '../../components/ui';

function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '',
    role: 'student', phone: '', address: '', date_of_birth: '', parent_id: '',
  });
  const [parents, setParents] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    authService.getParents().then(setParents).catch(() => {});
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const payload = { ...form };
      Object.keys(payload).forEach((k) => payload[k] === '' && delete payload[k]);
      if (payload.role !== 'student') { delete payload.parent_id; delete payload.date_of_birth; }
      await register(payload);
      toast.success('Compte créé. Bienvenue !');
      navigate('/dashboard');
    } catch (err) {
      const fieldErrors = err.response?.data?.errors || {};
      setErrors(Object.fromEntries(Object.entries(fieldErrors).map(([k, v]) => [k, v[0]])));
    } finally {
      setLoading(false);
    }
  };

  const err = (k) => errors[k];

  return (
    <AuthShell wide title="Créer votre compte" subtitle="Inscrivez-vous comme élève ou parent en moins d’une minute.">
      <div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Je suis" error={err('role')}>
            <select name="role" className="input" value={form.role} onChange={handleChange}>
              <option value="student">Élève</option>
              <option value="parent">Parent / tuteur</option>
            </select>
          </Field>
          <Field label="Nom complet" error={err('name')}>
            <input name="name" className="input" value={form.name} onChange={handleChange} required />
          </Field>
          <Field label="Adresse e-mail" error={err('email')}>
            <input type="email" name="email" className="input" value={form.email} onChange={handleChange} required />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mot de passe" error={err('password')} hint="Au moins 8 caractères">
              <input type="password" name="password" className="input" value={form.password} onChange={handleChange} required />
            </Field>
            <Field label="Confirmer le mot de passe">
              <input type="password" name="password_confirmation" className="input" value={form.password_confirmation} onChange={handleChange} required />
            </Field>
          </div>

          {form.role === 'student' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Parent / tuteur (facultatif)" error={err('parent_id')}>
                <select name="parent_id" className="input" value={form.parent_id} onChange={handleChange}>
                  <option value="">Aucun</option>
                  {parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Field>
              <Field label="Date de naissance" error={err('date_of_birth')}>
                <input type="date" name="date_of_birth" className="input" value={form.date_of_birth} onChange={handleChange} />
              </Field>
            </div>
          )}

          <Field label="Téléphone" error={err('phone')}>
            <input name="phone" className="input" value={form.phone} onChange={handleChange} />
          </Field>
          <Field label="Adresse" error={err('address')}>
            <textarea name="address" rows="2" className="input" value={form.address} onChange={handleChange} />
          </Field>

          <Button type="submit" loading={loading} className="w-full py-2.5">Créer mon compte</Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-600">
          Déjà inscrit ? <Link to="/login" className="font-medium text-brand-700 hover:underline">Se connecter</Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default Register;
