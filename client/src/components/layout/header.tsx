import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Calendar, Bell, Plus } from "lucide-react";
import { useState } from "react";
import EventForm from "../events/event-form";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import logoUrl from "@/assets/tiketku-logo.png";

export default function Header() {
  const [location] = useLocation();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const navItems = [
    { path: "/", label: "Beranda", id: "home" },
    { path: "/events", label: "Konser", id: "events" },
    { path: "/tickets", label: "Tiket", id: "tickets" },
    { path: "/contact", label: "Kontak", id: "contact" },
  ];

  return (
    <header className="bg-card shadow-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <img 
                  src={logoUrl} 
                  alt="TIKETKU INDONESIA" 
                  className="h-12 w-auto object-contain"
                  data-testid="logo-image"
                  onError={(e) => {
                    console.error('Logo failed to load:', logoUrl);
                    // Fallback to text if logo fails
                    e.currentTarget.style.display = 'none';
                    const fallback = document.createElement('span');
                    fallback.textContent = 'TIKETKU INDONESIA';
                    fallback.className = 'text-xl font-bold text-primary';
                    e.currentTarget.parentNode?.appendChild(fallback);
                  }}
                />
              </Link>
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
            <Button variant="outline" data-testid="button-buy-tickets">
              Beli Tiket
            </Button>
            
            <Button data-testid="button-vip-packages">
              Paket VIP
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
