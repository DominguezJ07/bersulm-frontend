import { useState } from 'react'
import { getApiErrorMessage } from '@/lib/apiError'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '@/hooks/useAuth'
import { Input } from '@/components/ui'
import { BirthdayField } from '@/components/BirthdayField'
import { daysInMonth } from '@/lib/birthday'
import logoBersulm from '@/assets/logo-bersulm-512.png'

const birthdaySchema = z.object({
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1),
}).refine((value) => value.day <= daysInMonth(value.month), {
  message: 'El día no es válido para el mes seleccionado',
  path: ['day'],
})

const registerSchema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().min(9, 'Teléfono inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  birthday: birthdaySchema.nullable().optional(),
})

type RegisterForm = z.infer<typeof registerSchema>

export default function Register() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      birthday: null,
    },
  })

  const onSubmit = async (data: RegisterForm) => {
    setServerError('')
    try {
      const payload = {
        ...data,
        birthday: data.birthday && data.birthday.month && data.birthday.day
          ? data.birthday
          : undefined,
      }
      await registerUser(payload)
      navigate('/login', { replace: true })
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Ocurrió un error al crear la cuenta'))
    }
  }

  return (
    <>
      <Helmet>
        <title>Crear Cuenta | BERSULM</title>
      </Helmet>
      <main className="flex min-h-dvh items-center justify-center bg-[var(--bg-primary)] px-6 py-10 text-[var(--text-primary)]">
        <div className="w-full max-w-md rounded-[32px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 shadow-xl">
          <div className="flex flex-col items-center gap-4 text-center">
            <img
              src={logoBersulm}
              alt="BERSULM"
              className="h-24 w-24 rounded-full object-contain drop-shadow-[0_8px_24px_var(--accent-glow-soft)]"
            />
            <div>
              <h1 className="text-3xl font-semibold">Crea tu cuenta</h1>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Regístrate para comenzar a reservar tus servicios.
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
              label="Nombre"
              type="text"
              placeholder="Tu nombre"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email"
              type="email"
              placeholder="correo@ejemplo.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Teléfono"
              type="tel"
              placeholder="+34 600 000 000"
              error={errors.phone?.message}
              {...register('phone')}
            />

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[var(--text-secondary)]">
                Cumpleaños
              </label>
              <Controller
                name="birthday"
                control={control}
                render={({ field }) => (
                  <BirthdayField
                    value={field.value ?? null}
                    onChange={field.onChange}
                    error={errors.birthday?.message}
                    disabled={isSubmitting}
                  />
                )}
              />
              <p className="pl-2 text-xs text-[var(--text-muted)]">
                Opcional · recibe 20% de descuento en tu corte el día de tu cumpleaños.
              </p>
            </div>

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
              {isSubmitting ? 'Creando cuenta...' : 'Crear Cuenta'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-semibold text-gold hover:text-[var(--text-primary)]">
              Inicia sesión
            </Link>
          </p>
        </div>
      </main>
    </>
  )
}
