import React, { useState } from 'react';
import Icon from './icons';
import { categoryImage } from '../config/images';

const fallbackColors = ['bg-brand-600', 'bg-sky-600', 'bg-emerald-600', 'bg-amber-500'];

/**
 * Course thumbnail. Uses the course's own image; when it is missing (or is an old random
 * placeholder) a real photo matching the course's category is used, and if that fails
 * to load a solid colour with an icon is shown.
 */
export default function CourseImage({ course, className = 'h-40 w-full' }) {
  const [failed, setFailed] = useState(false);
  const own = course?.image && !course.image.includes('picsum.photos') ? course.image : null;
  const src = own || categoryImage(course?.category || { id: course?.category_id }, 800);
  const color = fallbackColors[Number(course?.id || 0) % fallbackColors.length];

  if (failed) {
    return (
      <div className={`flex items-center justify-center ${color} text-white/80 ${className}`} role="img" aria-label={course?.title}>
        <Icon name="book" className="h-10 w-10" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={course?.title || 'Cours'}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`bg-slate-200 object-cover ${className}`}
    />
  );
}
