import { useState } from 'react';
import { Building2, FolderKanban, ListTodo, BarChart3, Plus, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  currentOrg?: string;
}

export function Sidebar({ activeView, onViewChange, currentOrg }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const navigation = [
    {
      name: 'Dashboard',
      id: 'dashboard',
      icon: BarChart3,
      badge: null,
    },
    {
      name: 'Projects',
      id: 'projects',
      icon: FolderKanban,
      badge: null,
    },
    {
      name: 'Tasks',
      id: 'tasks',
      icon: ListTodo,
      badge: null,
    },
    {
      name: 'Organizations',
      id: 'organizations',
      icon: Building2,
      badge: null,
    },
  ];

  return (
    <div className={cn(
      "flex flex-col h-screen bg-white border-r border-border transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <FolderKanban className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-gray-900">ProjectFlow</h1>
              {currentOrg && (
                <p className="text-xs text-muted-foreground">{currentOrg}</p>
              )}
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="h-8 w-8 p-0"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2">
        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 h-10",
                  collapsed && "justify-center px-2",
                  isActive && "bg-secondary/80 font-medium"
                )}
                onClick={() => onViewChange(item.id)}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{item.name}</span>
                    {item.badge && (
                      <Badge variant="secondary" className="ml-auto">
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
              </Button>
            );
          })}
        </div>
      </nav>

      {/* Quick Actions */}
      {!collapsed && (
        <div className="p-4 border-t border-border">
          <Button className="w-full gap-2" size="sm">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>
      )}
    </div>
  );
}
