'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { Task, PaginatedResponse, TaskPriority, TaskStatus } from '@/types';
import {
  ListTodo, Clock, CheckCircle2, TrendingUp, ArrowRight,
  Calendar, MessageSquare, Paperclip, Download, RefreshCw,
  AlertTriangle, Info, CheckCircle, AlertCircle, PieChart,
  User, TrendingDown
} from 'lucide-react';
import Link from 'next/link';
import { formatDate, timeAgo, cn } from '@/lib/utils';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface DashboardStats {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({ total: 0, pending: 0, in_progress: 0, completed: 0 });
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [urgentTasks, setUrgentTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [allRes, pendingRes, progressRes, completedRes, urgentRes] = await Promise.all([
        api.get<PaginatedResponse<Task>>('/tasks?per_page=5&sort_by=updated_at&sort_direction=desc'),
        api.get<PaginatedResponse<Task>>('/tasks?status=pending&per_page=1'),
        api.get<PaginatedResponse<Task>>('/tasks?status=in_progress&per_page=1'),
        api.get<PaginatedResponse<Task>>('/tasks?status=completed&per_page=1'),
        api.get<PaginatedResponse<Task>>('/tasks?priority=urgent&per_page=5&sort_by=due_date&sort_direction=asc'),
      ]);

      setRecentTasks(allRes.data.data);
      setUrgentTasks(urgentRes.data.data);
      setStats({
        total: allRes.data.meta.total,
        pending: pendingRes.data.meta.total,
        in_progress: progressRes.data.meta.total,
        completed: completedRes.data.meta.total,
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchData();
  };

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: ListTodo,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      trend: '+5%',
      trendUp: true,
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      iconBg: 'bg-warning/10',
      iconColor: 'text-warning-dark',
      trend: '-2%',
      trendUp: false,
    },
    {
      label: 'In Progress',
      value: stats.in_progress,
      icon: TrendingUp,
      iconBg: 'bg-info/10',
      iconColor: 'text-info',
      trend: '+12%',
      trendUp: true,
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      iconBg: 'bg-success/10',
      iconColor: 'text-success',
      trend: '89%',
      isRate: true,
    },
  ];

  const lineChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Tasks Completed',
        data: [12, 19, 15, 25, 22, 18, 24],
        borderColor: '#165DFF',
        backgroundColor: 'rgba(22, 93, 255, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ],
  };

  const doughnutData = {
    labels: ['Urgent', 'High', 'Medium', 'Low'],
    datasets: [{
      data: [
        urgentTasks.length, 
        stats.in_progress || 5, 
        stats.pending || 10, 
        stats.total - stats.completed || 8
      ],
      backgroundColor: ['#ED6B60', '#F97316', '#FED71F', '#165DFF'],
      borderWidth: 0,
    }]
  };

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4" />
        <p className="text-secondary font-medium">Loading your profile data...</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-[1600px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
        <div>
          <h1 className="text-foreground text-2xl font-semibold tracking-tight mb-1">TaskManager Dashboard</h1>
          <p className="text-secondary font-medium text-sm">Welcome back, {user?.name}! Here&apos;s your activity overview.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-6 py-3 border border-border hover:border-primary rounded-full text-foreground font-bold transition-all bg-white shadow-sm">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-full font-medium text-sm hover:bg-primary-hover transition-all shadow-sm disabled:opacity-70"
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat) => (
          <div key={stat.label} className="flex flex-col rounded-[24px] border border-border p-7 gap-4 bg-white shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center gap-3">
              <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm", stat.iconBg)}>
                <stat.icon className={cn("size-5", stat.iconColor)} />
              </div>
              <p className="font-medium text-secondary text-sm">{stat.label}</p>
            </div>
            <div className="flex items-center justify-between">
              <p className="font-semibold text-3xl text-foreground tracking-tight">{stat.value}</p>
              {stat.trend && (
                <div className={cn(
                  "flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium",
                  stat.isRate ? "bg-primary/5 text-primary" :
                  stat.trendUp ? "bg-success-light text-success-dark" : "bg-error-light text-error-dark"
                )}>
                  {!stat.isRate && (stat.trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />)}
                  {stat.trend}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        <div className="flex flex-col rounded-[32px] border border-border p-8 bg-white shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                  <TrendingUp className="size-4 text-primary" />
                </div>
                <h3 className="font-semibold text-lg text-foreground">Completion Trend</h3>
              </div>
              <p className="text-secondary text-sm">Daily productivity statistics</p>
            </div>
            <select className="bg-muted px-4 py-2 rounded-lg text-sm font-medium border-none outline-none focus:ring-2 focus:ring-primary/20">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <Line 
              data={lineChartData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { grid: { display: false }, border: { display: false } },
                  x: { grid: { display: false }, border: { display: false } }
                }
              }} 
            />
          </div>
        </div>

        <div className="flex flex-col rounded-[32px] border border-border p-8 bg-white shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <div className="size-8 bg-warning/10 rounded-lg flex items-center justify-center shrink-0">
                  <PieChart className="size-4 text-warning-dark" />
                </div>
                <h3 className="font-semibold text-lg text-foreground">Task Priority</h3>
              </div>
              <p className="text-secondary text-sm">Distribution by importance</p>
            </div>
          </div>
          <div className="h-[300px] flex items-center justify-center">
            <Doughnut 
              data={doughnutData}
              options={{
                plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20, font: { weight: 'bold' } } } },
                cutout: '70%',
              }}
            />
          </div>
        </div>
      </div>

      {/* Lists Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Recent Activities */}
        <div className="flex flex-col rounded-[32px] border border-border p-8 bg-white shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg text-foreground">Recent Activity</h3>
            <Link href="/tasks" className="text-primary font-medium text-sm hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-1">
            {recentTasks.map((task) => (
              <Link 
                key={task.id} 
                href={`/tasks/${task.id}`}
                className="flex items-center justify-between py-5 border-b border-muted transition-all hover:px-4 hover:bg-muted/30 rounded-2xl group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm",
                    task.status === 'completed' ? 'bg-success/10' : 'bg-primary/5'
                  )}>
                    {task.status === 'completed' ? <CheckCircle className="w-6 h-6 text-success" /> : <ListTodo className="w-6 h-6 text-primary" />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-foreground text-[15px] font-semibold truncate group-hover:text-primary transition-colors">{task.title}</h4>
                    <p className="text-secondary text-xs mt-1 capitalize">{task.status.replace('_', ' ')} • {timeAgo(task.updated_at)}</p>
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-4">
                  <div className={cn(
                    "px-3 py-1 rounded-md text-[11px] font-medium capitalize",
                    task.priority === 'urgent' ? 'bg-error-light text-error-dark' : 
                    task.priority === 'high' ? 'bg-alert-light text-alert-dark' : 'bg-muted text-secondary'
                  )}>
                    {task.priority}
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Upcoming Deadline */}
        <div className="flex flex-col rounded-[32px] border border-border p-8 bg-white shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg text-foreground">Upcoming Deadlines</h3>
            <Link href="/tasks" className="text-primary font-medium text-sm hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {urgentTasks.length > 0 ? urgentTasks.map((task) => (
              <Link 
                key={task.id} 
                href={`/tasks/${task.id}`}
                className="flex items-center justify-between p-5 rounded-[24px] border border-border hover:border-primary/30 transition-all bg-muted/20 hover:bg-white hover:shadow-lg group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-border shadow-sm flex-shrink-0 group-hover:border-primary/20">
                    <Calendar className="w-6 h-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-foreground text-sm font-semibold truncate">{task.title}</h4>
                    <p className="text-secondary text-xs mt-1">Due {formatDate(task.due_date!)}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 pl-4">
                   <p className="text-error text-sm font-medium">{timeAgo(task.due_date!)}</p>
                   {task.assigned_user && (
                     <div className="flex items-center gap-1.5 mt-1 justify-end">
                       <User className="size-3 text-secondary" />
                       <span className="text-xs text-secondary">{task.assigned_user.name.split(' ')[0]}</span>
                     </div>
                   )}
                </div>
              </Link>
            )) : (
              <div className="flex flex-col items-center justify-center p-10 text-center">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-secondary/30" />
                </div>
                <p className="text-secondary font-bold">All clear!</p>
                <p className="text-secondary/60 text-sm mt-1">No urgent deadlines found.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* System Alerts */}
      <div className="flex flex-col rounded-[32px] border border-border p-8 bg-white shadow-sm">
        <h3 className="font-semibold text-lg text-foreground mb-6">System Notifications</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 bg-warning-light/50 rounded-2xl border-l-4 border-warning relative">
            <div className="flex items-start gap-4">
              <AlertTriangle className="size-5 text-warning-dark shrink-0" />
              <div>
                <h4 className="text-foreground text-sm font-semibold">Urgent Tasks Reminder</h4>
                <p className="text-secondary text-sm mt-1">You have {urgentTasks.length} tasks marked as urgent that need immediate attention.</p>
              </div>
            </div>
          </div>
          <div className="p-5 bg-info-light/50 rounded-2xl border-l-4 border-info relative">
            <div className="flex items-start gap-4">
              <Info className="size-5 text-info-dark shrink-0" />
              <div>
                <h4 className="text-foreground text-sm font-semibold">Performance Report</h4>
                <p className="text-secondary text-sm mt-1">Your completion rate is up by 12% compared to last week. Keep it up!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
