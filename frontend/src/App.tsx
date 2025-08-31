import { useState } from 'react';
import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from './lib/apollo';
import { OrganizationProvider } from './components/providers/OrganizationProvider';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { ProjectsView } from './components/projects/ProjectsView';
import { TasksView } from './components/tasks/TasksView';
import { OrganizationsView } from './components/organizations/OrganizationsView';
import { TaskCommentsView } from './components/comments/Comments';

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [currentOrg, setCurrentOrg] = useState('test-company'); // Allow organization switching

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard orgSlug={currentOrg} />;
      case 'projects':
        return <ProjectsView orgSlug={currentOrg} />;
      case 'tasks':
        return <TasksView orgSlug={currentOrg} />;
      case 'organizations':
        return <OrganizationsView />;
      // case 'comments':
      //   return <TaskCommentsView orgSlug={currentOrg} />;
      default:
        return <Dashboard orgSlug={currentOrg} />;
    }
  };

  return (
    <ApolloProvider client={apolloClient}>
      <OrganizationProvider requiredOrgSlug={currentOrg}>
        <div className="flex h-screen bg-gray-50">
          <Sidebar 
            activeView={activeView} 
            onViewChange={setActiveView}
            currentOrg={currentOrg}
            onOrgChange={setCurrentOrg}
          />
          <main className="flex-1 overflow-y-auto">
            {renderContent()}
          </main>
        </div>
      </OrganizationProvider>
    </ApolloProvider>
  );
}

export default App;
