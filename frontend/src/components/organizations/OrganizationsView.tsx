import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Add, SearchNormal1, Building, Sms, Calendar, More, People, Folder } from 'iconsax-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { GET_ORGANIZATIONS, CREATE_ORGANIZATION, GET_PROJECTS_BY_ORG } from '@/graphql/queries';
import type { Organization } from '@/types';
import type { GetOrganizationsResponse, CreateOrganizationResponse, GetProjectsByOrgResponse } from '@/types/graphql';

export function OrganizationsView() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newOrg, setNewOrg] = useState({
    name: '',
    contactEmail: '',
  });

  const { data, loading, refetch } = useQuery<GetOrganizationsResponse>(GET_ORGANIZATIONS);
  const [createOrganization, { loading: creating }] = useMutation<CreateOrganizationResponse>(CREATE_ORGANIZATION, {
    onCompleted: () => {
      setIsCreateDialogOpen(false);
      setNewOrg({ name: '', contactEmail: '' });
      refetch();
    },
  });

  const organizations: Organization[] = data?.allOrganizations || [];
  
  // Create a separate component for organization stats to avoid hook violations
  const OrganizationCard = ({ org }: { org: Organization }) => {
    const { data: projectsData } = useQuery<GetProjectsByOrgResponse>(GET_PROJECTS_BY_ORG, {
      variables: { orgSlug: org.slug },
      skip: !org.slug,
    });
    
    const projects = projectsData?.projectsByOrganization || [];
    const activeProjects = projects.filter((p: any) => p.status === 'active').length;
    
    return (
      <Card key={org.id} className="p-6 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Building color="#2563eb" className="h-5 w-5" />
              <h3 className="text-lg font-semibold text-gray-900">{org.name}</h3>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Sms color="#4b5563" className="h-4 w-4" />
              <span>{org.contactEmail}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Calendar color="#6b7280" className="h-4 w-4" />
              <span>Created {new Date(org.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-4 mt-3">
              <div className="flex items-center space-x-1">
                <Folder color="#16a34a" className="h-4 w-4" />
                <span className="text-sm font-medium text-gray-700">{projects.length} Projects</span>
              </div>
              <div className="flex items-center space-x-1">
                <People color="#2563eb" className="h-4 w-4" />
                <span className="text-sm font-medium text-gray-700">{activeProjects} Active</span>
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <More color="#6b7280" className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>View Details</DropdownMenuItem>
              <DropdownMenuItem>Edit Organization</DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Badge variant="outline" className="text-xs">
            {org.slug}
          </Badge>
        </div>
      </Card>
    );
  };

  const filteredOrganizations = organizations.filter((org) =>
    org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    org.contactEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateOrganization = async () => {
    if (!newOrg.name.trim() || !newOrg.contactEmail.trim()) return;
    
    await createOrganization({
      variables: {
        name: newOrg.name,
        contactEmail: newOrg.contactEmail,
      },
    });
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="h-8 bg-gray-200 rounded w-full"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Organizations</h1>
          <p className="text-muted-foreground">
            Manage your organizations and view their project statistics
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 ">
              <Add color="#ffffff" className="h-4 w-4 " />
              New Organization
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Organization</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="orgName">Organization Name</Label>
                <Input
                  id="orgName"
                  value={newOrg.name}
                  onChange={(e) => setNewOrg({ ...newOrg, name: e.target.value })}
                  placeholder="Enter organization name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={newOrg.contactEmail}
                  onChange={(e) => setNewOrg({ ...newOrg, contactEmail: e.target.value })}
                  placeholder="Enter contact email"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateOrganization} 
                  disabled={creating || !newOrg.name.trim() || !newOrg.contactEmail.trim()}
                >
                  {creating ? 'Creating...' : 'Create Organization'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <SearchNormal1 color="#9ca3af" className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" />
          <Input
            placeholder="Search organizations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Badge variant="outline">
          {filteredOrganizations.length} organization{filteredOrganizations.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {/* Organizations Grid */}
      {filteredOrganizations.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building color="#9ca3af" className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No organizations found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm 
                ? 'Try adjusting your search criteria.'
                : 'Get started by creating your first organization.'}
            </p>
            {!searchTerm && (
              <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
                <Add color="#ffffff" className="h-4 w-4" />
                Create Organization
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrganizations.map((org) => (
            <OrganizationCard key={org.id} org={org} />
          ))}
        </div>
      )}
    </div>
  );
}
