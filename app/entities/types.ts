export type TaskStatus = 'todo' | 'inProgress' | 'done';

export type TaskPriority = 1 | 2 | 3;

export type Tag = {
  id: string;
  name: string;
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};
