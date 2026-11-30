import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { ServiceCard } from '@/components/services/ServiceCard'
import type { Service } from '@/types'

const mockNavigate = vi.fn()
const auth = vi.hoisted(() => ({ isAuthenticated: true }))
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth }))
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('ServiceCard', () => {
  const activeService: Service = {
    _id: 'srv-1',
    name: 'Corte Degradado',
    description: 'Corte moderno con degradado fino a tijera o máquina.',
    price: 35000,
    durationMin: 45,
    category: 'corte',
    isActive: true,
  }

  it('renders service details correctly (name, description, duration, price)', () => {
    render(
      <BrowserRouter>
        <ServiceCard service={activeService} />
      </BrowserRouter>
    )

    expect(screen.getByText('Corte Degradado')).toBeInTheDocument()
    expect(
      screen.getByText('Corte moderno con degradado fino a tijera o máquina.')
    ).toBeInTheDocument()
    expect(screen.getByText('45 min')).toBeInTheDocument()
    expect(screen.getByText('$35.000')).toBeInTheDocument()
    expect(screen.getByText('Reservar')).toBeInTheDocument()
  })

  it('navigates to /reservas with serviceId and selectedService on booking click', () => {
    mockNavigate.mockClear()

    render(
      <BrowserRouter>
        <ServiceCard service={activeService} />
      </BrowserRouter>
    )

    const bookBtn = screen.getByText('Reservar')
    fireEvent.click(bookBtn)

    expect(mockNavigate).toHaveBeenCalledWith('/reservas', {
      state: {
        selectedService: activeService,
        serviceId: 'srv-1',
      },
    })
  })

  it('sends a guest to login with the selected service', () => {
    mockNavigate.mockClear()
    auth.isAuthenticated = false

    try {
      render(
        <BrowserRouter>
          <ServiceCard service={activeService} />
        </BrowserRouter>
      )
      fireEvent.click(screen.getByRole('button', { name: 'Reservar Corte Degradado' }))
      expect(mockNavigate).toHaveBeenCalledWith('/login?redirect=/reservas&servicio=srv-1')
    } finally {
      auth.isAuthenticated = true
    }
  })

  it('handles inactive service: shows inactive badge and disabled button', () => {
    const inactiveService: Service = {
      ...activeService,
      _id: 'srv-2',
      isActive: false,
    }

    render(
      <BrowserRouter>
        <ServiceCard service={inactiveService} />
      </BrowserRouter>
    )

    expect(screen.getByText('Inactivo')).toBeInTheDocument()
    const disabledBtn = screen.getByText('No disponible')
    expect(disabledBtn).toBeInTheDocument()
    expect(disabledBtn).toBeDisabled()
  })

  it('renders admin actions when isAdmin is true', () => {
    const onEdit = vi.fn()
    const onToggleActive = vi.fn()

    render(
      <BrowserRouter>
        <ServiceCard
          service={activeService}
          isAdmin={true}
          onEdit={onEdit}
          onToggleActive={onToggleActive}
        />
      </BrowserRouter>
    )

    expect(screen.getByText('Editar')).toBeInTheDocument()
    expect(screen.getByText('Desactivar')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Editar'))
    expect(onEdit).toHaveBeenCalledWith(activeService)

    fireEvent.click(screen.getByText('Desactivar'))
    expect(onToggleActive).toHaveBeenCalledWith(activeService)
  })
})
