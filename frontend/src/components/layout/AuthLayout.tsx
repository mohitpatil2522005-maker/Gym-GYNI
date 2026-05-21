import { Link } from "react-router-dom";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 text-center">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          Gym GYNI
        </Link>
        <p className="mt-1 text-sm text-ink-muted">
          Smart nutrition for gym beginners
        </p>
      </div>

      <div className="card w-full max-w-md">
        <h1 className="text-xl font-semibold text-ink">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
        )}
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 border-t border-surface-border pt-4">{footer}</div>}
      </div>
    </div>
  );
}
