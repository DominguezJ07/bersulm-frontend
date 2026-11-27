import { useAuth } from '@/hooks/useAuth'
import { AdminRaffleView } from './views/AdminRaffleView'
import { ClientRaffleView } from './views/ClientRaffleView'

export default function Sorteo() {
  const { user } = useAuth()
  const isAdmin = Boolean(user?.role === 'admin' || user?.isAdmin)

  return isAdmin ? <AdminRaffleView /> : <ClientRaffleView />
}
