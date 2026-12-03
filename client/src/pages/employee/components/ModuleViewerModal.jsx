import React, { useEffect } from 'react'
import {
  BookOpen,
  CheckCircle2,
  PlayCircle,
  FileText,
  ExternalLink,
  X,
  Download,
} from 'lucide-react'

export function ModuleViewerModal({
  activeEnrollment,
  modules,
  loadingModules,
  activeModuleIndex,
  setActiveModuleIndex,
  togglingModuleId,
  onToggleModule,
  onClose,
}) {
  useEffect(() => {
    if (!activeEnrollment) return
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft' && activeModuleIndex > 0) {
        setActiveModuleIndex((prev) => prev - 1)
      } else if (e.key === 'ArrowRight' && activeModuleIndex < modules.length - 1) {
        setActiveModuleIndex((prev) => prev + 1)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [activeEnrollment, activeModuleIndex, modules.length, onClose, setActiveModuleIndex])

  if (!activeEnrollment) return null

  const currentModule = modules[activeModuleIndex]
  const isCourseCompleted = (activeEnrollment.progress_percentage || 0) === 100 && modules.length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-blue-600 font-mono">
                {activeEnrollment.course_details?.code}
              </span>
              <span className="text-xs text-slate-300">&bull;</span>
              <h2 className="text-sm font-semibold text-slate-900 truncate">
                {activeEnrollment.course_details?.title}
              </h2>
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
              <span>
                Progress: {activeEnrollment.completed_modules || 0} /{' '}
                {activeEnrollment.total_modules || 0} completed
              </span>
              <span className="font-semibold text-blue-700">
                ({activeEnrollment.progress_percentage || 0}%)
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close module viewer"
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Modules Sidebar */}
          <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/40 p-3 overflow-y-auto space-y-1.5 max-h-48 md:max-h-none">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1 block">
              Course Modules ({modules.length})
            </span>
            {loadingModules ? (
              <div className="p-4 text-center text-xs text-slate-400">Loading modules...</div>
            ) : modules.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">No modules in this course.</div>
            ) : (
              modules.map((m, idx) => {
                const isActive = idx === activeModuleIndex
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveModuleIndex(idx)}
                    className={`w-full text-left p-2.5 rounded-lg text-xs font-medium transition flex items-start justify-between gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-blue-900 border border-blue-200'
                        : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {m.content_type === 'VIDEO' ? (
                        <PlayCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      ) : m.content_type === 'DOCUMENT' ? (
                        <FileText className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      ) : (
                        <BookOpen className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className="block leading-tight text-slate-800 line-clamp-2">
                          {m.title}
                        </span>
                        <span className="text-[10px] text-slate-400 capitalize">
                          {m.content_type ? m.content_type.toLowerCase() : 'text'}
                        </span>
                      </div>
                    </div>

                    {m.is_completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0 mt-0.5" />
                    )}
                  </button>
                )
              })
            )}
          </div>

          {/* Module Content Area */}
          <div className="flex-1 p-6 overflow-y-auto flex flex-col justify-between">
            {currentModule ? (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">
                      Module {currentModule.order} &bull; {currentModule.content_type}
                    </span>
                    <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                      {currentModule.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleModule(currentModule.id)}
                    disabled={togglingModuleId === currentModule.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition border cursor-pointer shrink-0 ${
                      currentModule.is_completed
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {currentModule.is_completed ? 'Completed — Unmark' : 'Mark as Complete'}
                    </span>
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {currentModule.file_url && (
                    <div className="p-4 rounded-lg bg-blue-50/60 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                        <div>
                          <span className="text-xs font-semibold text-slate-900 block">
                            Attached Course Document / Material
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Download or preview learning material
                          </span>
                        </div>
                      </div>
                      <a
                        href={currentModule.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Open / Download</span>
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    </div>
                  )}

                  {currentModule.content_type === 'VIDEO' ? (
                    <div className="space-y-3">
                      <div className="aspect-video w-full rounded-lg bg-slate-950 overflow-hidden flex items-center justify-center">
                        <video controls className="w-full h-full" src={currentModule.content_data}>
                          Your browser does not support the video tag.
                        </video>
                      </div>
                      <p className="text-xs text-slate-500">
                        Streaming source:{' '}
                        <span className="font-mono text-slate-600">
                          {currentModule.content_data}
                        </span>
                      </p>
                    </div>
                  ) : currentModule.content_type === 'LINK' ||
                    (currentModule.content_data &&
                      currentModule.content_data.trim().startsWith('http')) ? (
                    <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                      <p className="font-medium text-slate-900 text-sm">External Learning Resource</p>
                      <p className="text-xs text-slate-600">
                        Access the designated online material or reference guide at the link below:
                      </p>
                      <a
                        href={currentModule.content_data.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition"
                      >
                        <span>Visit Resource URL</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ) : (
                    <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-3">
                      <p className="font-medium text-slate-900 text-sm">
                        Learning Material & Content Guide
                      </p>
                      <div className="whitespace-pre-wrap">
                        {currentModule.content_data || 'No written text provided for this module.'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                Select a module to view instructional content.
              </div>
            )}

            <div className="mt-8 pt-4 border-t border-slate-100 space-y-3">
              {isCourseCompleted && (
                <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between gap-2">
                  <span className="font-medium">
                    All modules in this course are complete. Check My Assessments or My Certificates for next steps.
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={activeModuleIndex <= 0}
                  onClick={() => setActiveModuleIndex((prev) => prev - 1)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Previous Module
                </button>
                <span className="hidden sm:inline text-[11px] text-slate-400">
                  Use &larr; / &rarr; arrow keys to navigate
                </span>
                <button
                  type="button"
                  disabled={activeModuleIndex >= modules.length - 1}
                  onClick={() => setActiveModuleIndex((prev) => prev + 1)}
                  className="px-3 py-1.5 text-xs font-medium text-blue-600 border border-blue-200 rounded-md hover:bg-blue-50 disabled:opacity-40 cursor-pointer"
                >
                  Next Module
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
