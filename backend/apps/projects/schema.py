import graphene
from graphene_django import DjangoObjectType
from .models import Project


class ProjectType(DjangoObjectType):
    task_count = graphene.Int()
    completed_tasks = graphene.Int()
    
    class Meta:
        model = Project
        fields = ("id", "name", "description", "status", "due_date", "created_at")

    def resolve_task_count(self, info):
        return self.task_set.count()

    def resolve_completed_tasks(self, info):
        return self.task_set.filter(status='done').count()


class ProjectStatsType(graphene.ObjectType):
    total_projects = graphene.Int()
    active_projects = graphene.Int()
    completed_projects = graphene.Int()
    total_tasks = graphene.Int()
    completed_tasks = graphene.Int()
    completion_rate = graphene.Float()


class ProjectQuery(graphene.ObjectType):
    all_projects = graphene.List(ProjectType)
    projects_by_organization = graphene.List(ProjectType, org_slug=graphene.String(required=True))
    project_by_id = graphene.Field(ProjectType, id=graphene.String(required=True))
    project_statistics = graphene.Field(ProjectStatsType, org_slug=graphene.String(required=True))

    def resolve_all_projects(self, info):
        return Project.objects.all()

    def resolve_projects_by_organization(self, info, org_slug):
        return Project.objects.filter(organization__slug=org_slug)

    def resolve_project_by_id(self, info, id):
        try:
            return Project.objects.get(id=id)
        except Project.DoesNotExist:
            return None

    def resolve_project_statistics(self, info, org_slug):
        projects = Project.objects.filter(organization__slug=org_slug)
        total_projects = projects.count()
        active_projects = projects.filter(status='active').count()
        completed_projects = projects.filter(status='completed').count()
        
        from apps.tasks.models import Task
        total_tasks = Task.objects.filter(project__organization__slug=org_slug).count()
        completed_tasks = Task.objects.filter(project__organization__slug=org_slug, status='done').count()
        
        completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
        
        return {
            'total_projects': total_projects,
            'active_projects': active_projects,
            'completed_projects': completed_projects,
            'total_tasks': total_tasks,
            'completed_tasks': completed_tasks,
            'completion_rate': completion_rate
        }


class CreateProject(graphene.Mutation):
    class Arguments:
        org_slug = graphene.String(required=True)
        name = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()

    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, org_slug, name, description="", status="active"):
        try:
            from apps.organizations.models import Organization
            organization = Organization.objects.get(slug=org_slug)
            
            project = Project.objects.create(
                organization=organization,
                name=name,
                description=description,
                status=status
            )
            return CreateProject(project=project, success=True, errors=[])
        except Organization.DoesNotExist:
            return CreateProject(project=None, success=False, errors=["Organization not found"])
        except Exception as e:
            return CreateProject(project=None, success=False, errors=[str(e)])


class ProjectMutation(graphene.ObjectType):
    create_project = CreateProject.Field()


class UpdateProject(graphene.Mutation):
    class Arguments:
        project_id = graphene.String(required=True)
        name = graphene.String()
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.String()

    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, project_id, name=None, description=None, status=None, due_date=None):
        try:
            project = Project.objects.get(id=project_id)
            
            if name is not None:
                project.name = name
            if description is not None:
                project.description = description
            if status is not None:
                project.status = status
            if due_date is not None:
                from datetime import datetime
                project.due_date = datetime.strptime(due_date, '%Y-%m-%d').date() if due_date else None
                
            project.save()
            return UpdateProject(project=project, success=True, errors=[])
        except Project.DoesNotExist:
            return UpdateProject(project=None, success=False, errors=["Project not found"])
        except Exception as e:
            return UpdateProject(project=None, success=False, errors=[str(e)])


class ProjectMutation(graphene.ObjectType):
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()