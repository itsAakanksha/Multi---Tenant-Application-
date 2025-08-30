import graphene
from graphene_django import DjangoObjectType
from .models import Organization


class OrganizationType(DjangoObjectType):
    class Meta:
        model = Organization
        fields = ("id", "name", "slug", "contact_email", "created_at")


class OrganizationQuery(graphene.ObjectType):
    all_organizations = graphene.List(OrganizationType)
    organization_by_slug = graphene.Field(OrganizationType, slug=graphene.String(required=True))

    def resolve_all_organizations(self, info):
        return Organization.objects.all()

    def resolve_organization_by_slug(self, info, slug):
        try:
            return Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            return None


class CreateOrganization(graphene.Mutation):
    class Arguments:
        name = graphene.String(required=True)
        contact_email = graphene.String(required=True)

    organization = graphene.Field(OrganizationType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, name, contact_email):
        try:
            organization = Organization.objects.create(
                name=name,
                contact_email=contact_email
            )
            return CreateOrganization(organization=organization, success=True, errors=[])
        except Exception as e:
            return CreateOrganization(organization=None, success=False, errors=[str(e)])


class OrganizationMutation(graphene.ObjectType):
    create_organization = CreateOrganization.Field()