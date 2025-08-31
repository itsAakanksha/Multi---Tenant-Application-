import type { Task, Project, Organization, TaskComment, ProjectStats } from './index';

// Query response types
export interface GetTasksByOrgResponse {
  tasksByOrganization: Task[];
}

export interface GetProjectsByOrgResponse {
  projectsByOrganization: Project[];
}

export interface GetOrganizationsResponse {
  allOrganizations: Organization[];
}

export interface GetOrganizationBySlugResponse {
  organizationBySlug: Organization;
}

export interface GetProjectStatsResponse {
  projectStatistics: ProjectStats;
}

export interface GetCommentsByTaskResponse {
  commentsByTask: TaskComment[];
}

export interface GetTasksByProjectResponse {
  tasksByProject: Task[];
}

// Mutation response types
export interface CreateOrganizationResponse {
  createOrganization: {
    organization: Organization;
    success: boolean;
    errors: string[];
  };
}

export interface CreateProjectResponse {
  createProject: {
    project: Project;
    success: boolean;
    errors: string[];
  };
}

export interface UpdateProjectResponse {
  updateProject: {
    project: Project;
    success: boolean;
    errors: string[];
  };
}

export interface CreateTaskResponse {
  createTask: {
    task: Task;
    success: boolean;
    errors: string[];
  };
}

export interface UpdateTaskResponse {
  updateTask: {
    task: Task;
    success: boolean;
    errors: string[];
  };
}

export interface UpdateTaskStatusResponse {
  updateTaskStatus: {
    task: Pick<Task, 'id' | 'title' | 'status'>;
    success: boolean;
  };
}

export interface CreateCommentResponse {
  createComment: {
    comment: TaskComment;
    success: boolean;
    errors: string[];
  };
}
