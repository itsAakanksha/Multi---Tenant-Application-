import graphene
from apps.organizations.schema import OrganizationQuery, OrganizationMutation
from apps.projects.schema import ProjectQuery, ProjectMutation
from apps.tasks.schema import TaskQuery, TaskMutation
from apps.comments.schema import CommentQuery, CommentMutation


class Query(
    OrganizationQuery,
    ProjectQuery,
    TaskQuery,
    CommentQuery,
    graphene.ObjectType
):
    pass


class Mutation(
    OrganizationMutation,
    ProjectMutation,
    TaskMutation,
    CommentMutation,
    graphene.ObjectType
):
    pass


schema = graphene.Schema(query=Query, mutation=Mutation)