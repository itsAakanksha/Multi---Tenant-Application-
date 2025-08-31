import { useState } from 'react';
import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from './lib/apollo';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { ProjectsView } from './components/projects/ProjectsView';

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [currentOrg] = useState('test-company'); // In a real app, this would come from auth/context

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard orgSlug={currentOrg} />;
      case 'projects':
        return <ProjectsView orgSlug={currentOrg} />;
      case 'tasks':
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
            <p className="text-muted-foreground">Task management view coming soon...</p>
          </div>
        );
      case 'organizations':
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900">Organizations</h1>
            <p className="text-muted-foreground">Organization management view coming soon...</p>
          </div>
        );
      default:
        return <Dashboard orgSlug={currentOrg} />;
    }
  };

  return (
    <ApolloProvider client={apolloClient}>
      <div className="flex h-screen bg-gray-50">
        <Sidebar 
          activeView={activeView} 
          onViewChange={setActiveView}
          currentOrg={currentOrg}
        />
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </ApolloProvider>
  );
}

export default App;
