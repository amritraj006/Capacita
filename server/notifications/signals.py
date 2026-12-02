from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model

from .models import Notification
from enrollments.models import Enrollment
from training.models import TrainingProgram
from assessments.models import Assessment, AssessmentSubmission
from certificates.models import Certificate
from accounts.models import TrainerApplication

User = get_user_model()


# ---------------------------------------------------------
# 1. Enrollment & Completion Notifications
# ---------------------------------------------------------
@receiver(pre_save, sender=Enrollment)
def track_enrollment_previous_status(sender, instance, **kwargs):
    if instance.pk:
        try:
            instance._prev_status = Enrollment.objects.values_list('status', flat=True).get(pk=instance.pk)
        except Enrollment.DoesNotExist:
            instance._prev_status = None
    else:
        instance._prev_status = None


@receiver(post_save, sender=Enrollment)
def notify_enrollment_events(sender, instance, created, **kwargs):
    try:
        user = instance.employee.user
        target = (
            instance.course.title
            if instance.course
            else (instance.training_program.title if instance.training_program else 'Learning Activity')
        )

        if created:
            Notification.objects.create(
                recipient=user,
                title=f"New Enrollment: {target}",
                message=f"You have been enrolled in {target}. Open My Learning to get started.",
                notification_type=Notification.NotificationType.ENROLLMENT_UPDATE,
            )
        elif getattr(instance, '_prev_status', None) != Enrollment.Status.COMPLETED and instance.status == Enrollment.Status.COMPLETED:
            Notification.objects.create(
                recipient=user,
                title=f"Completed: {target}",
                message=f"Congratulations! You have completed {target}.",
                notification_type=Notification.NotificationType.COMPLETION,
            )
    except Exception:
        pass


# ---------------------------------------------------------
# 2. Training Program Assignment Notifications
# ---------------------------------------------------------
@receiver(pre_save, sender=TrainingProgram)
def track_training_previous_trainer(sender, instance, **kwargs):
    if instance.pk:
        try:
            instance._prev_trainer_id = TrainingProgram.objects.values_list('lead_trainer_id', flat=True).get(pk=instance.pk)
        except TrainingProgram.DoesNotExist:
            instance._prev_trainer_id = None
    else:
        instance._prev_trainer_id = None


@receiver(post_save, sender=TrainingProgram)
def notify_trainer_program_assignment(sender, instance, created, **kwargs):
    try:
        if not instance.lead_trainer_id:
            return
        if created or getattr(instance, '_prev_trainer_id', None) != instance.lead_trainer_id:
            Notification.objects.create(
                recipient=instance.lead_trainer,
                title=f"Training Assigned: {instance.title}",
                message=f"You have been assigned as the trainer for {instance.code} - {instance.title}.",
                notification_type=Notification.NotificationType.TRAINING_ASSIGNMENT,
            )
    except Exception:
        pass


# ---------------------------------------------------------
# 3. Assessment Notifications
# ---------------------------------------------------------
@receiver(post_save, sender=Assessment)
def notify_new_assessment(sender, instance, created, **kwargs):
    try:
        if not created or not instance.is_active:
            return
        enr_qs = Enrollment.objects.none()
        if instance.course_id:
            enr_qs = Enrollment.objects.filter(course_id=instance.course_id)
        elif instance.training_program_id:
            enr_qs = Enrollment.objects.filter(training_program_id=instance.training_program_id)

        user_ids = list(
            enr_qs.exclude(status=Enrollment.Status.DROPPED)
            .values_list('employee__user_id', flat=True)
            .distinct()
        )
        if user_ids:
            Notification.objects.bulk_create([
                Notification(
                    recipient_id=uid,
                    title=f"New Assessment: {instance.title}",
                    message=f"Assessment {instance.code} is now available in My Assessments.",
                    notification_type=Notification.NotificationType.ASSESSMENT,
                )
                for uid in user_ids
            ])
    except Exception:
        pass


@receiver(pre_save, sender=AssessmentSubmission)
def track_submission_previous_status(sender, instance, **kwargs):
    if instance.pk:
        try:
            instance._prev_status = AssessmentSubmission.objects.values_list('status', flat=True).get(pk=instance.pk)
        except AssessmentSubmission.DoesNotExist:
            instance._prev_status = None
    else:
        instance._prev_status = None


@receiver(post_save, sender=AssessmentSubmission)
def notify_submission_evaluated(sender, instance, created, **kwargs):
    try:
        if instance.status == 'EVALUATED' and (created or getattr(instance, '_prev_status', None) != 'EVALUATED'):
            outcome = 'Passed' if instance.is_passed else 'Not Passed'
            pct = instance.percentage if instance.percentage is not None else 0
            Notification.objects.create(
                recipient=instance.employee.user,
                title=f"Assessment Evaluated: {instance.assessment.title}",
                message=f"Your submission scored {pct}% ({outcome}).",
                notification_type=Notification.NotificationType.ASSESSMENT,
            )
    except Exception:
        pass


# ---------------------------------------------------------
# 4. Certificate Notifications
# ---------------------------------------------------------
@receiver(post_save, sender=Certificate)
def notify_certificate_issued(sender, instance, created, **kwargs):
    try:
        if not created:
            return
        Notification.objects.create(
            recipient=instance.employee.user,
            title=f"Certificate Issued: {instance.certificate_number}",
            message=f"You have earned a verified certificate for {instance.title}.",
            notification_type=Notification.NotificationType.COMPLETION,
        )
    except Exception:
        pass


# ---------------------------------------------------------
# 5. Trainer Application Review Notifications
# ---------------------------------------------------------
@receiver(pre_save, sender=TrainerApplication)
def track_trainer_app_previous_status(sender, instance, **kwargs):
    if instance.pk:
        try:
            instance._prev_status = TrainerApplication.objects.values_list('status', flat=True).get(pk=instance.pk)
        except TrainerApplication.DoesNotExist:
            instance._prev_status = None
    else:
        instance._prev_status = None


@receiver(post_save, sender=TrainerApplication)
def notify_trainer_application_events(sender, instance, created, **kwargs):
    try:
        if created or (getattr(instance, '_prev_status', None) == TrainerApplication.Status.REJECTED and instance.status == TrainerApplication.Status.PENDING):
            admin_ids = list(User.objects.filter(role='ADMIN', is_active=True).values_list('id', flat=True))
            applicant = f"{instance.user.first_name} {instance.user.last_name}".strip() or instance.user.email
            if admin_ids:
                Notification.objects.bulk_create([
                    Notification(
                        recipient_id=aid,
                        title="Trainer Application Pending Review",
                        message=f"{applicant} ({instance.user.email}) submitted a trainer application.",
                        notification_type=Notification.NotificationType.TRAINING_ASSIGNMENT,
                    )
                    for aid in admin_ids
                ])
        elif getattr(instance, '_prev_status', None) != instance.status:
            if instance.status == TrainerApplication.Status.APPROVED:
                Notification.objects.create(
                    recipient=instance.user,
                    title="Trainer Application Approved",
                    message="Your trainer application has been approved. You now have full Trainer Dashboard access.",
                    notification_type=Notification.NotificationType.TRAINING_ASSIGNMENT,
                )
            elif instance.status == TrainerApplication.Status.REJECTED:
                Notification.objects.create(
                    recipient=instance.user,
                    title="Trainer Application Update",
                    message="Your trainer application was not approved. Please review the feedback on your status page.",
                    notification_type=Notification.NotificationType.TRAINING_ASSIGNMENT,
                )
    except Exception:
        pass
