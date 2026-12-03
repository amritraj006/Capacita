from django.contrib.auth import get_user_model
from rest_framework.permissions import BasePermission


def is_trainer_approved(user):
    """Return True if user is an active Admin or an active, approved Trainer."""
    if not user or not user.is_authenticated:
        return False
    if user.role == 'ADMIN':
        return True
    if user.role != 'TRAINER' or not user.is_active:
        return False
    if hasattr(user, 'trainer_application'):
        return user.trainer_application.status == 'APPROVED'
    return True


def is_last_active_admin(user):
    """Return True if user is the sole remaining active Administrator."""
    if not user or user.role != 'ADMIN' or not user.is_active:
        return False
    User = get_user_model()
    return not User.objects.filter(role='ADMIN', is_active=True).exclude(pk=user.pk).exists()


class IsAdmin(BasePermission):
    """Allows access only to administrator users."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'ADMIN')


class IsTrainer(BasePermission):
    """Allows access to administrators and approved trainers only."""

    def has_permission(self, request, view):
        return is_trainer_approved(request.user)


class IsEmployee(BasePermission):
    """Allows access to any authenticated user (Employee, Trainer, or Admin)."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)
