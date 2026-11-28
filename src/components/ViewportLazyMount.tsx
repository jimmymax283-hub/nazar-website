import React, { Suspense, useEffect, useRef, useState } from 'react';

interface ViewportLazyMountProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  rootMargin?: string;
  className?: string;
}

export const ViewportLazyMount: React.FC<ViewportLazyMountProps> = ({
  children,
  fallback,
  rootMargin = '450px',
  className,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    if (shouldMount) return;
    const el = hostRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount, rootMargin]);

  return (
    <div ref={hostRef} className={className}>
      {shouldMount ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
};
