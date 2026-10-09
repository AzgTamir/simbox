import { type ReactNode } from 'react';

/** The top of every page: a small eyebrow, the page's one h1, and its buttons. */
export function WorkHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="work-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      {children && <div className="head-actions">{children}</div>}
    </div>
  );
}
