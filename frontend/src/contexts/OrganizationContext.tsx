import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_ORGANIZATIONS } from '@/graphql/queries';
import type { Organization } from '@/types';
import type { GetOrganizationsResponse } from '@/types/graphql';

interface OrganizationContextType {
  currentOrg: Organization | null;
  allOrganizations: Organization[];
  switchOrganization: (orgSlug: string) => void;
  loading: boolean;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

interface OrganizationProviderProps {
  children: React.ReactNode;
  defaultOrgSlug?: string;
}

export function OrganizationProvider({ children, defaultOrgSlug = 'test-company' }: OrganizationProviderProps) {
  const [currentOrgSlug, setCurrentOrgSlug] = useState(defaultOrgSlug);
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);

  const { data, loading } = useQuery<GetOrganizationsResponse>(GET_ORGANIZATIONS);
  const allOrganizations = data?.allOrganizations || [];

  // Update current organization when data loads or slug changes
  useEffect(() => {
    if (allOrganizations.length > 0) {
      const org = allOrganizations.find(o => o.slug === currentOrgSlug);
      if (org) {
        setCurrentOrg(org);
      } else if (allOrganizations.length > 0) {
        // Fallback to first organization if slug not found
        setCurrentOrg(allOrganizations[0]);
        setCurrentOrgSlug(allOrganizations[0].slug);
      }
    }
  }, [allOrganizations, currentOrgSlug]);

  const switchOrganization = (orgSlug: string) => {
    const org = allOrganizations.find(o => o.slug === orgSlug);
    if (org) {
      setCurrentOrgSlug(orgSlug);
      setCurrentOrg(org);
      // Store in localStorage for persistence
      localStorage.setItem('currentOrgSlug', orgSlug);
    }
  };

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('currentOrgSlug');
    if (stored) {
      setCurrentOrgSlug(stored);
    }
  }, []);

  const value = {
    currentOrg,
    allOrganizations,
    switchOrganization,
    loading
  };

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
}

// Hook for getting current organization slug
export function useCurrentOrgSlug(): string | null {
  const { currentOrg } = useOrganization();
  return currentOrg?.slug || null;
}
