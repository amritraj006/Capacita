import React, { useState, useEffect, useCallback } from 'react'
import {
  GraduationCap,
  Calendar,
  MapPin,
  BookOpen,
  Users,
  RefreshCw,
} from 'lucide-react'
import { trainingApi } from '../../api/training'
import {
  PageHeader,
  Card,
  Button,
  Badge,
  Modal,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../design-system'

export function TrainerProgramsPage() {
  const [programs, setPrograms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedProgram, setSelectedProgram] = useState(null)
  const [enrollments, setEnrollments] = useState([])
  const [loadingEnrollments, setLoadingEnrollments] = useState(false)

  const loadPrograms = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await trainingApi.getTrainingPrograms()
      setPrograms(Array.isArray(res) ? res : res.results || [])
    } catch (err) {
      setError(err.message || 'Failed to load assigned training programs')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPrograms()
  }, [loadPrograms])

  const openLearnersModal = async (prog) => {
    setSelectedProgram(prog)
    setLoadingEnrollments(true)
    try {
      const res = await trainingApi.getProgramEnrollments(prog.id)
      setEnrollments(Array.isArray(res) ? res : res.results || [])
    } catch {
      setEnrollments([])
    } finally {
      setLoadingEnrollments(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={GraduationCap}
        title="My Training Programs"
        description="View training programs assigned to you, associated courses, dates, and enrolled learner progress."
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={RefreshCw}
            onClick={loadPrograms}
            disabled={loading}
          >
            Refresh
          </Button>
        }
      />

      {error && <ErrorState message={error} onRetry={loadPrograms} />}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : programs.length === 0 ? (
        <Card className="p-10">
          <EmptyState
            icon={GraduationCap}
            title="No Assigned Training Programs"
            description="You have not been assigned to any training programs yet."
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {programs.map((p) => {
            const coursesList = p.courses_details || []
            return (
              <Card key={p.id} className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        {p.code}
                      </span>
                      <Badge variant="warning" size="sm">
                        {p.status}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        {p.enrolled_count || 0} / {p.max_participants} Enrolled
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mt-1.5">{p.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{p.description}</p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={Users}
                    onClick={() => openLearnersModal(p)}
                    className="shrink-0"
                  >
                    View Learners & Progress
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {p.start_date ? new Date(p.start_date).toLocaleDateString() : 'TBD'} &mdash;{' '}
                      {p.end_date ? new Date(p.end_date).toLocaleDateString() : 'TBD'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{p.location_or_link || 'Online / Classroom'}</span>
                  </div>
                </div>

                {coursesList.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                      Associated Courses ({coursesList.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {coursesList.map((c) => (
                        <div
                          key={c.id}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1.5"
                        >
                          <BookOpen className="w-3 h-3 text-blue-600" />
                          <span>
                            {c.code}: {c.title}
                          </span>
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

      <Modal
        isOpen={!!selectedProgram}
        onClose={() => setSelectedProgram(null)}
        title="Enrolled Learners"
        description={selectedProgram?.title || ''}
      >
        <div className="max-h-80 overflow-y-auto">
          {loadingEnrollments ? (
            <p className="text-xs text-slate-400 text-center py-4">Loading learners...</p>
          ) : enrollments.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">
              No learners enrolled in this program yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {enrollments.map((enr) => (
                <div key={enr.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{enr.employee_details?.name}</p>
                    <p className="text-slate-500">
                      {enr.employee_details?.employee_id} &bull;{' '}
                      {enr.employee_details?.department_name || 'Unassigned'}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={enr.status === 'COMPLETED' ? 'success' : 'info'}
                      size="sm"
                    >
                      {enr.status}
                    </Badge>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {enr.progress_percentage || 0}% progress
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
