from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase
from employees.models import Employee
from courses.models import Course
from .models import Assessment, Question

User = get_user_model()


class AssessmentSubmitTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='emp@capacita.test',
            password='Password123!',
            first_name='Test',
            last_name='Employee',
            role='EMPLOYEE',
        )
        self.employee = Employee.objects.create(
            user=self.user,
            employee_id='EMP-TEST-001',
        )
        self.course = Course.objects.create(
            code='CS-101',
            title='Security Basics',
            is_active=True,
        )
        self.assessment = Assessment.objects.create(
            code='ASM-101',
            title='Security Quiz',
            course=self.course,
            passing_percentage=50,
            max_attempts=3,
            is_active=True,
        )
        self.question = Question.objects.create(
            assessment=self.assessment,
            prompt='Is MFA recommended?',
            question_type=Question.QuestionType.TRUE_FALSE,
            options=[{'id': 'True', 'text': 'True'}, {'id': 'False', 'text': 'False'}],
            correct_answer='True',
            points=10,
            order=1,
        )

    def test_employee_can_submit_active_assessment(self):
        self.client.force_authenticate(user=self.user)
        url = f'/api/assessments/evaluations/{self.assessment.id}/submit/'
        response = self.client.post(
            url,
            {'answers': {str(self.question.id): 'True'}},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data['is_passed'])
        self.assertEqual(float(response.data['percentage']), 100.0)

    def test_employee_cannot_submit_inactive_assessment(self):
        self.assessment.is_active = False
        self.assessment.save()
        self.client.force_authenticate(user=self.user)
        url = f'/api/assessments/evaluations/{self.assessment.id}/submit/'
        response = self.client.post(
            url,
            {'answers': {str(self.question.id): 'True'}},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_employee_cannot_modify_assessment(self):
        self.client.force_authenticate(user=self.user)
        url = f'/api/assessments/evaluations/{self.assessment.id}/'
        response = self.client.patch(url, {'title': 'Hacked'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
