import graphene
from graphene_django import DjangoObjectType
from .models import Task


class TaskType(DjangoObjectType):
    comment_count = graphene.Int()
    
    class Meta:
        model = Task
        fields = ("id", "title", "description", "status", "assignee_email", "due_date", "created_at")

    def resolve_comment_count(self, info):
        return self.comments.count()


class TaskQuery(graphene.ObjectType):
    all_tasks = graphene.List(TaskType)
    tasks_by_project = graphene.List(TaskType, project_id=graphene.String(required=True))
    tasks_by_assignee = graphene.List(TaskType, assignee_email=graphene.String(required=True))

    def resolve_all_tasks(self, info):
        return Task.objects.all()

    def resolve_tasks_by_project(self, info, project_id):
        return Task.objects.filter(project_id=project_id)

    def resolve_tasks_by_assignee(self, info, assignee_email):
        return Task.objects.filter(assignee_email=assignee_email)


class CreateTask(graphene.Mutation):
    class Arguments:
        project_id = graphene.String(required=True)
        title = graphene.String(required=True)
        description = graphene.String()
        assignee_email = graphene.String()

    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, project_id, title, description="", assignee_email=""):
        try:
            from apps.projects.models import Project
            project = Project.objects.get(id=project_id)
            
            task = Task.objects.create(
                project=project,
                title=title,
                description=description,
                assignee_email=assignee_email
            )
            return CreateTask(task=task, success=True, errors=[])
        except Project.DoesNotExist:
            return CreateTask(task=None, success=False, errors=["Project not found"])
        except Exception as e:
            return CreateTask(task=None, success=False, errors=[str(e)])


class UpdateTaskStatus(graphene.Mutation):
    class Arguments:
        task_id = graphene.String(required=True)
        status = graphene.String(required=True)

    task = graphene.Field(TaskType)
    success = graphene.Boolean()

    def mutate(self, info, task_id, status):
        try:
            task = Task.objects.get(id=task_id)
            task.status = status
            task.save()
            return UpdateTaskStatus(task=task, success=True)
        except Task.DoesNotExist:
            return UpdateTaskStatus(task=None, success=False)


class TaskMutation(graphene.ObjectType):
    create_task = CreateTask.Field()
    update_task_status = UpdateTaskStatus.Field()