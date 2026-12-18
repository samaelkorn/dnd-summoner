import type { ReactNode } from 'react';

export function ExternalLink({
  href,
  children,
  className = ''
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      className={`entity-link${className ? ` ${className}` : ''}`}
      href={href}
      target="_blank"
      rel="noreferrer noopener"
    >
      {children}
      <span className="entity-link-mark" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}
