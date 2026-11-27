import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { ServicesGrid } from '@/components/services/ServicesGrid'
import type { Service } from '@/types'

describe('ServicesGrid', () => {
  const dummyServices: Service[] = [
    {
      _id: '1',
      name: 'Corte Clásico',
      description: 'Corte tradicional',
      price: 30000,
      durationMin: 30,
      isActive: true,
    },
    {
      _id: '2',
      name: 'Perfilado de Barba',
      description: 'Líneas limpias e hidratación',
      price: 20000,
      durationMin: 25,
      isActive: true,
    },
  ]

  it('renders skeletons when isLoading is true', () => {
    render(
      <BrowserRouter>
        <ServicesGrid services={[]} isLoading={true} skeletonCount={3} />
      </BrowserRouter>
    )

    expect(screen.getByTestId('services-grid-loading')).toBeInTheDocument()
    expect(screen.getAllByTestId('service-card-skeleton')).toHaveLength(3)
  })

  it('renders error state when error is provided', () => {
    render(
      <BrowserRouter>
        <ServicesGrid services={[]} error={new Error('Network error')} />
      </BrowserRouter>
    )

    expect(screen.getByTestId('services-grid-error')).toBeInTheDocument()
    expect(
      screen.getByText('Ocurrió un error al cargar los servicios')
    ).toBeInTheDocument()
  })

  it('renders empty state when services array is empty', () => {
    render(
      <BrowserRouter>
        <ServicesGrid services={[]} />
      </BrowserRouter>
    )

    expect(screen.getByTestId('services-grid-empty')).toBeInTheDocument()
    expect(
      screen.getByText('No se encontraron servicios')
    ).toBeInTheDocument()
  })

  it('renders service cards correctly when data is present', () => {
    render(
      <BrowserRouter>
        <ServicesGrid services={dummyServices} />
      </BrowserRouter>
    )

    expect(screen.getByText('Corte Clásico')).toBeInTheDocument()
    expect(screen.getByText('Perfilado de Barba')).toBeInTheDocument()
    expect(screen.getAllByTestId('service-card')).toHaveLength(2)
  })
})
