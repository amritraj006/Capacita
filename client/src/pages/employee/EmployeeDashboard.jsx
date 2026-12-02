import React, { useState, useEffect, useCallback } from 'react'
import { ChevronRight } from 'lucide-react'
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
      className={`px-4 py-3.5 ${onClick ? 'cursor-pointer hover:bg-slate-50/80 transition-colors' : ''}`}
    >
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">{value}</p>
      {sublabel && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{sublabel}</p>}
    </div>
  )
}

export function EmployeeDashboard({ onNavigate }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await dashboardApi.getEmployeeDashboard()
      setData(res)
    } catch (err) {
      setError(err.message || 'Failed to load employee dashboard')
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
        <Skeleton className="h-56 w-full rounded-lg" />
      </div>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />
  }

  const {
    assigned_courses = [],
    active_training_programs = [],
    learning_progress = {
      total_courses: 0,
      completed_courses: 0,
      total_modules: 0,
      completed_modules: 0,
      overall_progress: 0,
    },
    pending_assessments = [],
    earned_certificates = [],
  } = data || {}

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Learning"
        description="Track assigned courses, active training programs, assessments, and certificates."
      />

      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <SummaryCell
          label="Enrolled Courses"
          value={learning_progress.total_courses || 0}
          sublabel={`${learning_progress.completed_courses || 0} completed`}
          onClick={onNavigate ? () => onNavigate('my-learning', 'My Learning') : undefined}
        />
        <SummaryCell
          label="Training Cohorts"
          value={active_training_programs.length}
          sublabel="Active enrollments"
          onClick={onNavigate ? () => onNavigate('my-learning', 'My Learning') : undefined}
        />
        <SummaryCell
          label="Overall Progress"
          value={`${learning_progress.overall_progress || 0}%`}
          sublabel={`${learning_progress.completed_modules || 0} of ${
            learning_progress.total_modules || 0
          } modules`}
        />
        <SummaryCell
          label="Earned Certificates"
          value={earned_certificates.length}
          sublabel="Verified credentials"
          onClick={onNavigate ? () => onNavigate('my-certificates', 'My Certificates') : undefined}
        />
      </div>

      {/* Assigned Courses Table */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <CardTitle>Assigned Courses</CardTitle>
            <CardDescription>{assigned_courses.length} course(s)</CardDescription>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('my-learning', 'My Learning')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              <span>Open Learning Workspace</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </CardHeader>

        {assigned_courses.length === 0 ? (
          <EmptyState
            title="No assigned courses"
            description="No courses currently assigned. Contact your administrator for enrollment."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assigned_courses.map((course) => (
                <TableRow
                  key={course.enrollment_id}
                  onClick={() => onNavigate && onNavigate('my-learning', 'My Learning')}
                  className="cursor-pointer"
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                        {course.code}
                      </span>
                      <span className="font-medium text-slate-900">{course.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-500">{course.category}</TableCell>
                  <TableCell>
                    <Badge
                      variant={course.status === 'COMPLETED' ? 'success' : 'warning'}
                      size="sm"
                    >
                      {course.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="w-48">
                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${
                            course.progress_percentage === 100 ? 'bg-emerald-600' : 'bg-blue-600'
                          }`}
                          style={{ width: `${course.progress_percentage}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-700 tabular-nums w-9 text-right">
                        {course.progress_percentage}%
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Pending Assessments & Active Training Programs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Pending Assessments</CardTitle>
              <CardDescription>{pending_assessments.length} remaining</CardDescription>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('my-assessments', 'My Assessments')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                <span>View All</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </CardHeader>

          {pending_assessments.length === 0 ? (
            <EmptyState
              title="No pending assessments"
              description="All assigned assessments have been completed."
            />
          ) : (
            <div className="divide-y divide-slate-200/80">
              {pending_assessments.map((asm) => (
                <div
                  key={asm.id}
                  onClick={() => onNavigate && onNavigate('my-assessments', 'My Assessments')}
                  className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors cursor-pointer flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      {asm.code}
                    </span>
                    <h3 className="text-xs font-semibold text-slate-900 mt-1">{asm.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{asm.course_or_program}</p>
                  </div>
                  <div className="text-right text-xs shrink-0 tabular-nums">
                    <p className="text-slate-700 font-medium">Pass: {asm.passing_percentage}%</p>
                    <p className="text-slate-400 text-[11px]">{asm.time_limit_minutes} mins</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Active Training Programs</CardTitle>
              <CardDescription>{active_training_programs.length} cohort(s)</CardDescription>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('my-learning', 'My Learning')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                <span>View All</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </CardHeader>

          {active_training_programs.length === 0 ? (
            <EmptyState
              title="No active programs"
              description="You have no active training program enrollments."
            />
          ) : (
            <div className="divide-y divide-slate-200/80">
              {active_training_programs.map((tp) => (
                <div
                  key={tp.enrollment_id}
                  onClick={() => onNavigate && onNavigate('my-learning', 'My Learning')}
                  className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors cursor-pointer flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      {tp.code}
                    </span>
                    <h3 className="text-xs font-semibold text-slate-900 mt-1">{tp.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{tp.location}</p>
                  </div>
                  <div className="text-right text-xs shrink-0">
                    <Badge variant="success" size="sm">
                      {tp.status}
                    </Badge>
                    <p className="text-slate-400 text-[11px] mt-1 tabular-nums">
                      {tp.start_date || 'TBD'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

export default EmployeeDashboard
