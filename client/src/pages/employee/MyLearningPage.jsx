import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  BookOpen,
  GraduationCap,
  CheckCircle2,
  Clock,
  PlayCircle,
  ChevronRight,
  Calendar,
  MapPin,
  User,
  RefreshCw,
} from 'lucide-react'
import { enrollmentsApi } from '../../api/enrollments'
import {
  PageHeader,
  StatCard,
  Card,
  Badge,
  Button,
  SearchBar,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../design-system'
import { ModuleViewerModal } from './components/ModuleViewerModal'

export function MyLearningPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState({ enrolled_courses: [], enrolled_programs: [] })
  const [activeTab, setActiveTab] = useState('courses')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [error, setError] = useState(null)

  const [activeEnrollment, setActiveEnrollment] = useState(null)
  const [modules, setModules] = useState([])
  const [loadingModules, setLoadingModules] = useState(false)
  const [activeModuleIndex, setActiveModuleIndex] = useState(0)
  const [togglingModuleId, setTogglingModuleId] = useState(null)
  const [launchingCourseId, setLaunchingCourseId] = useState(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await enrollmentsApi.getMyLearning()
      setData(res)
    } catch (err) {
      setError(err.message || 'Unable to load your learning activities.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openModuleViewer = async (enrollment) => {
    setActiveEnrollment(enrollment)
    setActiveModuleIndex(0)
    setLoadingModules(true)
    try {
      const moduleList = await enrollmentsApi.getEnrollmentModules(enrollment.id)
      setModules(moduleList.modules || (Array.isArray(moduleList) ? moduleList : []))
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingModules(false)
    }
  }

  const handleOpenProgramCourse = async (programEnrollmentId, courseId) => {
    try {
      setLaunchingCourseId(courseId)
      const courseEnrollment = await enrollmentsApi.openProgramCourse(programEnrollmentId, courseId)
      await openModuleViewer(courseEnrollment)
      loadData()
    } catch (err) {
      alert(err.message || 'Unable to open course materials.')
    } finally {
      setLaunchingCourseId(null)
    }
  }

  const handleToggleModule = async (moduleId) => {
    if (!activeEnrollment) return
    setTogglingModuleId(moduleId)
    try {
      const result = await enrollmentsApi.toggleModuleCompletion(activeEnrollment.id, moduleId)

      setActiveEnrollment((prev) => ({
        ...prev,
        progress_percentage: result.progress_percentage,
        completed_modules: result.completed_modules,
        status: result.status,
      }))

      setModules((prev) =>
        prev.map((m) =>
          m.id === moduleId
            ? {
                ...m,
                is_completed: result.module_completed,
                completed_at: result.module_completed ? new Date().toISOString() : null,
              }
            : m
        )
      )

      setData((prev) => ({
        ...prev,
        enrolled_courses: prev.enrolled_courses.map((item) =>
          item.id === activeEnrollment.id
            ? {
                ...item,
                progress_percentage: result.progress_percentage,
                completed_modules: result.completed_modules,
                status: result.status,
              }
            : item
        ),
      }))
    } catch (err) {
      alert(err.message || 'Error updating module completion.')
    } finally {
      setTogglingModuleId(null)
    }
  }

  const courses = data.enrolled_courses || []
  const programs = data.enrolled_programs || []

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return courses.filter((e) => {
      if (statusFilter === 'COMPLETED' && e.status !== 'COMPLETED') return false
      if (statusFilter === 'IN_PROGRESS' && e.status === 'COMPLETED') return false
      if (!q) return true
      const c = e.course_details || {}
      return (
        (c.title || '').toLowerCase().includes(q) ||
        (c.code || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q)
      )
    })
  }, [courses, searchQuery, statusFilter])

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return programs.filter((e) => {
      if (statusFilter === 'COMPLETED' && e.status !== 'COMPLETED') return false
      if (statusFilter === 'IN_PROGRESS' && e.status === 'COMPLETED') return false
      if (!q) return true
      const p = e.program_details || {}
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.code || '').toLowerCase().includes(q)
      )
    })
  }, [programs, searchQuery, statusFilter])

  const totalAssigned = courses.length + programs.length
  const completedCount =
    courses.filter((c) => c.status === 'COMPLETED').length +
    programs.filter((p) => p.status === 'COMPLETED').length
  const inProgressCount =
    courses.filter((c) => c.status === 'IN_PROGRESS' || c.status === 'ENROLLED').length +
    programs.filter((p) => p.status === 'IN_PROGRESS' || p.status === 'ENROLLED').length

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BookOpen}
        title="My Learning Activities"
        description="Access your enrolled courses and training programs, study materials, and complete learning modules."
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={RefreshCw}
            onClick={loadData}
            disabled={loading}
          >
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Enrolled Activities"
          value={totalAssigned}
          sublabel="Courses & Programs"
          icon={BookOpen}
          accent="blue"
        />
        <StatCard
          label="Active / In Progress"
          value={inProgressCount}
          sublabel="Pending completion"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Completed"
          value={completedCount}
          sublabel="Completed courses & programs"
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Tabs + Interactive Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-2">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('courses')}
            className={`pb-2 text-xs font-semibold border-b-2 flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'courses'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Assigned Courses ({courses.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('programs')}
            className={`pb-2 text-xs font-semibold border-b-2 flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'programs'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Training Programs ({programs.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md bg-slate-100 p-0.5 text-[11px] font-medium">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'IN_PROGRESS', label: 'In Progress' },
              { id: 'COMPLETED', label: 'Completed' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-white text-slate-900'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Filter by title or code..."
            className="w-48"
          />
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={loadData} />}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      ) : activeTab === 'courses' ? (
        filteredCourses.length === 0 ? (
          <Card className="p-10">
            <EmptyState
              icon={BookOpen}
              title={courses.length === 0 ? 'No Enrolled Courses Found' : 'No Matching Courses'}
              description={
                courses.length === 0
                  ? 'You are currently not enrolled in any individual courses. Check your Training Programs tab or contact your administrator.'
                  : 'Try clearing your search or status filter.'
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCourses.map((enrollment) => {
              const course = enrollment.course_details || {}
              const pct = enrollment.progress_percentage || 0
              const isCompleted = enrollment.status === 'COMPLETED'

              return (
                <Card key={enrollment.id} className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-mono">
                        {course.code || 'COURSE'}
                      </span>
                      <Badge variant={isCompleted ? 'success' : 'info'} size="sm">
                        {isCompleted ? 'Completed' : 'In Progress'}
                      </Badge>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {course.title || 'Untitled Course'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {course.description || 'No description provided.'}
                    </p>

                    <div className="flex items-center gap-2 mt-3">
                      <Badge variant="neutral" size="sm">
                        {course.category || 'General'}
                      </Badge>
                      {course.duration_hours && (
                        <Badge variant="neutral" size="sm">
                          {course.duration_hours} hrs
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
                      <span className="font-medium">
                        {enrollment.completed_modules || 0} of {enrollment.total_modules || 0}{' '}
                        Modules Completed
                      </span>
                      <span className="font-semibold text-slate-900">{pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isCompleted ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-4 w-full"
                      leftIcon={BookOpen}
                      rightIcon={ChevronRight}
                      onClick={() => openModuleViewer(enrollment)}
                    >
                      Access Course Modules
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )
      ) : filteredPrograms.length === 0 ? (
        <Card className="p-10">
          <EmptyState
            icon={GraduationCap}
            title={programs.length === 0 ? 'No Scheduled Training Programs' : 'No Matching Programs'}
            description={
              programs.length === 0
                ? 'You are not enrolled in any training programs at this time.'
                : 'Try clearing your search or status filter.'
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredPrograms.map((enrollment) => {
            const prog = enrollment.program_details || {}
            return (
              <Card key={enrollment.id} className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-mono">
                        {prog.code || 'PROGRAM'}
                      </span>
                      <Badge variant="warning" size="sm">
                        {prog.status || 'Ongoing'}
                      </Badge>
                      <Badge variant="neutral" size="sm">
                        {enrollment.enrollment_type || 'Mandatory'}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">{prog.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-2xl">{prog.description}</p>
                  </div>

                  <div className="text-left md:text-right shrink-0">
                    <span className="text-[11px] text-slate-400 block">Enrolled Date</span>
                    <span className="text-xs font-medium text-slate-700">
                      {new Date(enrollment.enrolled_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {prog.start_date ? new Date(prog.start_date).toLocaleDateString() : 'TBD'}{' '}
                      &mdash;{' '}
                      {prog.end_date ? new Date(prog.end_date).toLocaleDateString() : 'TBD'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Trainer: {prog.lead_trainer_name || 'Assigned Instructor'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {prog.location_or_link || 'Capacita Learning Portal'}
                    </span>
                  </div>
                </div>

                {prog.courses && prog.courses.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block mb-2">
                      Included Courses in Program ({prog.courses.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {prog.courses.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-start gap-2">
                            <BookOpen className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold text-slate-900 block leading-tight">
                                {c.code}: {c.title}
                              </span>
                              {c.duration_hours && (
                                <span className="text-[10px] text-slate-500 mt-0.5 block">
                                  Duration: {c.duration_hours} hrs
                                </span>
                              )}
                            </div>
                          </div>

                          <Button
                            variant="primary"
                            size="sm"
                            className="w-full"
                            leftIcon={PlayCircle}
                            loading={launchingCourseId === c.id}
                            onClick={() => handleOpenProgramCourse(enrollment.id, c.id)}
                          >
                            {launchingCourseId === c.id ? 'Loading...' : 'Study Course'}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <ModuleViewerModal
        activeEnrollment={activeEnrollment}
        modules={modules}
        loadingModules={loadingModules}
        activeModuleIndex={activeModuleIndex}
        setActiveModuleIndex={setActiveModuleIndex}
        togglingModuleId={togglingModuleId}
        onToggleModule={handleToggleModule}
        onClose={() => setActiveEnrollment(null)}
      />
    </div>
  )
}
