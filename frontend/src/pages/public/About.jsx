import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Icon from '../../components/icons';
import { Card, LinkButton } from '../../components/ui';

const values = [
  { icon: 'cap', title: "L'élève d'abord", text: 'Chaque écran aide les élèves à trouver, suivre et terminer leurs cours.' },
  { icon: 'users', title: 'Pensé pour les familles', text: "Les parents suivent l'apprentissage de leurs enfants sans dépendre de l'administration." },
  { icon: 'shield', title: 'Sécurisé par rôle', text: 'Chacun voit et modifie uniquement ce qui le concerne, selon son rôle.' },
];

export default function About() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-slate-900">À propos d'Academia</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Academia est une plateforme de gestion scolaire qui réunit les cours, les inscriptions et le suivi de la progression pour les élèves, les parents, les enseignants et les administrateurs.
        </p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {values.map((v) => (
          <Card key={v.title}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon name={v.icon} className="h-6 w-6" /></span>
            <h2 className="mt-4 font-semibold text-slate-900">{v.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{v.text}</p>
          </Card>
        ))}
      </div>
      <div className="mt-12 text-center">
        <LinkButton to={isAuthenticated ? '/dashboard' : '/register'} className="px-6 py-3 text-base">{isAuthenticated ? 'Mon tableau de bord' : 'Rejoindre Academia'}</LinkButton>
      </div>
    </div>
  );
}
