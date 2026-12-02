import React, { useState, useEffect, useCallback } from 'react'
import {
  Users,
  Building2,
  BookOpen,
  GraduationCap,
  UserCheck,
  CheckCircle,
  Award,
  Activity,
  LayoutDashboard,
} from 'lucide-react'
import { dashboardApi } from '../../api/dashboard'
import {
  PageHeader,
  StatCard,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Skeleton,
  ErrorState,
  EmptyState,
} from '../../design-system'

function RecentActivitiesCard({ activities }) {
  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-blue-600" />
          <div>
            <CardTitle>Recent Training Activities</CardTitle>
            <CardDescription>Latest enrollment, assessment, and certification events</CardDescription>
          </div>
        </div>
        <span className="text-xs text-slate-400">Latest records</span>
      </CardHeader>

      {activities && activities.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {activities.map((act) => (
            <div
              key={act.id}
              className="px-6 py-3.5 hover:bg-slate-50/70 transition-colors flex items-start gap-3"
            >
              <span className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                {act.type === 'CERTIFICATE' ? (
                  <Award className="h-4 w-4 text-blue-600" />
                ) : act.type === 'ASSESSMENT' ? (
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                ) : (
                  <BookOpen className="h-4 w-4 text-blue-600" />
                )}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-800 truncate">{act.title}</p>
                  {act.timestamp && (
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {new Date(act.timestamp).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{act.description}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8">
          <EmptyState
            icon={Activity}
            title="No Training Activity Yet"
            description="Enrollments, completions, and certifications will appear here as activity occurs."
          />
        </div>
      )}
    </Card>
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
      <div className="space-y-6">
        <Skeleton className="h-14 w-72" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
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
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        title="Admin Dashboard"
        description="Organization-wide training, enrollment, and completion overview"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Employees"
          value={total_employees}
          sublabel="Registered employee accounts"
          icon={Users}
          accent="blue"
          onClick={onNavigate ? () => onNavigate('employees', 'Employees') : undefined}
        />
        <StatCard
          label="Total Departments"
          value={total_departments}
          sublabel="Organizational units"
          icon={Building2}
          accent="slate"
          onClick={onNavigate ? () => onNavigate('departments', 'Departments') : undefined}
        />
        <StatCard
          label="Total Courses"
          value={total_courses}
          sublabel="Available learning resources"
          icon={BookOpen}
          accent="emerald"
          onClick={onNavigate ? () => onNavigate('courses', 'Courses') : undefined}
        />
        <StatCard
          label="Total Training Programs"
          value={total_training_programs}
          sublabel="Structured training cohorts"
          icon={GraduationCap}
          accent="blue"
          onClick={onNavigate ? () => onNavigate('training', 'Training Programs') : undefined}
        />
        <StatCard
          label="Active Enrollments"
          value={total_active_enrollments}
          sublabel="Enrolled & in-progress learners"
          icon={UserCheck}
          accent="amber"
          onClick={onNavigate ? () => onNavigate('enrollments', 'Enrollments') : undefined}
        />
        <StatCard
          label="Completed Programs"
          value={completed_training_programs}
          sublabel="Programs marked completed"
          icon={CheckCircle}
          accent="emerald"
          onClick={onNavigate ? () => onNavigate('training', 'Training Programs') : undefined}
        />
      </div>

      <RecentActivitiesCard activities={recent_activities} />
    </div>
  )
}

export default AdminDashboard
