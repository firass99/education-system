import React from 'react';
import Logo from '../Logo';
import Icon from '../icons';
import { classroomImage } from '../../config/images';

const points = [
  'Suivez la progression et les notes en temps réel',
  'Les parents suivent chaque enfant au même endroit',
  'Parcourez tout le catalogue avant de vous inscrire',
];

/** Split-screen layout shared by Login and Register. */
export default function AuthShell({ title, subtitle, children, wide = false }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <img src={classroomImage} alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
        <div className="absolute inset-0 bg-brand-900/85" aria-hidden="true" />
        <div className="relative"><Logo light /></div>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">L'apprentissage, organisé pour toute la famille.</h2>
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-brand-100">
                <Icon name="check" className="h-5 w-5 shrink-0 text-white" /> {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-200">© {new Date().getFullYear()} Academia</p>
      </div>

      <div className="flex items-center justify-center px-4 py-10">
        <div className={`w-full ${wide ? 'max-w-xl' : 'max-w-md'}`}>
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
