import { useQuery } from '@apollo/client/react';
import { TrendUp, People, Clock, TickCircle, Warning2, Activity } from 'iconsax-react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { GET_PROJECT_STATS, GET_PROJECTS_BY_ORG } from '@/graphql/queries';
import type { ProjectStats, Project } from '@/types';
import type { GetProjectStatsResponse, GetProjectsByOrgResponse } from '@/types/graphql';

interface DashboardProps {
  orgSlug: string;
}

export function Dashboard({ orgSlug }: DashboardProps) {
  const { data: statsData, loading: statsLoading } = useQuery<GetProjectStatsResponse>(GET_PROJECT_STATS, {
    variables: { orgSlug },
    skip: !orgSlug,
  });

  const { data: projectsData, loading: projectsLoading } = useQuery<GetProjectsByOrgResponse>(GET_PROJECTS_BY_ORG, {
    variables: { orgSlug },
    skip: !orgSlug,
  });

  const stats: ProjectStats = statsData?.projectStatistics || {
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    completionRate: 0,
  };

  const projects: Project[] = projectsData?.projectsByOrganization || [];

  const statCards = [
    {
      title: 'Total Projects',
      value: stats.totalProjects,
      icon: Activity,
      color: '#2563eb',
      bgColor: 'bg-blue-50',
      change: '+12%',
    },
    {
      title: 'Active Projects',
      value: stats.activeProjects,
      icon: Clock,
      color: '#ea580c',
      bgColor: 'bg-orange-50',
      change: '+8%',
    },
    {
      title: 'Completed Projects',
      value: stats.completedProjects,
      icon: TickCircle,
      color: '#16a34a',
      bgColor: 'bg-green-50',
      change: '+23%',
    },
    {
      title: 'Total Tasks',
      value: stats.totalTasks,
      icon: People,
      color: '#9333ea',
      bgColor: 'bg-purple-50',
      change: '+15%',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'on_hold':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (statsLoading || projectsLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your projects.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <TrendUp color="#16a34a" className="h-3 w-3" />
            {stats.completionRate.toFixed(1)}% completion rate
          </Badge>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-green-600 font-medium mt-1">
                    {stat.change} from last month
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon color={stat.color} className="h-6 w-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overall Progress */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Overall Progress</h3>
            <Badge variant="secondary">
              {stats.completedTasks}/{stats.totalTasks} tasks
            </Badge>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Project Completion</span>
                <span className="font-medium">{stats.completionRate.toFixed(1)}%</span>
              </div>
              <Progress value={stats.completionRate} className="h-2" />
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{stats.completedTasks}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.totalTasks - stats.completedTasks}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">{stats.activeProjects}</p>
                <p className="text-xs text-muted-foreground">Active Projects</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Projects</h3>
          <div className="space-y-4">
            {projects.slice(0, 5).map((project) => (
              <div key={project.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{project.name}</p>
                  <p className="text-sm text-muted-foreground truncate">
                    {project.description || 'No description'}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      {project.taskCount} tasks
                    </span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">
                      {project.completedTasks} completed
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className={getStatusColor(project.status)}>
                    {project.status.replace('_', ' ')}
                  </Badge>
                  {project.taskCount > 0 && (
                    <div className="w-8 text-xs text-right">
                      {Math.round((project.completedTasks / project.taskCount) * 100)}%
                    </div>
                  )}
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Warning2 color="#f59e0b" className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No projects found</p>
                <p className="text-sm">Create your first project to get started</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
