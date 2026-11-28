import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/format";
import { LogoMark } from "@/components/layout/Logo";
import { AuthScene } from "./AuthScene";

const BACKDROP = {
  login: "/images/auth-terminal.jpg",
  signup: "/images/auth-yard.jpg",
} as const;

export function AuthLayout({
  variant,
  title,
  subtitle,
  children,
  footer,
}: {
  variant: "login" | "signup";
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="auth-shell">
      <div aria-hidden className="auth-backdrop" style={{ backgroundImage: `url(${BACKDROP[variant]})` }} />
      <div aria-hidden className="auth-veil" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1400px] items-stretch px-3 py-3 sm:px-6 sm:py-6 lg:items-center lg:px-10 lg:py-10">
        <div className="auth-sheet grid w-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
          <div className="flex flex-col px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12 xl:px-14">
            <header className="flex items-center justify-between gap-4">
              <Link to="/" className="flex items-center gap-2.5">
                <LogoMark size={30} />
                <span className="leading-none">
                  <span className="auth-ink block font-display text-[14px] font-bold tracking-[0.18em]">PORTSYNC</span>
                  <span className="auth-faint mt-1 block font-mono text-[8px] uppercase tracking-[0.16em]">
                    Smart port operations
                  </span>
                </span>
              </Link>
              <Link
                to="/"
                className="auth-muted inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-line px-3 text-[11.5px] font-medium transition-colors hover:border-line-strong hover:text-[color:rgb(var(--auth-fg))]"
              >
                <ArrowLeft size={13} /> Home
              </Link>
            </header>

            <div className="mt-8 sm:mt-10">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden
                  className="h-2.5 w-2.5"
                  style={{ background: "rgb(var(--auth-accent))" }}
                />
                <span className="auth-faint font-mono text-[9.5px] uppercase tracking-[0.2em]">
                  {variant === "login" ? "Operator access" : "Read-only access"}
                </span>
              </div>
              <h1 className="editorial-title auth-ink mt-4 text-[40px] sm:text-[48px] xl:text-[54px]">{title}</h1>
              <div className="auth-muted mt-3.5 max-w-[46ch] text-[13px] leading-relaxed">{subtitle}</div>
            </div>

            <div className="mt-8 flex-1">{children}</div>

            <div className="mt-8">
              <div className="auth-muted border-t border-line pt-5 text-[12px]">{footer}</div>
              <p className="auth-faint mt-4 font-mono text-[8.5px] uppercase leading-relaxed tracking-[0.14em]">
                Demonstration environment · operational data is simulated
              </p>
            </div>
          </div>

          <AuthScene variant={variant} />
        </div>
      </div>
    </div>
  );
}

export function AuthField({
  label,
  hint,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode; error?: string }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={props.id} className="auth-muted font-mono text-[10px] uppercase tracking-[0.16em]">
          {label}
        </label>
        {hint ? <span className="auth-faint text-[11px]">{hint}</span> : null}
      </div>
      <input
        {...props}
        aria-invalid={error ? true : undefined}
        className={cn("auth-input", error && "is-error", props.className)}
      />
      {error ? <p className="mt-1.5 text-[11px] auth-danger">{error}</p> : null}
    </div>
  );
}

export function PasswordField({
  label,
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
  hint,
  id,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  hint?: ReactNode;
  id: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="auth-muted font-mono text-[10px] uppercase tracking-[0.16em]">
          {label}
        </label>
        {hint ? <span className="auth-faint text-[11px]">{hint}</span> : null}
      </div>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          className={cn("auth-input pr-11", error && "is-error")}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="auth-faint absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[3px] transition-colors hover:text-[color:rgb(var(--auth-fg))]"
          aria-label={visible ? "Hide password" : "Show password"}
          tabIndex={-1}
        >
          {visible ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      {error ? <p className="mt-1.5 text-[11px] auth-danger">{error}</p> : null}
    </div>
  );
}