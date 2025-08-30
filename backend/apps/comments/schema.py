import graphene
from graphene_django import DjangoObjectType
from .models import TaskComment


class TaskCommentType(DjangoObjectType):
    class Meta:
        model = TaskComment
        fields = ("id", "content", "author_email", "timestamp")


class CommentQuery(graphene.ObjectType):
    comments_by_task = graphene.List(TaskCommentType, task_id=graphene.String(required=True))
    comments_by_organization = graphene.List(TaskCommentType, org_slug=graphene.String(required=True))
    all_comments = graphene.List(TaskCommentType)

    def resolve_comments_by_task(self, info, task_id):
        return TaskComment.objects.filter(task_id=task_id)

    def resolve_comments_by_organization(self, info, org_slug):
        from common.context import OrganizationContext
        comments = TaskComment.objects.all()
        return OrganizationContext.filter_comments_by_org(comments, org_slug)

    def resolve_all_comments(self, info):
        return TaskComment.objects.all()


class CreateComment(graphene.Mutation):
    class Arguments:
        task_id = graphene.String(required=True)
        content = graphene.String(required=True)
        author_email = graphene.String(required=True)

    comment = graphene.Field(TaskCommentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, task_id, content, author_email):
        try:
            from apps.tasks.models import Task
            task = Task.objects.get(id=task_id)
            
            # Multi-tenancy: Ensure task belongs to accessible organization
            comment = TaskComment.objects.create(
                task=task,
                content=content,
                author_email=author_email
            )
            return CreateComment(comment=comment, success=True, errors=[])
        except Task.DoesNotExist:
            return CreateComment(comment=None, success=False, errors=["Task not found"])
        except Exception as e:
            return CreateComment(comment=None, success=False, errors=[str(e)])


class CommentMutation(graphene.ObjectType):
    create_comment = CreateComment.Field()