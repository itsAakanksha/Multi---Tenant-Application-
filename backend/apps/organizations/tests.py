from django.test import TestCase

from django.test import TestCase
from apps.organizations.models import Organization
from apps.projects.models import Project
from apps.tasks.models import Task
from apps.comments.models import TaskComment


class MultiTenancyTestCase(TestCase):
    def setUp(self):
        # Create test organizations
        self.org1 = Organization.objects.create(
            name="Test Org 1",
            slug="test-org-1",
            contact_email="org1@test.com"
        )
        self.org2 = Organization.objects.create(
            name="Test Org 2", 
            slug="test-org-2",
            contact_email="org2@test.com"
        )
        
        # Create test projects
        self.project1 = Project.objects.create(
            organization=self.org1,
            name="Project 1",
            description="Test project 1"
        )
        self.project2 = Project.objects.create(
            organization=self.org2,
            name="Project 2", 
            description="Test project 2"
        )

    def test_organization_isolation(self):
        """Test that organizations can only see their own projects"""
        # Projects should be filtered by organization
        org1_projects = Project.objects.filter(organization__slug="test-org-1")
        org2_projects = Project.objects.filter(organization__slug="test-org-2")
        
        self.assertEqual(org1_projects.count(), 1)
        self.assertEqual(org2_projects.count(), 1)
        self.assertNotEqual(org1_projects.first().id, org2_projects.first().id)

    def test_task_organization_isolation(self):
        """Test that tasks are properly isolated by organization"""
        # Create tasks
        task1 = Task.objects.create(
            project=self.project1,
            title="Task 1",
            description="Test task 1"
        )
        task2 = Task.objects.create(
            project=self.project2,
            title="Task 2",
            description="Test task 2"
        )
        
        # Filter tasks by organization
        org1_tasks = Task.objects.filter(project__organization__slug="test-org-1")
        org2_tasks = Task.objects.filter(project__organization__slug="test-org-2")
        
        self.assertEqual(org1_tasks.count(), 1)
        self.assertEqual(org2_tasks.count(), 1)
        self.assertEqual(org1_tasks.first().id, task1.id)
        self.assertEqual(org2_tasks.first().id, task2.id)
