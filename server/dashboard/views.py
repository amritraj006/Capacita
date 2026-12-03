from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from django.utils import timezone
from django.db.models import Count, Avg, Q

from accounts.models import User
from employees.models import Employee
from departments.models import Department
from courses.models import Course, CourseModule
from training.models import TrainingProgram
from enrollments.models import Enrollment
from progress.models import ModuleProgress
from assessments.models import Assessment, AssessmentSubmission
from certificates.models import Certificate
from accounts.permissions import is_trainer_approved


class AdminDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'ADMIN':
            return Response({'detail': 'Administrator access required.'}, status=status.HTTP_403_FORBIDDEN)

        total_employees = Employee.objects.count()
        total_departments = Department.objects.count()
        total_courses = Course.objects.count()

        tp_stats = TrainingProgram.objects.aggregate(
            total=Count('id'),
            completed=Count('id', filter=Q(status=TrainingProgram.Status.COMPLETED)),
        )
        total_training_programs = tp_stats['total'] or 0
        completed_training_programs = tp_stats['completed'] or 0

        enr_stats = Enrollment.objects.aggregate(
            total_training_enrollments=Count('id', filter=Q(training_program__isnull=False)),
            active_trainees=Count('employee', filter=Q(training_program__isnull=False), distinct=True),
            completed_trainings=Count('id', filter=Q(training_program__isnull=False, status=Enrollment.Status.COMPLETED)),
            total_course_enrollments=Count('id', filter=Q(course__isnull=False)),
            completed_courses=Count('id', filter=Q(course__isnull=False, status=Enrollment.Status.COMPLETED)),
            in_progress_courses=Count('id', filter=Q(course__isnull=False, status=Enrollment.Status.IN_PROGRESS)),
            enrolled_status_count=Count('id', filter=Q(status=Enrollment.Status.ENROLLED)),
            in_progress_status_count=Count('id', filter=Q(status=Enrollment.Status.IN_PROGRESS)),
            completed_status_count=Count('id', filter=Q(status=Enrollment.Status.COMPLETED)),
            dropped_status_count=Count('id', filter=Q(status=Enrollment.Status.DROPPED)),
            active_learners=Count('employee', distinct=True),
            total_active_enrollments=Count('id', filter=~Q(status__in=[Enrollment.Status.COMPLETED, Enrollment.Status.DROPPED])),
        )

        total_training_enrollments = enr_stats['total_training_enrollments'] or 0
        active_trainees = enr_stats['active_trainees'] or 0
        completed_trainings = enr_stats['completed_trainings'] or 0
        total_course_enrollments = enr_stats['total_course_enrollments'] or 0
        completed_courses = enr_stats['completed_courses'] or 0
        in_progress_courses = enr_stats['in_progress_courses'] or 0
        course_completion_rate = round((completed_courses / total_course_enrollments * 100), 1) if total_course_enrollments > 0 else 0
        enrolled_status_count = enr_stats['enrolled_status_count'] or 0
        in_progress_status_count = enr_stats['in_progress_status_count'] or 0
        completed_status_count = enr_stats['completed_status_count'] or 0
        dropped_status_count = enr_stats['dropped_status_count'] or 0
        active_learners = enr_stats['active_learners'] or 0
        total_active_enrollments = enr_stats['total_active_enrollments'] or 0
        total_modules_completed = ModuleProgress.objects.filter(is_completed=True).count()

        # Recent activities feed
        activities = []
        recent_enrollments = Enrollment.objects.select_related('employee__user', 'course', 'training_program').order_by('-enrolled_at')[:5]
        for enr in recent_enrollments:
            target = enr.course.title if enr.course else (enr.training_program.title if enr.training_program else 'Curriculum')
            activities.append({
                'id': f"enr-{enr.id}",
                'type': 'ENROLLMENT',
                'title': f"New Enrollment: {enr.employee.user.first_name} {enr.employee.user.last_name}",
                'description': f"Enrolled in {target} ({enr.get_status_display()})",
                'timestamp': enr.enrolled_at.isoformat() if enr.enrolled_at else None,
            })

        recent_submissions = AssessmentSubmission.objects.select_related('employee__user', 'assessment').order_by('-submitted_at')[:5]
        for sub in recent_submissions:
            outcome = 'PASSED' if sub.is_passed else ('EVALUATED' if sub.status == 'EVALUATED' else 'SUBMITTED')
            score_disp = sub.percentage if sub.percentage is not None else (sub.score if sub.score is not None else 0)
            activities.append({
                'id': f"sub-{sub.id}",
                'type': 'ASSESSMENT',
                'title': f"Assessment Submitted: {sub.assessment.title}",
                'description': f"{sub.employee.user.first_name} {sub.employee.user.last_name} scored {score_disp}% ({outcome})",
                'timestamp': sub.submitted_at.isoformat() if sub.submitted_at else None,
            })

        recent_certs = Certificate.objects.select_related('employee__user', 'course', 'training_program').order_by('-issued_at')[:5]
        for cert in recent_certs:
            activities.append({
                'id': f"cert-{cert.id}",
                'type': 'CERTIFICATE',
                'title': f"Certificate Issued: {cert.certificate_number}",
                'description': f"Awarded to {cert.employee.user.first_name} {cert.employee.user.last_name} ({cert.title})",
                'timestamp': cert.issued_at.isoformat() if cert.issued_at else None,
            })

        # Sort activities descending by timestamp
        activities.sort(key=lambda x: x['timestamp'] or '', reverse=True)
        activities = activities[:10]

        return Response({
            'total_employees': total_employees,
            'total_departments': total_departments,
            'total_courses': total_courses,
            'total_training_programs': total_training_programs,
            'total_active_enrollments': total_active_enrollments,
            'completed_training_programs': completed_training_programs,
            'training_participation': {
                'total_enrollments': total_training_enrollments,
                'active_trainees': active_trainees,
                'completed_trainings': completed_trainings,
            },
            'course_completion': {
                'total_enrollments': total_course_enrollments,
                'completed': completed_courses,
                'in_progress': in_progress_courses,
                'completion_rate': course_completion_rate,
            },
            'employee_learning_overview': {
                'enrolled': enrolled_status_count,
                'in_progress': in_progress_status_count,
                'completed': completed_status_count,
                'dropped': dropped_status_count,
                'active_learners': active_learners,
                'total_modules_completed': total_modules_completed,
            },
            'recent_activities': activities,
        })


class TrainerDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if not is_trainer_approved(request.user):
            return Response(
                {'detail': 'Trainer access restricted. Your application is either pending approval, rejected, or inactive.'},
                status=status.HTTP_403_FORBIDDEN
            )

        user = request.user
        # Programs led by trainer (annotated with enrollment counts in 1 query)
        programs_qs = TrainingProgram.objects.filter(lead_trainer=user)
        if not programs_qs.exists() and user.role == 'ADMIN':
            programs_qs = TrainingProgram.objects.all()

        programs_list = list(
            programs_qs.annotate(
                enrolled_count=Count('enrollments', distinct=True),
                completed_count=Count(
                    'enrollments',
                    filter=Q(enrollments__status=Enrollment.Status.COMPLETED),
                    distinct=True,
                ),
            )
        )

        assigned_programs_data = []
        upcoming = []
        upcoming_programs_count = 0
        ongoing_programs_count = 0
        completed_programs_count = 0
        all_program_ids = []

        for prog in programs_list:
            all_program_ids.append(prog.id)
            assigned_programs_data.append({
                'id': prog.id,
                'code': prog.code,
                'title': prog.title,
                'status': prog.status,
                'start_date': prog.start_date,
                'end_date': prog.end_date,
                'location_or_link': prog.location_or_link,
                'enrolled_count': prog.enrolled_count,
                'completed_count': prog.completed_count,
            })
            if prog.status == TrainingProgram.Status.SCHEDULED:
                upcoming_programs_count += 1
            elif prog.status == TrainingProgram.Status.IN_PROGRESS:
                ongoing_programs_count += 1
            elif prog.status == TrainingProgram.Status.COMPLETED:
                completed_programs_count += 1

            if prog.status in [TrainingProgram.Status.SCHEDULED, TrainingProgram.Status.IN_PROGRESS]:
                upcoming.append({
                    'id': prog.id,
                    'title': prog.title,
                    'code': prog.code,
                    'status': prog.status,
                    'start_date': prog.start_date,
                    'end_date': prog.end_date,
                    'location': prog.location_or_link or 'Virtual Classroom',
                })

        # Assigned employees across trainer programs
        trainer_enrollments = list(
            Enrollment.objects.filter(training_program_id__in=all_program_ids)
            .select_related('employee__user', 'employee__department')
        )
        assigned_emp_ids = {enr.employee_id for enr in trainer_enrollments}
        assigned_employees_count = len(assigned_emp_ids)

        assigned_employees_list = []
        seen_emps = set()
        for enr in trainer_enrollments:
            emp = enr.employee
            if emp.id in seen_emps:
                continue
            seen_emps.add(emp.id)
            assigned_employees_list.append({
                'id': emp.id,
                'employee_id': emp.employee_id,
                'name': f"{emp.user.first_name} {emp.user.last_name}",
                'email': emp.user.email,
                'department': emp.department.name if emp.department else 'Unassigned',
                'designation': emp.designation or '',
            })
            if len(assigned_employees_list) >= 10:
                break

        # Learner progress in trainer's domain
        total_modules_completed = ModuleProgress.objects.filter(
            enrollment__training_program_id__in=all_program_ids,
            is_completed=True
        ).count()
        total_enrollments_count = len(trainer_enrollments)
        completed_enrollments_count = sum(1 for e in trainer_enrollments if e.status == Enrollment.Status.COMPLETED)
        cohort_completion_rate = round((completed_enrollments_count / total_enrollments_count * 100), 1) if total_enrollments_count > 0 else 0

        # Assessment metrics (single aggregate query)
        assessments_qs = Assessment.objects.filter(
            Q(training_program_id__in=all_program_ids) | Q(created_by=user)
        )
        if not assessments_qs.exists() and user.role == 'ADMIN':
            assessments_qs = Assessment.objects.all()

        assessment_ids = list(assessments_qs.values_list('id', flat=True))
        sub_stats = AssessmentSubmission.objects.filter(assessment_id__in=assessment_ids).aggregate(
            total_submissions=Count('id'),
            pending_evaluations=Count('id', filter=Q(evaluated_at__isnull=True) | Q(status=AssessmentSubmission.Status.SUBMITTED)),
            passed_submissions=Count('id', filter=Q(is_passed=True)),
            avg_pct=Avg('percentage'),
            avg_score=Avg('score'),
        )
        avg_val = sub_stats['avg_pct'] if sub_stats['avg_pct'] is not None else sub_stats['avg_score']
        avg_score = round(float(avg_val), 1) if avg_val is not None else 0

        return Response({
            'assigned_programs_count': len(assigned_programs_data),
            'upcoming_programs_count': upcoming_programs_count,
            'ongoing_programs_count': ongoing_programs_count,
            'completed_programs_count': completed_programs_count,
            'assigned_programs': assigned_programs_data,
            'assigned_employees_count': assigned_employees_count,
            'assigned_employees': assigned_employees_list,
            'upcoming_activities': upcoming,
            'learner_progress': {
                'total_enrolled': total_enrollments_count,
                'completed': completed_enrollments_count,
                'completion_rate': cohort_completion_rate,
                'modules_completed': total_modules_completed,
            },
            'assessment_info': {
                'total_assessments': len(assessment_ids),
                'total_submissions': sub_stats['total_submissions'] or 0,
                'pending_evaluations': sub_stats['pending_evaluations'] or 0,
                'passed_submissions': sub_stats['passed_submissions'] or 0,
                'average_score': avg_score,
            }
        })


class EmployeeDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if not hasattr(user, 'employee_profile'):
            return Response({
                'has_profile': False,
                'assigned_courses': [],
                'active_training_programs': [],
                'completed_training_programs': 0,
                'learning_progress': {
                    'total_courses': 0,
                    'completed_courses': 0,
                    'overall_progress': 0,
                    'total_modules': 0,
                    'completed_modules': 0,
                },
                'pending_assessments': [],
                'completed_courses': [],
                'earned_certificates': [],
            })

        employee = user.employee_profile

        # Course enrollments (prefetched to avoid N+1 module/progress queries)
        course_enrs = Enrollment.objects.filter(
            employee=employee, course__isnull=False
        ).select_related('course').prefetch_related('course__modules', 'module_progress')
        assigned_courses = []
        completed_courses = []

        for enr in course_enrs:
            c = enr.course
            total_m = len(c.modules.all())
            comp_m = sum(1 for mp in enr.module_progress.all() if mp.is_completed)
            pct = round((comp_m / total_m * 100), 1) if total_m > 0 else 0
            item = {
                'enrollment_id': enr.id,
                'course_id': c.id,
                'code': c.code,
                'title': c.title,
                'category': c.category,
                'status': enr.status,
                'progress_percentage': pct,
                'completed_modules': comp_m,
                'total_modules': total_m,
                'enrolled_at': enr.enrolled_at,
                'completed_at': enr.completed_at,
            }
            assigned_courses.append(item)
            if enr.status == Enrollment.Status.COMPLETED:
                completed_courses.append(item)

        # Active training programs
        trn_enrs = Enrollment.objects.filter(employee=employee, training_program__isnull=False).select_related('training_program')
        active_trainings = []
        for enr in trn_enrs:
            tp = enr.training_program
            active_trainings.append({
                'enrollment_id': enr.id,
                'training_id': tp.id,
                'code': tp.code,
                'title': tp.title,
                'status': tp.status,
                'enrollment_status': enr.status,
                'start_date': tp.start_date,
                'end_date': tp.end_date,
                'location': tp.location_or_link or 'Virtual Classroom',
            })

        # Overall progress
        total_courses_count = len(assigned_courses)
        completed_count = len(completed_courses)
        total_mods = sum(c['total_modules'] for c in assigned_courses)
        comp_mods = sum(c['completed_modules'] for c in assigned_courses)
        overall_progress = round((comp_mods / total_mods * 100), 1) if total_mods > 0 else 0

        # Pending assessments (assessments for enrolled courses/programs not yet passed)
        enrolled_course_ids = [c['course_id'] for c in assigned_courses]
        enrolled_trn_ids = [t['training_id'] for t in active_trainings]

        relevant_assessments = Assessment.objects.filter(
            Q(course_id__in=enrolled_course_ids) | Q(training_program_id__in=enrolled_trn_ids)
        ).select_related('course', 'training_program')

        passed_asm_ids = set(
            AssessmentSubmission.objects.filter(
                employee=employee,
                is_passed=True
            ).values_list('assessment_id', flat=True)
        )

        pending_assessments = []
        for asm in relevant_assessments:
            if asm.id not in passed_asm_ids:
                pending_assessments.append({
                    'id': asm.id,
                    'code': asm.code,
                    'title': asm.title,
                    'passing_percentage': asm.passing_percentage,
                    'time_limit_minutes': asm.time_limit_minutes,
                    'course_or_program': asm.course.title if asm.course else (asm.training_program.title if asm.training_program else 'General'),
                })

        # Earned certificates
        certs = Certificate.objects.filter(employee=employee, status=Certificate.Status.ACTIVE).select_related('course', 'training_program')
        earned_certificates = []
        for cert in certs:
            earned_certificates.append({
                'id': cert.id,
                'certificate_number': cert.certificate_number,
                'verification_code': cert.verification_code,
                'title': cert.title,
                'target': cert.course.title if cert.course else (cert.training_program.title if cert.training_program else 'Curriculum'),
                'issued_at': cert.issued_at,
                'grade_score': cert.grade_score,
            })

        return Response({
            'has_profile': True,
            'assigned_courses': assigned_courses,
            'active_training_programs': active_trainings,
            'completed_training_programs': sum(1 for t in active_trainings if t['enrollment_status'] == Enrollment.Status.COMPLETED),
            'learning_progress': {
                'total_courses': total_courses_count,
                'completed_courses': completed_count,
                'overall_progress': overall_progress,
                'total_modules': total_mods,
                'completed_modules': comp_mods,
            },
            'pending_assessments': pending_assessments,
            'completed_courses': completed_courses,
            'earned_certificates': earned_certificates,
        })


class ReportsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role not in ['ADMIN', 'TRAINER']:
            return Response({'detail': 'Administrator or Trainer access required for reports.'}, status=status.HTTP_403_FORBIDDEN)

        # 1. Department-wise Training Participation (annotated in 1 query)
        dept_report = []
        depts = Department.objects.annotate(
            employee_count=Count('employees', distinct=True),
            total_enrollments=Count('employees__enrollments', distinct=True),
            completed_enrollments=Count(
                'employees__enrollments',
                filter=Q(employees__enrollments__status=Enrollment.Status.COMPLETED),
                distinct=True,
            ),
        )
        for dept in depts:
            tot = dept.total_enrollments or 0
            comp = dept.completed_enrollments or 0
            rate = round((comp / tot * 100), 1) if tot > 0 else 0
            dept_report.append({
                'department_id': dept.id,
                'department_name': dept.name,
                'employee_count': dept.employee_count or 0,
                'total_enrollments': tot,
                'completed_enrollments': comp,
                'completion_rate': rate,
            })

        # 2. Employee Learning Progress (annotated in 1 query)
        emp_report = []
        emps = Employee.objects.select_related('user', 'department').annotate(
            total_enrollments=Count('enrollments', distinct=True),
            completed=Count('enrollments', filter=Q(enrollments__status=Enrollment.Status.COMPLETED), distinct=True),
            in_progress=Count('enrollments', filter=Q(enrollments__status=Enrollment.Status.IN_PROGRESS), distinct=True),
            modules_completed=Count(
                'enrollments__module_progress',
                filter=Q(enrollments__module_progress__is_completed=True),
                distinct=True,
            ),
            certificates_count=Count(
                'certificates',
                filter=Q(certificates__status=Certificate.Status.ACTIVE),
                distinct=True,
            ),
        )
        for emp in emps:
            emp_report.append({
                'id': emp.id,
                'employee_id': emp.employee_id,
                'name': f"{emp.user.first_name} {emp.user.last_name}",
                'department': emp.department.name if emp.department else 'Unassigned',
                'designation': emp.designation or '',
                'total_enrollments': emp.total_enrollments or 0,
                'completed': emp.completed or 0,
                'in_progress': emp.in_progress or 0,
                'modules_completed': emp.modules_completed or 0,
                'certificates_count': emp.certificates_count or 0,
            })

        # 3. Course Completion Report (annotated in 1 query)
        course_report = []
        courses = Course.objects.annotate(
            total_enrolled=Count('enrollments', distinct=True),
            completed=Count('enrollments', filter=Q(enrollments__status=Enrollment.Status.COMPLETED), distinct=True),
            in_progress=Count('enrollments', filter=Q(enrollments__status=Enrollment.Status.IN_PROGRESS), distinct=True),
        )
        for c in courses:
            tot = c.total_enrolled or 0
            comp = c.completed or 0
            rate = round((comp / tot * 100), 1) if tot > 0 else 0
            course_report.append({
                'course_id': c.id,
                'code': c.code,
                'title': c.title,
                'category': c.category,
                'level': c.level,
                'total_enrolled': tot,
                'in_progress': c.in_progress or 0,
                'completed': comp,
                'completion_rate': rate,
            })

        # 4. Training Activity Report (annotated in 1 query)
        training_report = []
        trainings = TrainingProgram.objects.select_related('lead_trainer').annotate(
            enrolled_participants=Count('enrollments', distinct=True),
            completed_participants=Count(
                'enrollments',
                filter=Q(enrollments__status=Enrollment.Status.COMPLETED),
                distinct=True,
            ),
        )
        for tp in trainings:
            trainer_name = f"{tp.lead_trainer.first_name} {tp.lead_trainer.last_name}" if tp.lead_trainer else 'Unassigned'
            training_report.append({
                'training_id': tp.id,
                'code': tp.code,
                'title': tp.title,
                'status': tp.status,
                'lead_trainer': trainer_name,
                'start_date': tp.start_date,
                'end_date': tp.end_date,
                'max_participants': tp.max_participants,
                'enrolled_participants': tp.enrolled_participants or 0,
                'completed_participants': tp.completed_participants or 0,
            })

        # 5. Assessment Performance Report (annotated in 1 query)
        assessment_report = []
        assessments = Assessment.objects.select_related('course', 'training_program').annotate(
            total_submissions=Count('submissions', distinct=True),
            passed_count=Count('submissions', filter=Q(submissions__is_passed=True), distinct=True),
            failed_count=Count(
                'submissions',
                filter=Q(submissions__is_passed=False, submissions__status=AssessmentSubmission.Status.EVALUATED),
                distinct=True,
            ),
            avg_pct=Avg('submissions__percentage'),
            avg_score=Avg('submissions__score'),
        )
        for asm in assessments:
            tot_subs = asm.total_submissions or 0
            passed = asm.passed_count or 0
            pass_rate = round((passed / tot_subs * 100), 1) if tot_subs > 0 else 0
            avg_val = asm.avg_pct if asm.avg_pct is not None else asm.avg_score
            avg_score = round(float(avg_val), 1) if avg_val is not None else 0
            target = asm.course.title if asm.course else (asm.training_program.title if asm.training_program else 'General')
            assessment_report.append({
                'assessment_id': asm.id,
                'code': asm.code,
                'title': asm.title,
                'target': target,
                'passing_percentage': asm.passing_percentage,
                'total_submissions': tot_subs,
                'passed_count': passed,
                'failed_count': asm.failed_count or 0,
                'pass_rate': pass_rate,
                'average_score': avg_score,
            })

        return Response({
            'department_participation': dept_report,
            'employee_progress': emp_report,
            'course_completion': course_report,
            'training_activities': training_report,
            'assessment_performance': assessment_report,
        })
