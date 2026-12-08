import { useState } from 'react';
import { cn } from '../lib/utils';

export default function Photo({ src, alt, className }) {
  const [failed, setFailed] = useState(null);
  return (
    <div className={cn('overflow-hidden bg-gradient-to-br from-brand to-accent', className)}>
      {failed !== src && (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(src)}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
      )}
    </div>
  );
}
