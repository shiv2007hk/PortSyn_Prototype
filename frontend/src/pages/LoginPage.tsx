import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, ArrowUpRight, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { DEMO_ACCOUNTS, type DemoAccount } from "@/lib/rbac";
import { cn } from "@/lib/format";
import { AuthField, AuthLayout, PasswordField } from "@/components/auth/AuthLayout";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string>("super_admin");

  if (user) return <Navigate to="/app" replace />;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    setServerError(null);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password, remember);
      navigate("/app", { replace: true });
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Sign in failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc: DemoAccount) => {
    setSelectedDemo(acc.role);
    setEmail(acc.email);
    setPassword("PortSync2026!");
    setErrors({});
    setServerError(null);
  };

  const quickLoginAs = async (acc: DemoAccount) => {
    setSelectedDemo(acc.role);
    setEmail(acc.email);
    setPassword("PortSync2026!");
    setErrors({});
    setServerError(null);
    setLoading(true);
    try {
      await login(acc.email, "PortSync2026!", remember);
      navigate("/app", { replace: true });
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Sign in failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      variant="login"
      title="Welcome back."
      subtitle={
        <>
          Sign in to the Terminal 2 operations workspace.
          <span className="auth-faint mt-1 block text-[11.5px]">
            Session access is role-verified on the server and audited.
          </span>
        </>
      }
      footer={
        <>
          New to PortSync?{" "}
          <Link
            to="/signup"
            className="font-medium text-[color:rgb(var(--auth-accent))] transition-colors hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[4px] border border-[color:rgb(var(--auth-danger)/0.35)] bg-[rgb(var(--auth-danger)/0.08)] px-3 py-2.5 text-[12px] leading-relaxed auth-danger"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{serverError}</span>
          </div>
        ) : null}

        <AuthField
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={setPassword}
          error={errors.password}
          hint={
            <button
              type="button"
              onClick={() => setForgot((value) => !value)}
              className="transition-colors hover:text-[color:rgb(var(--auth-fg))]"
            >
              Forgot password?
            </button>
          }
        />

        {forgot ? (
          <div className="auth-muted rounded-[4px] border border-line px-3.5 py-3 text-[11.5px] leading-relaxed">
            Password recovery is handled by the port administrator. In this demonstration environment you can use any of
            the seeded demo credentials below.
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          <label className="auth-muted flex cursor-pointer items-center gap-2.5 text-[12px]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-3.5 w-3.5 rounded-[3px] border-line-strong accent-[rgb(var(--auth-accent))]"
            />
            Remember this device
          </label>
          <button
            type="button"
            onClick={() => {
              const defaultAcc = DEMO_ACCOUNTS.find((a) => a.role === selectedDemo) ?? DEMO_ACCOUNTS[0];
              fillDemo(defaultAcc);
            }}
            className="auth-faint inline-flex items-center gap-1.5 text-[11.5px] transition-colors hover:text-[color:rgb(var(--auth-fg))]"
          >
            <KeyRound size={12} /> Fill credentials
          </button>
        </div>

        <button type="submit" disabled={loading} className="auth-primary">
          {loading ? <Loader2 size={15} className="animate-spin" /> : null}
          {loading ? "Signing in…" : "Sign in"}
          {!loading ? <ArrowRight size={14} /> : null}
        </button>
      </form>

      <div className="mt-7">
        <div className="flex items-center justify-between gap-3 pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck size={13} className="auth-faint" />
            <span className="auth-muted font-mono text-[9px] uppercase tracking-[0.16em]">
              Seeded demo accounts
            </span>
          </div>
          <span className="auth-faint font-mono text-[8px] uppercase tracking-[0.12em]">Click to sign in</span>
        </div>

        <div className="border border-line">
          {DEMO_ACCOUNTS.map((acc, index) => {
            const isSelected = email.toLowerCase() === acc.email.toLowerCase() || selectedDemo === acc.role;
            return (
              <button
                key={acc.role}
                type="button"
                disabled={loading}
                onClick={() => quickLoginAs(acc)}
                title={`Sign in as ${acc.title} (${acc.email})`}
                className={cn("auth-row", isSelected && "is-active")}
              >
                <span
                  className={cn("font-mono text-[10px] tabular-nums", isSelected ? "text-white/75" : "auth-faint")}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block truncate text-[12.5px] font-medium",
                      isSelected ? "text-white" : "text-slate-100"
                    )}
                  >
                    {acc.title}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block truncate font-mono text-[10px]",
                      isSelected ? "text-white/70" : "auth-faint"
                    )}
                  >
                    {acc.name} · {acc.role.replace(/_/g, " ")}
                  </span>
                </span>
                <span
                  className={cn(
                    "hidden truncate font-mono text-[9px] sm:block",
                    isSelected ? "text-white/75" : "auth-faint"
                  )}
                >
                  {acc.email}
                </span>
                <ArrowUpRight
                  size={13}
                  className={cn("shrink-0 sm:hidden", isSelected ? "text-white/80" : "auth-faint")}
                />
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <span className="auth-faint">
            Password:{" "}
            <code className="rounded-[3px] bg-ink-800 px-1.5 py-0.5 font-mono text-slate-300">PortSync2026!</code>
          </span>
          <span className="auth-faint font-mono text-[8px] uppercase tracking-[0.12em]">Standard server auth</span>
        </div>
      </div>
    </AuthLayout>
  );
}