"""
Organization context utilities for multi-tenancy
"""
from apps.organizations.models import Organization


class OrganizationContext:
    """
    Utility class to handle organization-based data isolation
    """
    
    @staticmethod
    def get_organization_by_slug(slug):
        """Get organization by slug"""
        try:
            return Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            return None
    
    @staticmethod
    def filter_projects_by_org(queryset, org_slug):
        """Filter projects by organization"""
        return queryset.filter(organization__slug=org_slug)
    
    @staticmethod
    def filter_tasks_by_org(queryset, org_slug):
        """Filter tasks by organization"""
        return queryset.filter(project__organization__slug=org_slug)
    
    @staticmethod
    def filter_comments_by_org(queryset, org_slug):
        """Filter comments by organization"""
        return queryset.filter(task__project__organization__slug=org_slug)
