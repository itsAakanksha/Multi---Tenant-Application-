import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Refresh, Building, TickCircle } from 'iconsax-react';
import { CREATE_ORGANIZATION, GET_ORGANIZATIONS } from '@/graphql/queries';

interface InitializationWrapperProps {
  children: React.ReactNode;
  requiredOrgSlug: string;
}

export function InitializationWrapper({ children, requiredOrgSlug }: InitializationWrapperProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [initializationStep, setInitializationStep] = useState('checking');

  const { data: orgsData, loading: orgsLoading, refetch } = useQuery(GET_ORGANIZATIONS, {
    errorPolicy: 'all',
  });

  const [createOrganization, { loading: creating }] = useMutation(CREATE_ORGANIZATION, {
    onCompleted: () => {
      setInitializationStep('success');
      setIsInitialized(true);
      refetch();
    },
    onError: (error) => {
      console.log('Organization creation error (might already exist):', error);
      setIsInitialized(true); // Continue anyway
    }
  });

  useEffect(() => {
    if (!orgsLoading && orgsData) {
      const organizations = (orgsData as any).allOrganizations || [];
      const hasRequiredOrg = organizations.some((org: any) => org.slug === requiredOrgSlug);
      
      if (hasRequiredOrg) {
        setIsInitialized(true);
        setInitializationStep('success');
      } else if (initializationStep === 'checking') {
        setInitializationStep('creating');
        // Create the test organization
        createOrganization({
          variables: {
            name: 'Test Company',
            contactEmail: 'admin@testcompany.com'
          }
        });
      }
    }
  }, [orgsData, orgsLoading, requiredOrgSlug, createOrganization, initializationStep]);

  if (orgsLoading || !isInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 max-w-md mx-auto text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              {initializationStep === 'success' ? (
                <TickCircle color="#16a34a" className="h-8 w-8" />
              ) : (
                <Building color="#2563eb" className="h-8 w-8" />
              )}
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {initializationStep === 'checking' && 'Checking Organization...'}
              {initializationStep === 'creating' && 'Setting up Organization...'}
              {initializationStep === 'success' && 'Ready to go!'}
            </h2>
            <p className="text-muted-foreground">
              {initializationStep === 'checking' && 'Verifying your organization setup'}
              {initializationStep === 'creating' && 'Creating test organization for demo'}
              {initializationStep === 'success' && 'Organization setup complete'}
            </p>
          </div>
          
          {(creating || orgsLoading) && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Refresh color="#6b7280" className="h-4 w-4 animate-spin" />
              <span>Please wait...</span>
            </div>
          )}

          {initializationStep === 'success' && (
            <Button onClick={() => setIsInitialized(true)} className="mt-4">
              Continue to Dashboard
            </Button>
          )}
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
