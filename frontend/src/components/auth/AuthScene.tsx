const PANELS = {
  login: {
    photo: "/images/auth-terminal.jpg",
    alt: "A container ship berthed beneath ship-to-shore gantry cranes at a terminal",
    caption: "Operations workspace access",
  },
  signup: {
    photo: "/images/auth-yard.jpg",
    alt: "A container yard lane with stacked containers, a gantry crane and a terminal truck",
    caption: "Read-only workspace access",
  },
} as const;

const FACTS: Array<[string, string]> = [
  ["Connected modules", "10"],
  ["Session access", "Role-verified"],
  ["Data", "Simulated"],
];

export function AuthScene({ variant }: { variant: "login" | "signup" }) {
  const panel = PANELS[variant];

  return (
    <aside className="relative hidden border-l border-line lg:flex lg:flex-col lg:p-7 xl:p-8">
      <figure className="auth-frame relative aspect-[4/3] w-full lg:aspect-auto lg:min-h-[280px] lg:flex-1">
        <img src={panel.photo} alt={panel.alt} className="h-full w-full object-cover" />
        <figcaption className="auth-tag">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: "rgb(var(--auth-accent))" }} />
          <span className="font-mono text-[9px] font-medium uppercase tracking-[0.16em]">{panel.caption}</span>
        </figcaption>
      </figure>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_minmax(0,15rem)] items-start gap-8 xl:gap-12">
        <div>
          <h2 className="auth-ink font-display text-[20px] font-semibold leading-tight tracking-[-0.01em]">
            Terminal 2 · INBOM-T2
          </h2>
          <p className="auth-muted mt-2.5 max-w-[34ch] text-[12.5px] leading-relaxed">
            Ships, berths, cranes, fleets and cargo move together inside one connected digital twin.
          </p>
        </div>
        <dl>
          {FACTS.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 border-t border-line py-3">
              <dt className="auth-faint font-mono text-[9px] uppercase tracking-[0.14em]">{label}</dt>
              <dd className="auth-ink text-[12px] font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="auth-muted mt-6 flex items-center gap-4 border-t border-line pt-4 text-[10.5px]">
        {["Digital twin", "Live sync", "Audited"].map((label) => (
          <span key={label} className="flex items-center gap-1.5">
            <span aria-hidden className="h-1 w-1 rounded-full bg-[rgb(var(--auth-faint))]" />
            {label}
          </span>
        ))}
        <span className="auth-faint ml-auto font-mono text-[8.5px] uppercase tracking-[0.14em]">INBOM-T2</span>
      </div>
    </aside>
  );
}