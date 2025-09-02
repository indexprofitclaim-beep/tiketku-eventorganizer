import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Calendar, Bell, Plus } from "lucide-react";
import { useState } from "react";
import EventForm from "../events/event-form";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

export default function Header() {
  const [location] = useLocation();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const navItems = [
    { path: "/dashboard", label: "Dashboard", id: "dashboard" },
    { path: "/events", label: "Events", id: "events" },
    { path: "/calendar", label: "Calendar", id: "calendar" },
    { path: "/attendees", label: "Attendees", id: "attendees" },
  ];

  return (
    <header className="bg-card shadow-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-2">
              <Calendar className="text-primary text-2xl" />
              <span className="text-2xl font-bold text-primary">KonserPro Indonesia</span>
            </div>
            
            <nav className="flex space-x-6">
              {navItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location === item.path || (item.path === "/dashboard" && location === "/")
                      ? "nav-active"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`nav-${item.id}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-event">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Event
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <EventForm onSuccess={() => setIsCreateModalOpen(false)} />
              </DialogContent>
            </Dialog>
            
            <div className="relative">
              <Button variant="ghost" size="sm" className="relative" data-testid="button-notifications">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full text-xs px-1.5 py-0.5">
                  3
                </span>
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">JA</span>
              </div>
              <span className="text-sm font-medium" data-testid="text-username">John Admin</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
