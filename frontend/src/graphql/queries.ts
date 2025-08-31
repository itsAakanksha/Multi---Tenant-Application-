import { gql } from '@apollo/client';

// Organization Queries
export const GET_ORGANIZATIONS = gql`
  query GetOrganizations {
    allOrganizations {
      id
      name
      slug
      contactEmail
      createdAt
    }
  }
`;

export const GET_ORGANIZATION_BY_SLUG = gql`
  query GetOrganizationBySlug($slug: String!) {
    organizationBySlug(slug: $slug) {
      id
      name
      slug
      contactEmail
      createdAt
    }
  }
`;

// Project Queries
export const GET_PROJECTS_BY_ORG = gql`
  query GetProjectsByOrg($orgSlug: String!) {
    projectsByOrganization(orgSlug: $orgSlug) {
      id
      name
      description
      status
      dueDate
      createdAt
      taskCount
      completedTasks
    }
  }
`;

export const GET_PROJECT_STATS = gql`
  query GetProjectStats($orgSlug: String!) {
    projectStatistics(orgSlug: $orgSlug) {
      totalProjects
      activeProjects
      completedProjects
      totalTasks
      completedTasks
      completionRate
    }
  }
`;

// Task Queries
export const GET_TASKS_BY_ORG = gql`
  query GetTasksByOrg($orgSlug: String!) {
    tasksByOrganization(orgSlug: $orgSlug) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      commentCount
    }
  }
`;

export const GET_TASKS_BY_PROJECT = gql`
  query GetTasksByProject($projectId: String!) {
    tasksByProject(projectId: $projectId) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      commentCount
    }
  }
`;

// Comment Queries
export const GET_COMMENTS_BY_TASK = gql`
  query GetCommentsByTask($taskId: String!) {
    commentsByTask(taskId: $taskId) {
      id
      content
      authorEmail
      timestamp
    }
  }
`;

// Mutations
export const CREATE_ORGANIZATION = gql`
  mutation CreateOrganization($name: String!, $contactEmail: String!) {
    createOrganization(name: $name, contactEmail: $contactEmail) {
      organization {
        id
        name
        slug
        contactEmail
      }
      success
      errors
    }
  }
`;

export const CREATE_PROJECT = gql`
  mutation CreateProject($orgSlug: String!, $name: String!, $description: String, $status: String) {
    createProject(orgSlug: $orgSlug, name: $name, description: $description, status: $status) {
      project {
        id
        name
        description
        status
        taskCount
        completedTasks
      }
      success
      errors
    }
  }
`;

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($projectId: String!, $name: String, $description: String, $status: String, $dueDate: String) {
    updateProject(projectId: $projectId, name: $name, description: $description, status: $status, dueDate: $dueDate) {
      project {
        id
        name
        description
        status
        dueDate
      }
      success
      errors
    }
  }
`;

export const CREATE_TASK = gql`
  mutation CreateTask($projectId: String!, $title: String!, $description: String, $assigneeEmail: String) {
    createTask(projectId: $projectId, title: $title, description: $description, assigneeEmail: $assigneeEmail) {
      task {
        id
        title
        description
        status
        assigneeEmail
        commentCount
      }
      success
      errors
    }
  }
`;

export const UPDATE_TASK = gql`
  mutation UpdateTask($taskId: String!, $title: String, $description: String, $status: String, $assigneeEmail: String, $dueDate: String) {
    updateTask(taskId: $taskId, title: $title, description: $description, status: $status, assigneeEmail: $assigneeEmail, dueDate: $dueDate) {
      task {
        id
        title
        description
        status
        assigneeEmail
        dueDate
      }
      success
      errors
    }
  }
`;

export const UPDATE_TASK_STATUS = gql`
  mutation UpdateTaskStatus($taskId: String!, $status: String!) {
    updateTaskStatus(taskId: $taskId, status: $status) {
      task {
        id
        title
        status
      }
      success
    }
  }
`;

export const CREATE_COMMENT = gql`
  mutation CreateComment($taskId: String!, $content: String!, $authorEmail: String!) {
    createComment(taskId: $taskId, content: $content, authorEmail: $authorEmail) {
      comment {
        id
        content
        authorEmail
        timestamp
      }
      success
      errors
    }
  }
`;
