
export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  DONE = 'done'
}

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  category: string;
  status: TaskStatus;
  priority: Priority;
  createdAt: number;
  date: string; // Yangi: Vazifa bajarilishi kerak bo'lgan sana
  subTasks: SubTask[];
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string; // Yangi: Maqsad holati izohi
  targetDate: string;
  progress: number;
  category: string;
}

export interface Savings {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  color: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  text: string;
  timestamp: any;
}
