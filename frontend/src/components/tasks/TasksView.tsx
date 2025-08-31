import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Add, SearchNormal1, Filter, More, Calendar, Profile, Messages2, TickCircle, Clock, Warning2 } from 'iconsax-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Comments } from '@/components/comments/Comments';
import { GET_TASKS_BY_ORG, GET_PROJECTS_BY_ORG, CREATE_TASK, UPDATE_TASK_STATUS } from '@/graphql/queries';
import type { Task, Project } from '@/types';
import type { GetTasksByOrgResponse, GetProjectsByOrgResponse, CreateTaskResponse, UpdateTaskStatusResponse } from '@/types/graphql';

interface TasksViewProps {
  orgSlug: string;
}

export function TasksView({ orgSlug }: TasksViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTaskForComments, setSelectedTaskForComments] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState({
    projectId: '',
    title: '',
    description: '',
    assigneeEmail: '',
  });

  const { data: tasksData, loading: tasksLoading, refetch: refetchTasks } = useQuery<GetTasksByOrgResponse>(GET_TASKS_BY_ORG, {
    variables: { orgSlug },
    skip: !orgSlug,
  });

  const { data: projectsData } = useQuery<GetProjectsByOrgResponse>(GET_PROJECTS_BY_ORG, {
    variables: { orgSlug },
    skip: !orgSlug,
  });

  const [createTask, { loading: creating }] = useMutation<CreateTaskResponse>(CREATE_TASK, {
    onCompleted: () => {
      setIsCreateDialogOpen(false);
      setNewTask({ projectId: '', title: '', description: '', assigneeEmail: '' });
      refetchTasks();
    },
  });

  const [updateTaskStatus] = useMutation<UpdateTaskStatusResponse>(UPDATE_TASK_STATUS, {
    onCompleted: () => {
      refetchTasks();
    },
  });

  const tasks: Task[] = tasksData?.tasksByOrganization || [];
  const projects: Project[] = projectsData?.projectsByOrganization || [];

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.assigneeEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateTask = async () => {
    if (!newTask.title.trim() || !newTask.projectId) return;
    
    await createTask({
      variables: {
        projectId: newTask.projectId,
        title: newTask.title,
        description: newTask.description,
        assigneeEmail: newTask.assigneeEmail,
      },
    });
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    await updateTaskStatus({
      variables: {
        taskId,
        status: newStatus,
      },
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'done':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'todo':
        return <Warning2 color="#f59e0b" className="h-4 w-4" />;
      case 'in_progress':
        return <Clock color="#3b82f6" className="h-4 w-4" />;
      case 'done':
        return <TickCircle color="#16a34a" className="h-4 w-4" />;
      default:
        return <Warning2 color="#f59e0b" className="h-4 w-4" />;
    }
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project ? project.name : 'Unknown Project';
  };

  if (tasksLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="h-2 bg-gray-200 rounded w-full"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
          <p className="text-muted-foreground">
            Manage and track tasks across all projects
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Add color="#ffffff" className="h-4 w-4" />
              New Task
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="project">Project</Label>
                <Select value={newTask.projectId} onValueChange={(value) => setNewTask({ ...newTask, projectId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Task Title</Label>
                <Input
                  id="title"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Enter task title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Enter task description"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignee">Assignee Email</Label>
                <Input
                  id="assignee"
                  type="email"
                  value={newTask.assigneeEmail}
                  onChange={(e) => setNewTask({ ...newTask, assigneeEmail: e.target.value })}
                  placeholder="Enter assignee email"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateTask} 
                  disabled={creating || !newTask.title.trim() || !newTask.projectId}
                >
                  {creating ? 'Creating...' : 'Create Task'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <SearchNormal1 color="#9ca3af" className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" />
          <Input
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter color="#6b7280" className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="todo">To Do</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="done">Done</SelectItem>
          </SelectContent>
        </Select>
        <Badge variant="outline">
          {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {/* Tasks Grid */}
      {filteredTasks.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Add color="#9ca3af" className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No tasks found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by creating your first task.'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
                <Add color="#ffffff" className="h-4 w-4" />
                Create Task
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => (
            <Card key={task.id} className="p-6 hover:shadow-lg transition-all duration-200 cursor-pointer group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {task.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {getProjectName(task.id)} {/* Note: This might need project relationship */}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <More color="#6b7280" className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Edit Task</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSelectedTaskForComments(task)}>
                      View Comments
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleStatusChange(task.id, 'todo')}
                      disabled={task.status === 'todo'}
                    >
                      Mark as To Do
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleStatusChange(task.id, 'in_progress')}
                      disabled={task.status === 'in_progress'}
                    >
                      Mark as In Progress
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleStatusChange(task.id, 'done')}
                      disabled={task.status === 'done'}
                    >
                      Mark as Done
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {task.description || 'No description provided'}
                </p>

                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className={getStatusColor(task.status)}>
                    <span className="flex items-center gap-1">
                      {getStatusIcon(task.status)}
                      {task.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </Badge>
                  
                  <div className="flex items-center gap-2">
                    {task.commentCount > 0 ? (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 px-2 text-muted-foreground hover:text-foreground"
                        onClick={() => setSelectedTaskForComments(task)}
                      >
                        <Messages2 color="#6b7280" className="h-4 w-4 mr-1" />
                        {task.commentCount}
                      </Button>
                    ) : (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 px-2 text-muted-foreground hover:text-foreground"
                        onClick={() => setSelectedTaskForComments(task)}
                      >
                        <Messages2 color="#6b7280" className="h-4 w-4 mr-1" />
                        Add comment
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-xs text-muted-foreground">
                  {task.assigneeEmail && (
                    <div className="flex items-center gap-1">
                      <Profile color="#6b7280" className="h-3 w-3" />
                      {task.assigneeEmail}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <Calendar color="#6b7280" className="h-3 w-3" />
                    Created {new Date(task.createdAt).toLocaleDateString()}
                  </div>
                  
                  {task.dueDate && (
                    <div className="flex items-center gap-1 text-orange-600">
                      <Clock color="#f59e0b" className="h-3 w-3" />
                      Due {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Comments Dialog */}
      <Dialog open={!!selectedTaskForComments} onOpenChange={(open) => !open && setSelectedTaskForComments(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Task Comments</DialogTitle>
          </DialogHeader>
          {selectedTaskForComments && (
            <Comments 
              taskId={selectedTaskForComments.id} 
              taskTitle={selectedTaskForComments.title}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
