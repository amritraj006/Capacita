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

function SummaryCell({ label, value, onClick }) {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`px-4 py-3.5 ${onClick ? 'cursor-pointer hover:bg-slate-50/80 transition-colors' : ''}`}
    >
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">{value}</p>
    </div>
  )
}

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
      <div className="space-y-5">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-20 w-full rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Skeleton className="h-64 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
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
    <div className="space-y-5">
      <PageHeader
        title="Trainer Workspace"
        description="Assigned training programs, schedule status, and enrolled learners."
      />

      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <SummaryCell
          label="Assigned Programs"
          value={assigned_programs_count}
          onClick={onNavigate ? () => onNavigate('my-programs', 'My Training Programs') : undefined}
        />
        <SummaryCell
          label="Assigned Learners"
          value={assigned_employees_count}
          onClick={onNavigate ? () => onNavigate('my-learners', 'My Learners') : undefined}
        />
        <SummaryCell label="Upcoming" value={upcoming_programs_count} />
        <SummaryCell label="Ongoing" value={ongoing_programs_count} />
        <SummaryCell label="Completed" value={completed_programs_count} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Assigned Training Programs</CardTitle>
              <CardDescription>{assigned_programs.length} program(s)</CardDescription>
            </div>
          </CardHeader>

          {assigned_programs.length === 0 ? (
            <EmptyState
              title="No assigned programs"
              description="Training programs assigned to you will appear here."
            />
          ) : (
            <div className="divide-y divide-slate-200/80">
              {assigned_programs.map((prog) => (
                <div
                  key={prog.id}
                  onClick={onNavigate ? () => onNavigate('my-programs', 'My Training Programs') : undefined}
                  className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                        {prog.code}
                      </span>
                      <Badge variant="neutral" size="sm">
                        {prog.status}
                      </Badge>
                    </div>
                    <h3 className="text-xs font-semibold text-slate-900 mt-1.5 truncate">
                      {prog.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {prog.start_date || 'TBD'} &ndash; {prog.end_date || 'TBD'} &bull;{' '}
                      {prog.location_or_link || 'Online'}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-xs font-medium text-slate-800">
                      {prog.enrolled_count} enrolled
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {prog.completed_count} completed
                    </p>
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
            <EmptyState
              title="No assigned learners"
              description="Learners enrolled in your assigned programs will appear here."
            />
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
