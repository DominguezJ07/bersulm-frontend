import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/hooks/useAuth'
import { useAuthProfile } from '@/hooks/useAuthProfile'
import { useAppointments } from '@/hooks/useAppointments'
import { useLoyaltyCard } from '@/hooks/useLoyalty'
import { BirthdayField } from '@/components/BirthdayField'
import { formatBirthday, isValidBirthdayDay } from '@/lib/birthday'
import toast from 'react-hot-toast'
import {
  Camera,
  Eye,
  EyeOff,
  Cake,
  UserRound,
  Lock,
  Bell,
  Megaphone,
  LogOut,
  Moon,
  Sun,
  Sparkles,
} from 'lucide-react'
import { useSeasonEffects } from '@/components/season'
import type { Birthday } from '@/types'
import {
  SettingsSection,
  SettingsRow,
  Switch,
  ThemeSegmented,
  ProfileHeader,
  RecentAppointments,
  SettingsModal,
} from './components'

const THEME_KEY = 'bersulm_theme'
const NOTIFICATIONS_KEY = 'bersulm_notifications'

const profileSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  phone: z.string().optional(),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Contraseña actual requerida'),
  newPassword: z.string().min(6, 'Mínimo 6 caracteres'),
  confirmPassword: z.string().min(1, 'Confirma la contraseña'),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
})

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

function getInitials(name?: string, email?: string) {
  if (name) {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('')
  }
  return email?.slice(0, 2).toUpperCase() || 'BS'
}

interface NotificationSettings {
  appointmentReminder: boolean
  promotions: boolean
}

export default function Settings() {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const authProfile = useAuthProfile()
  const seasonEffects = useSeasonEffects()

  const [themeMode, setThemeMode] = useState(
    () => localStorage.getItem(THEME_KEY) || 'dark'
  )

  const [notifications, setNotifications] =
    useState<NotificationSettings>({
      appointmentReminder: true,
      promotions: true,
    })

  const { appointments, isLoading: isLoadingAppointments } = useAppointments()
  const { data: loyaltyCard } = useLoyaltyCard()

  const [showEditProfile, setShowEditProfile] = useState(false)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [showBirthdayModal, setShowBirthdayModal] = useState(false)
  const [birthdayDraft, setBirthdayDraft] = useState<Birthday | null>(null)
  const [birthdayError, setBirthdayError] = useState('')

  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    user?.avatar || null
  )
  const avatarInputRef = useRef<HTMLInputElement>(null)

  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
    },
  })

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  useEffect(() => {
    setThemeMode(localStorage.getItem(THEME_KEY) || 'dark')
    const saved = localStorage.getItem(NOTIFICATIONS_KEY)
    if (saved) {
      try {
        setNotifications(JSON.parse(saved))
      } catch {}
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(notifications)
    )
  }, [notifications])


  useEffect(() => {
    if (showEditProfile) {
      profileForm.reset({
        name: user?.name || '',
        phone: user?.phone || '',
      })
    }
  }, [showEditProfile, user, profileForm])

  useEffect(() => {
    if (showBirthdayModal) {
      setBirthdayDraft(user?.birthday ?? null)
      setBirthdayError('')
    }
  }, [showBirthdayModal, user?.birthday])

  useEffect(() => {
    setAvatarPreview(user?.avatar || null)
  }, [user?.avatar])

  const handleThemeToggle = () => {
    const next = themeMode === 'light' ? 'dark' : 'light'
    setThemeMode(next)
    localStorage.setItem(THEME_KEY, next)
    if (next === 'light') {
      document.documentElement.classList.add('light-mode')
    } else {
      document.documentElement.classList.remove('light-mode')
    }
  }

  const handleNotificationToggle = (
    key: keyof NotificationSettings
  ) => {
    setNotifications((current) => {
      const updated = { ...current, [key]: !current[key] }
      localStorage.setItem(
        NOTIFICATIONS_KEY,
        JSON.stringify(updated)
      )
      return updated
    })
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleAvatarChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (ev) => {
      setAvatarPreview(ev.target?.result as string)
    }
    reader.readAsDataURL(file)

    try {
      await authProfile.updateAvatar(file)
      toast.success('Foto de perfil actualizada')
    } catch {
      toast.error('Error al subir la imagen')
      setAvatarPreview(user?.avatar || null)
    } finally {
      if (avatarInputRef.current) {
        avatarInputRef.current.value = ''
      }
    }
  }

  const handleProfileSubmit = async (data: ProfileFormData) => {
    try {
      await authProfile.updateProfile(data)
      toast.success('Perfil actualizado correctamente')
      setShowEditProfile(false)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message
        || 'Error al actualizar el perfil'
      toast.error(msg)
    }
  }

  const handlePasswordSubmit = async (data: PasswordFormData) => {
    try {
      await authProfile.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      })
      toast.success('Contraseña actualizada correctamente')
      setShowChangePassword(false)
      passwordForm.reset()
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message
        || 'Error al cambiar la contraseña'
      passwordForm.setError('currentPassword', { message: msg })
    }
  }

  const handleBirthdaySave = async () => {
    setBirthdayError('')
    if (!birthdayDraft || !birthdayDraft.month || !birthdayDraft.day) {
      toast.error('Selecciona un mes y un día válidos')
      return
    }
    if (!isValidBirthdayDay(birthdayDraft.month, birthdayDraft.day)) {
      setBirthdayError('El día no es válido para el mes seleccionado')
      return
    }
    try {
      await authProfile.setBirthday(birthdayDraft)
      setShowBirthdayModal(false)
    } catch {
      // el toast de error ya se muestra en la mutación
    }
  }

  const handleBirthdayRemove = async () => {
    setBirthdayError('')
    try {
      await authProfile.setBirthday(null)
      setShowBirthdayModal(false)
    } catch {
      // el toast de error ya se muestra en la mutación
    }
  }

  const initials = getInitials(user?.name, user?.email)
  const roleLabel =
    user?.role === 'admin' ? 'Administrador' : 'Cliente VIP'

  const isClient = user?.role !== 'admin'
  const list = Array.isArray(appointments) ? appointments : []
  const todayIso = new Date().toISOString().slice(0, 10)
  const next = list
    .filter(
      (a) =>
        a.status !== 'cancelled' &&
        a.status !== 'completed' &&
        (a.date ?? '') >= todayIso
    )
    .sort((x, y) => `${x.date}${x.time}`.localeCompare(`${y.date}${y.time}`))[0]
  const stats = [
    ...(isClient ? [{ label: 'Visitas', value: `${loyaltyCard?.visits ?? 0}/5` }] : []),
    { label: 'Reservas', value: String(list.length) },
    {
      label: 'Próxima',
      value: next?.date
        ? new Date(
            Number(next.date.slice(0, 4)),
            Number(next.date.slice(5, 7)) - 1,
            Number(next.date.slice(8, 10))
          ).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
        : '—',
    },
  ]

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] px-6 pb-16 pt-8 text-[var(--text-primary)] sm:px-8 lg:px-10">

      {/* Modal Editar Perfil */}
      <SettingsModal
        open={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        title="Datos personales"
        subtitle="Actualiza tu nombre y teléfono"
        icon={UserRound}
        disableClose={authProfile.isUpdatingProfile}
      >
        <form
          onSubmit={profileForm.handleSubmit(handleProfileSubmit)}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Nombre completo
            </label>
            <input
              {...profileForm.register('name')}
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
            />
            {profileForm.formState.errors.name && (
              <p className="mt-1 text-xs text-red-400">
                {profileForm.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Teléfono
              <span className="ml-1 text-xs font-normal lowercase text-[var(--text-muted)]">(opcional)</span>
            </label>
            <input
              {...profileForm.register('phone')}
              type="tel"
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowEditProfile(false)}
              className="w-full rounded-full border border-[var(--border-color)] py-3 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={authProfile.isUpdatingProfile}
              className="w-full rounded-full bg-gold py-3 text-sm font-semibold text-on-accent transition hover:brightness-110 disabled:opacity-50"
            >
              {authProfile.isUpdatingProfile
                ? 'Guardando...'
                : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </SettingsModal>

      {/* Modal Cumpleaños */}
      <SettingsModal
        open={showBirthdayModal}
        onClose={() => setShowBirthdayModal(false)}
        title="Tu cumpleaños"
        subtitle="Solo día y mes. Recibirás un regalo ese día."
        icon={Cake}
        disableClose={authProfile.isSettingBirthday}
      >
        <div className="space-y-4">
          <BirthdayField
            value={birthdayDraft}
            onChange={setBirthdayDraft}
            error={birthdayError}
            disabled={authProfile.isSettingBirthday}
          />
          <p className="text-xs text-[var(--text-muted)]">
            Solo se usa para tu regalo de cumpleaños. No guardamos el año.
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowBirthdayModal(false)}
              disabled={authProfile.isSettingBirthday}
              className="w-full rounded-full border border-[var(--border-color)] py-3 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleBirthdayRemove}
              disabled={authProfile.isSettingBirthday || !user?.birthday}
              className="w-full rounded-full border border-red-500/20 bg-red-500/10 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/20 disabled:opacity-50"
            >
              Quitar
            </button>
            <button
              type="button"
              onClick={handleBirthdaySave}
              disabled={authProfile.isSettingBirthday}
              className="w-full rounded-full bg-gold py-3 text-sm font-semibold text-on-accent transition hover:brightness-110 disabled:opacity-50"
            >
              {authProfile.isSettingBirthday ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </SettingsModal>

      {/* Modal Cambiar Contraseña */}
      <SettingsModal
        open={showChangePassword}
        onClose={() => {
          setShowChangePassword(false)
          passwordForm.reset()
        }}
        title="Cambiar contraseña"
        subtitle="Usa al menos 6 caracteres"
        icon={Lock}
        disableClose={authProfile.isChangingPassword}
      >
        <form
          onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Contraseña actual
            </label>
            <div className="relative">
              <input
                {...passwordForm.register('currentPassword')}
                type={showCurrentPw ? 'text' : 'password'}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 pr-12 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((p) => !p)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-gold"
              >
                {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {passwordForm.formState.errors.currentPassword && (
              <p className="mt-1 text-xs text-red-400">
                {passwordForm.formState.errors.currentPassword.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Nueva contraseña
            </label>
            <div className="relative">
              <input
                {...passwordForm.register('newPassword')}
                type={showNewPw ? 'text' : 'password'}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 pr-12 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
              />
              <button
                type="button"
                onClick={() => setShowNewPw((p) => !p)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-gold"
              >
                {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {passwordForm.formState.errors.newPassword && (
              <p className="mt-1 text-xs text-red-400">
                {passwordForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Confirmar contraseña
            </label>
            <div className="relative">
              <input
                {...passwordForm.register('confirmPassword')}
                type={showConfirmPw ? 'text' : 'password'}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 pr-12 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw((p) => !p)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-gold"
              >
                {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {passwordForm.formState.errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-400">
                {passwordForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowChangePassword(false)
                passwordForm.reset()
              }}
              className="w-full rounded-full border border-[var(--border-color)] py-3 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={authProfile.isChangingPassword}
              className="w-full rounded-full bg-gold py-3 text-sm font-semibold text-on-accent transition hover:brightness-110 disabled:opacity-50"
            >
              {authProfile.isChangingPassword
                ? 'Cambiando...'
                : 'Cambiar contraseña'}
            </button>
          </div>
        </form>
      </SettingsModal>

      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold sm:text-4xl">Ajustes</h1>
          <p className="mt-2 text-[var(--text-secondary)]">
            Tu perfil, preferencias y reservas en un solo lugar.
          </p>
        </header>

        {!token ? (
          // VISITANTE
          <div className="grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
            <section className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/10 text-gold">
                <UserRound size={28} />
              </div>
              <h2 className="mt-4 text-lg font-semibold">Inicia sesión</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Gestiona tu perfil, tus reservas y tus premios.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-5 w-full rounded-full bg-gold py-2.5 text-sm font-semibold text-on-accent transition hover:brightness-110"
              >
                Ingresar
              </button>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="mt-2 w-full rounded-full border border-[var(--border-color)] py-2.5 text-sm font-semibold transition hover:border-gold hover:text-gold"
              >
                Crear cuenta
              </button>
            </section>
            <SettingsSection title="Preferencias">
              <SettingsRow
                icon={themeMode === 'light' ? Sun : Moon}
                title="Tema"
                description="Elige cómo se ve la app"
                right={
                  <ThemeSegmented
                    value={themeMode === 'light' ? 'light' : 'dark'}
                    onChange={handleThemeToggle}
                  />
                }
              />
              <SettingsRow
                icon={Sparkles}
                title="Efectos de temporada"
                description="Adornos y animaciones de fechas especiales"
                right={
                  <Switch
                    checked={seasonEffects.enabled}
                    onChange={() => seasonEffects.setEnabled(!seasonEffects.enabled)}
                    label="Efectos de temporada"
                  />
                }
              />
            </SettingsSection>
          </div>
        ) : (
          // USUARIO
          <div className="grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
            <div className="lg:sticky lg:top-28">
              <ProfileHeader
                name={user?.name || 'Miembro BERSULM'}
                email={user?.email}
                phone={user?.phone}
                memberCode={user?.memberCode ?? null}
                isClient={user?.role !== 'admin'}
                roleLabel={roleLabel}
                avatarUrl={avatarPreview}
                initials={initials}
                isUpdatingAvatar={authProfile.isUpdatingAvatar}
                onAvatarClick={() => avatarInputRef.current?.click()}
                onEdit={() => setShowEditProfile(true)}
                stats={stats}
              />
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <div className="space-y-8">
              <SettingsSection title="Cuenta">
                <SettingsRow
                  icon={UserRound}
                  title="Datos personales"
                  description="Nombre y teléfono"
                  onClick={() => setShowEditProfile(true)}
                />
                <SettingsRow
                  icon={Lock}
                  title="Contraseña"
                  description="Cámbiala cuando quieras"
                  onClick={() => setShowChangePassword(true)}
                />
                <SettingsRow
                  icon={Cake}
                  title="Cumpleaños"
                  description={
                    user?.birthday
                      ? `${formatBirthday(user.birthday)} · recibe un regalo ese día`
                      : 'Agrégalo y recibe un regalo'
                  }
                  onClick={() => setShowBirthdayModal(true)}
                />
              </SettingsSection>

              <SettingsSection title="Preferencias">
                <SettingsRow
                  icon={themeMode === 'light' ? Sun : Moon}
                  title="Tema"
                  description="Elige cómo se ve la app"
                  right={
                    <ThemeSegmented
                      value={themeMode === 'light' ? 'light' : 'dark'}
                      onChange={handleThemeToggle}
                    />
                  }
                />
                <SettingsRow
                  icon={Sparkles}
                  title="Efectos de temporada"
                  description="Adornos y animaciones de fechas especiales"
                  right={
                    <Switch
                      checked={seasonEffects.enabled}
                      onChange={() => seasonEffects.setEnabled(!seasonEffects.enabled)}
                      label="Efectos de temporada"
                    />
                  }
                />
                <SettingsRow
                  icon={Bell}
                  title="Recordatorio de cita"
                  description="Te avisamos antes de tu reserva"
                  right={
                    <Switch
                      checked={notifications.appointmentReminder}
                      onChange={() => handleNotificationToggle('appointmentReminder')}
                      label="Recordatorio de cita"
                    />
                  }
                />
                <SettingsRow
                  icon={Megaphone}
                  title="Novedades y promociones"
                  description="Ofertas exclusivas y sorteos"
                  right={
                    <Switch
                      checked={notifications.promotions}
                      onChange={() => handleNotificationToggle('promotions')}
                      label="Novedades y promociones"
                    />
                  }
                />
              </SettingsSection>

              <SettingsSection
                title="Mis reservas"
                action={
                  <button
                    type="button"
                    onClick={() => navigate('/reservas')}
                    className="text-sm font-semibold text-[var(--gold-text)] hover:underline"
                  >
                    Ver todas
                  </button>
                }
              >
                <RecentAppointments
                  appointments={list.slice(0, 3)}
                  isLoading={isLoadingAppointments}
                />
              </SettingsSection>

              <SettingsSection title="Sesión">
                <SettingsRow
                  icon={LogOut}
                  title="Cerrar sesión"
                  tone="danger"
                  onClick={handleLogout}
                />
              </SettingsSection>

              <p className="text-center text-xs text-[var(--text-muted)]">
                BERSULM · Barbería Premium
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
