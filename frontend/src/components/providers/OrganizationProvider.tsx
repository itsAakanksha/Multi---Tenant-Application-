import { useEffect, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { GET_ORGANIZATIONS, CREATE_ORGANIZATION } from '@/graphql/queries';
import type { GetOrganizationsResponse, CreateOrganizationResponse } from '@/types/graphql';
import { Refresh } from 'iconsax-react';

interface OrganizationProviderProps {
  children: React.ReactNode;
  requiredOrgSlug: string;
}

export function OrganizationProvider({ children, requiredOrgSlug }: OrganizationProviderProps) {
  const [isReady, setIsReady] = useState(false);
  
  const { data, loading } = useQuery<GetOrganizationsResponse>(GET_ORGANIZATIONS);
  const [createOrganization] = useMutation<CreateOrganizationResponse>(CREATE_ORGANIZATION);

  useEffect(() => {
    const checkAndCreateOrg = async () => {
      if (loading) return;

      const organizations = data?.allOrganizations || [];
      const orgExists = organizations.some((org: any) => org.slug === requiredOrgSlug);

      if (!orgExists) {
        // Create the test organization
        try {
          await createOrganization({
            variables: {
              name: 'Test Company',
              contactEmail: 'admin@testcompany.com',
            },
          });
          console.log('Created test organization');
        } catch (error) {
          console.error('Error creating organization:', error);
        }
      }

      setIsReady(true);
    };

    checkAndCreateOrg();
  }, [data, loading, requiredOrgSlug, createOrganization]);

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Refresh color="#6b7280" className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Setting up workspace...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
