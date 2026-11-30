import { Camera, Crown, Loader2, Copy } from 'lucide-react'
import toast from 'react-hot-toast'

interface ProfileHeaderProps {
  name: string
  email?: string
  phone?: string
  roleLabel: string
  avatarUrl: string | null
  initials: string
  isUpdatingAvatar: boolean
  onAvatarClick: () => void
  onEdit: () => void
  stats: { label: string; value: string }[]
  memberCode?: string | null
  isClient?: boolean
}

export function ProfileHeader({
  name,
  email,
  phone,
  roleLabel,
  avatarUrl,
  initials,
  isUpdatingAvatar,
  onAvatarClick,
  onEdit,
  stats,
  memberCode,
  isClient = true,
}: ProfileHeaderProps) {
  const copiar = () => {
    if (!memberCode) return
    navigator.clipboard.writeText(memberCode)
    toast.success('Código copiado')
  }

  return (
    <section className="overflow-hidden rounded-3xl max-sm:rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-secondary)]">
      {/* Portada */}
      <div
        aria-hidden
        className="h-24 max-sm:h-16 bg-[radial-gradient(circle_at_20%_0%,var(--accent-glow),transparent_60%),linear-gradient(135deg,var(--bg-tertiary),var(--bg-secondary))]"
      />

      {/* Cuerpo */}
      <div className="px-6 pb-6 max-sm:px-3 max-sm:pb-3">
        {/* Avatar */}
        <div className="-mt-12 relative h-24 w-24 max-sm:-mt-8 max-sm:size-16">
          <div className="h-full w-full overflow-hidden rounded-full ring-4 ring-[var(--bg-secondary)] bg-gold/15">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="h-full w-full max-w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-gold">
                {initials}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label="Cambiar foto de perfil"
            onClick={onAvatarClick}
            disabled={isUpdatingAvatar}
            className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-gold text-on-accent ring-4 ring-[var(--bg-secondary)] transition hover:brightness-110 disabled:opacity-60"
          >
            {isUpdatingAvatar ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Camera size={14} />
            )}
          </button>
        </div>

        {/* Info */}
        <h2 className="mt-4 wrap-anywhere text-xl font-semibold text-[var(--text-primary)]">
          {name}
        </h2>
        {email && <p className="mt-1 wrap-anywhere text-sm text-[var(--text-secondary)]">{email}</p>}
        {phone && <p className="wrap-anywhere text-sm text-[var(--text-secondary)]">{phone}</p>}

        {/* Código de cliente o esqueleto de carga (debajo del teléfono y ANTES del chip rol "Cliente VIP") */}
        {isClient && (
          <div>
            {memberCode ? (
              <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/50 px-3 py-1.5">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Tu código
                </span>
                <span className="font-mono text-sm font-bold tracking-wider text-[var(--gold-text)]">
                  {memberCode}
                </span>
                <button
                  type="button"
                  aria-label="Copiar código"
                  onClick={copiar}
                  className="rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--gold-text)]"
                >
                  <Copy size={14} />
                </button>
              </div>
            ) : (
              <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/50 px-3 py-1.5">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Tu código
                </span>
                <span className="h-4 w-14 animate-pulse rounded bg-[var(--bg-tertiary)]" />
              </div>
            )}
          </div>
        )}

        {/* Chip rol */}
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-[var(--gold-text)]">
          <Crown size={12} />
          <span>{roleLabel}</span>
        </div>

        {/* Métricas / Stats */}
        {stats.length > 0 && (
          <div
            className={`mt-6 grid divide-x divide-[var(--border-color)] rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]/40 ${
              stats.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {stats.map((s, idx) => (
              <div key={idx} className="px-2 py-3 text-center">
                <div className="text-lg font-bold tabular-nums text-[var(--text-primary)]">
                  {s.value}
                </div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Botón Editar perfil */}
        <button
          type="button"
          onClick={onEdit}
          className="mobile-secondary-action mt-5 w-full rounded-full border border-[var(--border-color)] py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-gold hover:text-gold"
        >
          Editar perfil
        </button>
      </div>
    </section>
  )
}
