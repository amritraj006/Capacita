import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Plus, ClipboardCheck, GraduationCap } from 'lucide-react'
import { dashboardApi } from '../../api/dashboard'
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Button,
  SearchBar,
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
  const [activityTypeFilter, setActivityTypeFilter] = useState('ALL')
  const [activitySearch, setActivitySearch] = useState('')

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

  const recent_activities = data?.recent_activities || []

  const filteredActivities = useMemo(() => {
    const q = activitySearch.trim().toLowerCase()
    return recent_activities.filter((act) => {
      if (activityTypeFilter !== 'ALL' && act.type !== activityTypeFilter) return false
      if (!q) return true
      return (
        (act.title || '').toLowerCase().includes(q) ||
        (act.description || '').toLowerCase().includes(q)
      )
    })
  }, [recent_activities, activityTypeFilter, activitySearch])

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
  } = data || {}

  return (
    <div className="space-y-5">
      <PageHeader
        title="Administration Overview"
        description="Organization-wide training, enrollment, and completion metrics."
        actions={
          onNavigate && (
            <>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={ClipboardCheck}
                onClick={() => onNavigate('trainer-applications', 'Trainer Applications')}
              >
                Applications
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={GraduationCap}
                onClick={() => onNavigate('training', 'Training Programs')}
              >
                Programs
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={Plus}
                onClick={() => onNavigate('employees', 'Employees')}
              >
                Manage Employees
              </Button>
            </>
          )
        }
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

      {/* Recent Training Activities Table with Interactive Filters */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest enrollment, assessment, and certification records</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-md bg-slate-100 p-0.5 text-[11px] font-medium">
              {['ALL', 'ENROLLMENT', 'ASSESSMENT', 'CERTIFICATE'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActivityTypeFilter(type)}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                    activityTypeFilter === type
                      ? 'bg-white text-slate-900'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {type === 'ALL' ? 'All' : type.charAt(0) + type.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
            <SearchBar
              value={activitySearch}
              onChange={setActivitySearch}
              placeholder="Filter activity..."
              className="w-44"
            />
          </div>
        </CardHeader>

        {filteredActivities.length > 0 ? (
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
              {filteredActivities.map((act) => (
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
            title="No matching activity"
            description={
              recent_activities.length > 0
                ? 'Try clearing your activity filter or search query.'
                : 'Enrollments, assessments, and certificates will appear here.'
            }
          />
        )}
      </Card>
    </div>
  )
}

export default AdminDashboard
