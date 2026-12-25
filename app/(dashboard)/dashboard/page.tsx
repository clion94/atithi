'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import Card from '@/components/ui/Card'
import RoomRack from '@/components/rooms/RoomRack'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'
import { ReservationStatusBadge } from '@/components/ui/Badge'
import { useDashboardStats } from '@/hooks/useReports'
import ErrorState from '@/components/ui/ErrorState'
import { formatDate } from '@/lib/utils/dates'

export default function DashboardPage() {
  const { t } = useTranslation()
  const { data: stats, isPending: loading, error, refetch } = useDashboardStats()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error) {
    return <ErrorState message={`${t('common.error')}: ${error.message}`} onRetry={() => refetch()} />
  }

  const available = stats?.available ?? 0
  const totalRooms = stats?.total_rooms ?? 0
  const occupied = stats?.occupied ?? 0
  const rate = totalRooms > 0 ? Math.round((occupied / totalRooms) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title text-secondary">
            {t('dashboard.headline', { available, total: totalRooms })}
          </h1>
          <p className="text-gray-600 mt-1">{t('dashboard.summary', { occupied, rate })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/reservations/walkin">
            <Button>{t('actions.walkInCheckIn')}</Button>
          </Link>
          <Link href="/reservations/new">
            <Button variant="outline">
              <Plus className="h-4 w-4" />
              {t('actions.newReservation')}
            </Button>
          </Link>
        </div>
      </div>

      <RoomRack />

      {/* Today lists */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[17px] font-semibold tracking-tight text-secondary">{t('dashboard.todayArrivals')} ({stats?.checkins_today ?? 0})</h2>
            <Link href="/reservations?filter=arrivals" className="text-xs text-primary hover:underline">
              {t('actions.viewAll')}
            </Link>
          </div>
          {(stats?.arrivals.length ?? 0) === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center">{t('common.noResults')}</p>
          ) : (
            <div className="space-y-3">
              {stats?.arrivals.slice(0, 5).map((r) => (
                <Link key={r.id} href={`/reservations/${r.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-xl hover:bg-black/[0.03] transition-colors">
                    <div>
                      <p className="text-sm font-medium text-secondary">
                        {r.guest?.first_name} {r.guest?.last_name}
                      </p>
                      <p className="text-xs text-gray-500">{t('reservation.room')} {r.room?.number}</p>
                    </div>
                    <div className="text-right">
                      <ReservationStatusBadge status={r.status} />
                      <p className="text-xs text-gray-500 mt-1">{formatDate(r.check_in_date)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[17px] font-semibold tracking-tight text-secondary">{t('dashboard.todayDepartures')} ({stats?.checkouts_today ?? 0})</h2>
            <Link href="/reservations?filter=departures" className="text-xs text-primary hover:underline">
              {t('actions.viewAll')}
            </Link>
          </div>
          {(stats?.departures.length ?? 0) === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center">{t('common.noResults')}</p>
          ) : (
            <div className="space-y-3">
              {stats?.departures.slice(0, 5).map((r) => (
                <Link key={r.id} href={`/reservations/${r.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-xl hover:bg-black/[0.03] transition-colors">
                    <div>
                      <p className="text-sm font-medium text-secondary">
                        {r.guest?.first_name} {r.guest?.last_name}
                      </p>
                      <p className="text-xs text-gray-500">{t('reservation.room')} {r.room?.number}</p>
                    </div>
                    <div className="text-right">
                      <ReservationStatusBadge status={r.status} />
                      <p className="text-xs text-gray-500 mt-1">{formatDate(r.check_out_date)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

    </div>
  )
}
