import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  BarChart3, 
  Settings, 
  Plus, 
  Copy, 
  Download 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import EventForm from "../events/event-form";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

export default function Sidebar() {
  const [location] = useLocation();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/events", label: "My Events", icon: Calendar },
    { path: "/attendees", label: "Attendees", icon: Users },
    { path: "/analytics", label: "Analytics", icon: BarChart3 },
    { path: "/settings", label: "Settings", icon: Settings },
  ];

  const quickActions = [
    { label: "New Event", icon: Plus, action: "create" },
    { label: "Duplicate Event", icon: Copy, action: "duplicate" },
    { label: "Export Data", icon: Download, action: "export" },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border hidden lg:block">
      <div className="p-6">
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path || (item.path === "/dashboard" && location === "/");
            
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`sidebar-nav-item flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium ${
                  isActive ? "active" : ""
                }`}
                data-testid={`sidebar-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        
        <div className="mt-8">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Quick Actions
          </h3>
          <div className="space-y-2">
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-start sidebar-nav-item px-3 py-2 text-sm"
                  data-testid="button-sidebar-new-event"
                >
                  <Plus className="w-5 h-5 mr-3" />
                  <span>New Event</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <EventForm onSuccess={() => setIsCreateModalOpen(false)} />
              </DialogContent>
            </Dialog>
            
            {quickActions.slice(1).map((action) => {
              const Icon = action.icon;
              return (
                <Button
                  key={action.action}
                  variant="ghost"
                  className="w-full justify-start sidebar-nav-item px-3 py-2 text-sm"
                  data-testid={`button-sidebar-${action.action}`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  <span>{action.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
