import React, { useState, useEffect, useCallback } from 'react'
import {
  BookOpen,
  GraduationCap,
  TrendingUp,
  Award,
  CheckCircle,
  Calendar,
  CheckSquare,
  ChevronRight,
  Compass,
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
  Skeleton,
  ErrorState,
  EmptyState,
} from '../../design-system'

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
      <div className="space-y-6">
        <Skeleton className="h-14 w-72" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-56 w-full rounded-xl" />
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
    <div className="space-y-6">
      <PageHeader
        icon={Compass}
        title="My Learning Dashboard"
        description="Track your assigned courses, upcoming trainings, assessments, and verified certificates"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Enrolled Courses"
          value={learning_progress.total_courses || 0}
          sublabel={`${learning_progress.completed_courses || 0} completed`}
          icon={BookOpen}
          accent="blue"
          onClick={onNavigate ? () => onNavigate('my-learning', 'My Learning') : undefined}
        />
        <StatCard
          label="Training Cohorts"
          value={active_training_programs.length}
          sublabel="Active program enrollments"
          icon={GraduationCap}
          accent="slate"
          onClick={onNavigate ? () => onNavigate('my-learning', 'My Learning') : undefined}
        />
        <StatCard
          label="Overall Progress"
          value={`${learning_progress.overall_progress || 0}%`}
          sublabel={`${learning_progress.completed_modules || 0} of ${
            learning_progress.total_modules || 0
          } modules`}
          icon={TrendingUp}
          accent="emerald"
        />
        <StatCard
          label="Earned Certificates"
          value={earned_certificates.length}
          sublabel="Verified credentials"
          icon={Award}
          accent="blue"
          onClick={onNavigate ? () => onNavigate('my-certificates', 'My Certificates') : undefined}
        />
      </div>

      {/* Assigned Courses Section */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <CardTitle>Assigned Courses & Curriculum Progress</CardTitle>
            <CardDescription>{assigned_courses.length} assigned course(s)</CardDescription>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('my-learning', 'My Learning')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
            >
              <span>Go to Learning Workspace</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </CardHeader>

        {assigned_courses.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={BookOpen}
              title="No Assigned Courses"
              description="No courses currently assigned. Check back later or contact your administrator."
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {assigned_courses.map((course) => (
              <div
                key={course.enrollment_id}
                onClick={() => onNavigate && onNavigate('my-learning', 'My Learning')}
                className="px-6 py-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        {course.code}
                      </span>
                      <Badge
                        variant={course.status === 'COMPLETED' ? 'success' : 'warning'}
                        size="sm"
                      >
                        {course.status}
                      </Badge>
                      <span className="text-xs text-slate-400">&bull; {course.category}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 mt-1">{course.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {course.completed_modules} of {course.total_modules} modules completed
                    </p>
                  </div>
                  <div className="w-full sm:w-48">
                    <div className="flex justify-between text-xs text-slate-600 mb-1">
                      <span>Progress</span>
                      <span className="font-semibold text-slate-900">
                        {course.progress_percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          course.progress_percentage === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${course.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Pending Assessments & Active Training Programs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-blue-600" />
              <div>
                <CardTitle>Pending Assessments</CardTitle>
                <CardDescription>{pending_assessments.length} test(s) remaining</CardDescription>
              </div>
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
            <div className="p-8">
              <EmptyState
                icon={CheckCircle}
                title="All Caught Up"
                description="All assigned assessments have been completed and evaluated."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pending_assessments.map((asm) => (
                <div
                  key={asm.id}
                  onClick={() => onNavigate && onNavigate('my-assessments', 'My Assessments')}
                  className="px-6 py-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                        {asm.code}
                      </span>
                      <h3 className="text-xs font-semibold text-slate-900 mt-1">{asm.title}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Evaluating: {asm.course_or_program}
                      </p>
                    </div>
                    <div className="text-right text-xs shrink-0">
                      <p className="text-slate-700 font-medium">Pass: {asm.passing_percentage}%</p>
                      <p className="text-slate-400 text-[11px]">{asm.time_limit_minutes} mins</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <div>
                <CardTitle>Active Training Programs</CardTitle>
                <CardDescription>{active_training_programs.length} active cohort(s)</CardDescription>
              </div>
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
            <div className="p-8">
              <EmptyState
                icon={GraduationCap}
                title="No Active Programs"
                description="You have no active training program enrollments at this time."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {active_training_programs.map((tp) => (
                <div
                  key={tp.enrollment_id}
                  onClick={() => onNavigate && onNavigate('my-learning', 'My Learning')}
                  className="px-6 py-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                        {tp.code}
                      </span>
                      <h3 className="text-xs font-semibold text-slate-900 mt-1">{tp.title}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">{tp.location}</p>
                    </div>
                    <div className="text-right text-xs shrink-0">
                      <Badge variant="success" size="sm">
                        {tp.status}
                      </Badge>
                      <p className="text-slate-400 text-[11px] mt-1">{tp.start_date || 'TBD'}</p>
                    </div>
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
