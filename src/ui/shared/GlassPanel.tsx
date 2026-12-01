import type { HTMLAttributes } from 'react';

type Material = 'thin' | 'regular' | 'thick';
const CLS: Record<Material, string> = { thin: 'glass-thin', regular: 'glass', thick: 'glass-thick' };

export function GlassPanel({ material = 'regular', className = '', ...rest }: HTMLAttributes<HTMLDivElement> & { material?: Material }) {
  return <div className={`${CLS[material]} ${className}`} {...rest} />;
}
