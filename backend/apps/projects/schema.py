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


class ProjectQuery(graphene.ObjectType):
    all_projects = graphene.List(ProjectType)
    projects_by_organization = graphene.List(ProjectType, org_slug=graphene.String(required=True))
    project_by_id = graphene.Field(ProjectType, id=graphene.String(required=True))

    def resolve_all_projects(self, info):
        return Project.objects.all()

    def resolve_projects_by_organization(self, info, org_slug):
        return Project.objects.filter(organization__slug=org_slug)

    def resolve_project_by_id(self, info, id):
        try:
            return Project.objects.get(id=id)
        except Project.DoesNotExist:
            return None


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