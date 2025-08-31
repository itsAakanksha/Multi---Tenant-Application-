# API Documentation

## GraphQL Endpoint
```
http://localhost:8000/graphql/
```


---

##  Organizations

### Get All Organizations
```graphql
query {
  allOrganizations {
    id
    name
    slug
    contactEmail
    createdAt
    updatedAt
  }
}
```

### Create Organization
```graphql
mutation {
  createOrganization(
    name: "Tech Company"
    contactEmail: "contact@techcompany.com"
  ) {
    organization {
      id
      name
      slug
      contactEmail
    }
  }
}
```

---

##  Projects

### Get Projects by Organization
```graphql
query {
  projectsByOrganization(orgSlug: "tech-company") {
    id
    name
    description
    status
    taskCount
    completedTasks
    createdAt
    updatedAt
  }
}
```

### Create Project
```graphql
mutation {
  createProject(
    name: "Website Redesign"
    description: "Complete redesign of company website"
    orgSlug: "tech-company"
  ) {
    project {
      id
      name
      description
      status
    }
  }
}
```

### Get Project Statistics
```graphql
query {
  projectStatistics(orgSlug: "tech-company") {
    totalProjects
    activeProjects
    completedProjects
    totalTasks
    completedTasks
    completionRate
  }
}
```

---

##  Tasks

### Get Tasks by Project
```graphql
query {
  tasksByProject(projectId: 1) {
    id
    title
    description
    status
    priority
    assignedTo
    createdAt
    updatedAt
  }
}
```

### Create Task
```graphql
mutation {
  createTask(
    title: "Design homepage"
    description: "Create wireframes and mockups"
    status: "todo"
    priority: "high"
    projectId: 1
    assignedTo: "john@example.com"
  ) {
    task {
      id
      title
      status
      priority
      assignedTo
    }
  }
}
```

### Update Task Status
```graphql
mutation {
  updateTask(
    id: 1
    status: "in_progress"
  ) {
    task {
      id
      status
      updatedAt
    }
  }
}
```

---

## Comments

### Get Comments by Task
```graphql
query {
  commentsByTask(taskId: 1) {
    id
    content
    authorEmail
    createdAt
    updatedAt
  }
}
```

### Create Comment
```graphql
mutation {
  createComment(
    content: "This looks great! Ready for review."
    taskId: 1
    authorEmail: "reviewer@example.com"
  ) {
    comment {
      id
      content
      authorEmail
      createdAt
    }
  }
}
```

---

##  Schema Types

### Organization
```graphql
type Organization {
  id: ID!
  name: String!
  slug: String!
  contactEmail: String!
  createdAt: DateTime!
  updatedAt: DateTime!
}
```

### Project
```graphql
type Project {
  id: ID!
  name: String!
  description: String
  status: ProjectStatus!
  organization: Organization!
  taskCount: Int!
  completedTasks: Int!
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum ProjectStatus {
  ACTIVE
  COMPLETED
  ON_HOLD
  CANCELLED
}
```

### Task
```graphql
type Task {
  id: ID!
  title: String!
  description: String
  status: TaskStatus!
  priority: TaskPriority!
  project: Project!
  assignedTo: String
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  REVIEW
  COMPLETED
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}
```

### Comment
```graphql
type Comment {
  id: ID!
  content: String!
  task: Task!
  authorEmail: String!
  createdAt: DateTime!
  updatedAt: DateTime!
}
```

### ProjectStats
```graphql
type ProjectStats {
  totalProjects: Int!
  activeProjects: Int!
  completedProjects: Int!
  totalTasks: Int!
  completedTasks: Int!
  completionRate: Float!
}
```

---

## 🔍 Example Queries

### Dashboard Data
```graphql
query DashboardData($orgSlug: String!) {
  projectStatistics(orgSlug: $orgSlug) {
    totalProjects
    activeProjects
    completedProjects
    totalTasks
    completedTasks
    completionRate
  }
  
  projectsByOrganization(orgSlug: $orgSlug) {
    id
    name
    status
    taskCount
    completedTasks
  }
}
```

### Project Details
```graphql
query ProjectDetails($projectId: Int!) {
  project(id: $projectId) {
    id
    name
    description
    status
    organization {
      name
    }
  }
  
  tasksByProject(projectId: $projectId) {
    id
    title
    status
    priority
    assignedTo
    createdAt
  }
}
```

---

## 🚀 Quick Testing

You can test these queries using:
1. **GraphQL Playground**: Visit `http://localhost:8000/graphql/`
2. **Apollo Studio**: Connect to your endpoint
3. **Postman**: Create GraphQL requests

### Sample cURL Request
```bash
curl -X POST \
  http://localhost:8000/graphql/ \
  -H 'Content-Type: application/json' \
  -d '{
    "query": "query { allOrganizations { id name slug } }"
  }'
```

---

