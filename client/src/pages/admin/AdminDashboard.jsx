import React, { useState, useEffect, useCallback } from 'react'
import { dashboardApi } from '../../api/dashboard'
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Skeleton,
  ErrorState,
  EmptyState,
} from '../../design-system'

function SummaryCell({ label, value, sublabel, onClick }) {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      className={`px-4 py-3.5 ${onClick ? 'cursor-pointer hover:bg-slate-50/80 transition-colors' : ''}`}
    >
      <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
      <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">{value}</p>
      {sublabel && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{sublabel}</p>}
    </div>
  )
}

export function AdminDashboard({ onNavigate }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await dashboardApi.getAdminDashboard()
      setData(res)
    } catch (err) {
      setError(err.message || 'Failed to load administrator dashboard')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />
  }

  const {
    total_employees = 0,
    total_departments = 0,
    total_courses = 0,
    total_training_programs = 0,
    total_active_enrollments = 0,
    completed_training_programs = 0,
    recent_activities = [],
  } = data || {}

  return (
    <div className="space-y-5">
      <PageHeader
        title="Administration Overview"
        description="Organization-wide training, enrollment, and completion metrics."
      />

      {/* Unified Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <SummaryCell
          label="Employees"
          value={total_employees}
          sublabel="Registered accounts"
          onClick={onNavigate ? () => onNavigate('employees', 'Employees') : undefined}
        />
        <SummaryCell
          label="Departments"
          value={total_departments}
          sublabel="Active units"
          onClick={onNavigate ? () => onNavigate('departments', 'Departments') : undefined}
        />
        <SummaryCell
          label="Courses"
          value={total_courses}
          sublabel="Catalog items"
          onClick={onNavigate ? () => onNavigate('courses', 'Courses') : undefined}
        />
        <SummaryCell
          label="Training Programs"
          value={total_training_programs}
          sublabel="Total cohorts"
          onClick={onNavigate ? () => onNavigate('training', 'Training Programs') : undefined}
        />
        <SummaryCell
          label="Active Enrollments"
          value={total_active_enrollments}
          sublabel="In progress"
          onClick={onNavigate ? () => onNavigate('enrollments', 'Enrollments') : undefined}
        />
        <SummaryCell
          label="Completed Programs"
          value={completed_training_programs}
          sublabel="Finished cohorts"
          onClick={onNavigate ? () => onNavigate('training', 'Training Programs') : undefined}
        />
      </div>

      {/* Recent Training Activities Table */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest enrollment, assessment, and certification records</CardDescription>
          </div>
          <span className="text-xs text-slate-400 tabular-nums">
            {recent_activities.length} entries
          </span>
        </CardHeader>

        {recent_activities && recent_activities.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Details</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent_activities.map((act) => (
                <TableRow key={act.id}>
                  <TableCell>
                    <Badge
                      variant={
                        act.type === 'CERTIFICATE'
                          ? 'success'
                          : act.type === 'ASSESSMENT'
                          ? 'info'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {act.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">{act.title}</TableCell>
                  <TableCell className="text-slate-600">{act.description}</TableCell>
                  <TableCell className="text-right text-slate-400 whitespace-nowrap tabular-nums">
                    {act.timestamp
                      ? new Date(act.timestamp).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <EmptyState
            title="No activity recorded yet"
            description="Enrollments, assessments, and certificates will appear here."
          />
        )}
      </Card>
    </div>
  )
}

export default AdminDashboard
