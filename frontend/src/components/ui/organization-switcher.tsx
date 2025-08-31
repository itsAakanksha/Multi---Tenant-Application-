import { Building, ArrowDown2 } from 'iconsax-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_ORGANIZATIONS } from '@/graphql/queries';
import type { GetOrganizationsResponse } from '@/types/graphql';

interface OrganizationSwitcherProps {
  currentOrg?: string;
  onOrgChange?: (orgSlug: string) => void;
}

export function OrganizationSwitcher({ currentOrg, onOrgChange }: OrganizationSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, loading } = useQuery<GetOrganizationsResponse>(GET_ORGANIZATIONS);

  const organizations = data?.allOrganizations || [];
  const current = organizations.find(org => org.slug === currentOrg);

  if (loading) {
    return (
      <div className="flex items-center space-x-2 px-3 py-2">
        <Building color="#6b7280" className="h-4 w-4" />
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between"
      >
        <div className="flex items-center space-x-2">
          <Building color="#6b7280" className="h-4 w-4" />
          <span className="truncate">
            {current ? current.name : "Select organization..."}
          </span>
        </div>
        <ArrowDown2 color="#6b7280" className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
      
      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-1 bg-white border rounded-md shadow-lg z-50">
          <div className="py-1">
            {organizations.map((org) => (
              <button
                key={org.id}
                onClick={() => {
                  onOrgChange?.(org.slug);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-left hover:bg-gray-100 ${
                  currentOrg === org.slug ? 'bg-blue-50 text-blue-600' : ''
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-medium">{org.name}</span>
                  <span className="text-xs text-muted-foreground">{org.slug}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
