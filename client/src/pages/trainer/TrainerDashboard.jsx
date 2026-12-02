import React, { useState, useEffect, useCallback } from 'react'
import {
  GraduationCap,
  Users,
  Calendar,
  Clock,
  CheckCircle,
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

export function TrainerDashboard({ onNavigate }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await dashboardApi.getTrainerDashboard()
      setData(res)
    } catch (err) {
      setError(err.message || 'Failed to load trainer dashboard')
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
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />
  }

  const {
    assigned_programs_count = 0,
    upcoming_programs_count = 0,
    ongoing_programs_count = 0,
    completed_programs_count = 0,
    assigned_programs = [],
    assigned_employees_count = 0,
    assigned_employees = [],
  } = data || {}

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        title="Trainer Dashboard"
        description="Your assigned training programs, schedule status, and enrolled learners"
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Assigned Programs"
          value={assigned_programs_count}
          icon={GraduationCap}
          accent="blue"
          onClick={onNavigate ? () => onNavigate('my-programs', 'My Training Programs') : undefined}
        />
        <StatCard
          label="Assigned Learners"
          value={assigned_employees_count}
          icon={Users}
          accent="blue"
          onClick={onNavigate ? () => onNavigate('my-learners', 'My Learners') : undefined}
        />
        <StatCard
          label="Upcoming"
          value={upcoming_programs_count}
          icon={Calendar}
          accent="amber"
        />
        <StatCard
          label="Ongoing"
          value={ongoing_programs_count}
          icon={Clock}
          accent="slate"
        />
        <StatCard
          label="Completed"
          value={completed_programs_count}
          icon={CheckCircle}
          accent="emerald"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Assigned Training Programs</CardTitle>
              <CardDescription>{assigned_programs.length} total program(s)</CardDescription>
            </div>
          </CardHeader>

          {assigned_programs.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={GraduationCap}
                title="No Assigned Programs"
                description="Training programs assigned to you will appear here."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {assigned_programs.map((prog) => (
                <div
                  key={prog.id}
                  onClick={onNavigate ? () => onNavigate('my-programs', 'My Training Programs') : undefined}
                  className="px-6 py-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                          {prog.code}
                        </span>
                        <Badge variant="neutral" size="sm">
                          {prog.status}
                        </Badge>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 mt-1.5 truncate">
                        {prog.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {prog.start_date || 'TBD'} to {prog.end_date || 'TBD'} &bull;{' '}
                        {prog.location_or_link || 'Online'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-semibold text-slate-800">
                        {prog.enrolled_count} Enrolled
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {prog.completed_count} Completed
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Assigned Learners</CardTitle>
              <CardDescription>{assigned_employees_count} enrolled learner(s)</CardDescription>
            </div>
          </CardHeader>

          {assigned_employees.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={Users}
                title="No Assigned Learners"
                description="Learners enrolled in your assigned training programs will appear here."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Learner</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Department</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assigned_employees.map((emp) => (
                  <TableRow key={emp.id}>
                    <TableCell className="font-medium text-slate-900">{emp.name}</TableCell>
                    <TableCell className="font-mono text-slate-500">{emp.employee_id}</TableCell>
                    <TableCell className="text-slate-600">{emp.department}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  )
}

export default TrainerDashboard
