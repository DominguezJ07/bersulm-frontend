import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '@/hooks/useAuth'
import { Input } from '@/components/ui'
import logoBersulm from '@/assets/logo-bersulm-512.png'
import { ROUTES } from '@/constants/routes'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setServerError('')
    try {
      await login(data)
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname
      const validRedirects = [ROUTES.RESERVAS, ROUTES.LOYALTY, ROUTES.SETTINGS]
      const redirectTo = from && validRedirects.includes(from as typeof validRedirects[number]) ? from : '/'
      navigate(redirectTo as string, { replace: true })
    } catch {
      setServerError('Credenciales incorrectas')
    }
  }

  return (
    <>
      <Helmet>
        <title>Iniciar Sesión | BERSULM</title>
      </Helmet>
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-6 py-10 text-[var(--text-primary)]">
        <div className="w-full max-w-md rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 shadow-xl">
          <div className="flex flex-col items-center gap-4 text-center">
            <img
              src={logoBersulm}
              alt="BERSULM"
              className="h-24 w-24 rounded-full object-contain drop-shadow-[0_8px_24px_var(--accent-glow-soft)]"
            />
            <div>
              <h1 className="text-3xl font-semibold">Bienvenido de vuelta</h1>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Ingresa con tu cuenta para reservar tu servicio.
              </p>
            </div>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
            {serverError && (
              <div className="rounded-3xl bg-red-500/15 px-4 py-3 text-sm text-red-400">
                {serverError}
              </div>
            )}

            <Input
              label="Email"
              type="email"
              placeholder="correo@ejemplo.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="********"
              error={errors.password?.message}
              {...register('password')}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-gold px-6 py-3 text-base font-semibold text-on-accent transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Iniciando...' : 'Iniciar Sesión'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="font-semibold text-gold hover:text-[var(--text-primary)]">
              Regístrate
            </Link>
          </p>
        </div>
      </main>
    </>
  )
}
