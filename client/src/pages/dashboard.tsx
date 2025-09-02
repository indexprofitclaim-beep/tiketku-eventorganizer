import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import EventStats from "@/components/events/event-stats";
import EventCard from "@/components/events/event-card";
import EventForm from "@/components/events/event-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Calendar, Users, BarChart3, Download, Plus } from "lucide-react";
import { Event } from "@shared/schema";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { Link } from "wouter";

export default function Dashboard() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | undefined>();

  const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const sortedEvents = events?.sort((a, b) => {
    // Prioritize Jackson Wang events
    if (a.title.includes("Jackson Wang") && !b.title.includes("Jackson Wang")) return -1;
    if (!a.title.includes("Jackson Wang") && b.title.includes("Jackson Wang")) return 1;
    
    // Otherwise sort by creation date (newest first)
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  }) || [];
  
  const recentEvents = sortedEvents.slice(0, 3);

  const getCurrentMonth = () => {
    const now = new Date();
    return now.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
  };

  const handleCreateEvent = () => {
    setIsCreateModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 p-6">
          {/* Dashboard Overview */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Event Organizer</h1>
                <p className="text-muted-foreground mt-1">
                  Kelola event konser terbesar di Indonesia
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Select defaultValue="30">
                  <SelectTrigger className="w-40" data-testid="select-time-period">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

          </div>

          {/* Konser Unggulan */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-8 text-center">
              🎵 Konser Terbesar Indonesia 2025-2026 🎵
            </h2>
            {eventsLoading ? (
              <LoadingSpinner />
            ) : recentEvents.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Belum ada event</p>
                <p className="text-sm mb-4">Buat event pertama Anda!</p>
                <Button onClick={handleCreateEvent} data-testid="button-create-first-event">
                  <Plus className="mr-2 h-4 w-4" />
                  Buat Event
                </Button>
              </div>
            ) : (
              <div className="space-y-8">
                {recentEvents.map((event, index) => (
                  <Card key={event.id} className={`overflow-hidden ${event.title.includes("Jackson Wang") ? "border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50" : ""}`}>
                    <CardContent className="p-0">
                      <div className="grid md:grid-cols-2 gap-0">
                        {/* Event Image */}
                        <div className="relative h-64 md:h-96">
                          {event.imageUrl ? (
                            <img 
                              src={event.imageUrl} 
                              alt={event.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/30 flex items-center justify-center">
                              <Calendar className="h-16 w-16 text-primary/60" />
                            </div>
                          )}
                          {/* Badge Coming Soon untuk Jackson Wang */}
                          {event.title.includes("Jackson Wang") && (
                            <div className="absolute top-4 left-4">
                              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg">
                                ⭐ COMING SOON ⭐
                              </div>
                            </div>
                          )}
                          {/* Status Badge */}
                          <div className="absolute top-4 right-4">
                            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              event.status === 'upcoming' ? 'bg-blue-500 text-white' :
                              event.status === 'active' ? 'bg-green-500 text-white' :
                              'bg-gray-500 text-white'
                            }`}>
                              {event.status === 'upcoming' ? 'SEGERA' : 
                               event.status === 'active' ? 'AKTIF' : 'SELESAI'}
                            </div>
                          </div>
                        </div>

                        {/* Event Details */}
                        <div className="p-8 flex flex-col justify-center">
                          <div className="space-y-4">
                            {/* Title */}
                            <h3 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
                              {event.title}
                            </h3>

                            {/* Description */}
                            <p className="text-muted-foreground text-base leading-relaxed">
                              {event.description}
                            </p>

                            {/* Event Info */}
                            <div className="space-y-3">
                              <div className="flex items-center gap-3">
                                <Calendar className="h-5 w-5 text-primary" />
                                <span className="text-foreground font-medium">
                                  {new Date(event.date).toLocaleDateString('id-ID', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </span>
                              </div>

                              <div className="flex items-center gap-3">
                                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span className="text-foreground font-medium">{event.location}</span>
                              </div>

                              <div className="flex items-center gap-3">
                                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="text-foreground font-medium">{event.duration} jam</span>
                              </div>

                              <div className="flex items-center gap-3">
                                <Users className="h-5 w-5 text-primary" />
                                <span className="text-foreground font-medium">
                                  Kapasitas: {event.maxAttendees?.toLocaleString('id-ID')} orang
                                </span>
                              </div>
                            </div>

                            {/* Price */}
                            <div className="bg-primary/10 rounded-lg p-4 mt-6">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Harga Tiket VIP</span>
                                <span className="text-2xl font-bold text-primary">
                                  Rp {parseInt(event.ticketPrice || '0').toLocaleString('id-ID')}
                                </span>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 mt-6">
                              <Button 
                                className="flex-1" 
                                size="lg"
                                disabled={event.title.includes("Jackson Wang")}
                              >
                                {event.title.includes("Jackson Wang") ? "Coming Soon" : "Beli Tiket"}
                              </Button>
                              <Button variant="outline" size="lg">
                                Detail Lengkap
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Stats and Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <EventStats />
            </div>

            {/* Quick Actions & Calendar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button 
                      className="w-full justify-start" 
                      onClick={handleCreateEvent}
                      data-testid="button-quick-create-event"
                    >
                      <Plus className="mr-3 h-4 w-4" />
                      Create New Event
                    </Button>
                    
                    <Link href="/attendees">
                      <Button 
                        variant="secondary" 
                        className="w-full justify-start"
                        data-testid="button-quick-manage-attendees"
                      >
                        <Users className="mr-3 h-4 w-4" />
                        Manage Attendees
                      </Button>
                    </Link>
                    
                    <Button 
                      variant="secondary" 
                      className="w-full justify-start"
                      data-testid="button-quick-view-analytics"
                    >
                      <BarChart3 className="mr-3 h-4 w-4" />
                      View Analytics
                    </Button>
                    
                    <Button 
                      variant="secondary" 
                      className="w-full justify-start"
                      data-testid="button-quick-export-reports"
                    >
                      <Download className="mr-3 h-4 w-4" />
                      Export Reports
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Mini Calendar */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle data-testid="text-calendar-month">{getCurrentMonth()}</CardTitle>
                    <div className="flex space-x-1">
                      <Button variant="ghost" size="sm" data-testid="button-prev-month">
                        ←
                      </Button>
                      <Button variant="ghost" size="sm" data-testid="button-next-month">
                        →
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-7 gap-1 text-center text-sm">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day) => (
                      <div key={day} className="p-2 text-muted-foreground font-medium">
                        {day}
                      </div>
                    ))}
                    
                    {/* Sample calendar days - in a real implementation, this would be dynamic */}
                    {Array.from({ length: 35 }, (_, i) => {
                      const day = i - 6; // Adjust for month start
                      const isCurrentMonth = day > 0 && day <= 31;
                      const isToday = day === 15;
                      const hasEvent = day === 22;
                      
                      return (
                        <div
                          key={i}
                          className={`p-2 ${
                            !isCurrentMonth
                              ? "text-muted-foreground"
                              : isToday
                              ? "bg-primary text-primary-foreground rounded font-medium"
                              : hasEvent
                              ? "bg-accent text-accent-foreground rounded font-medium"
                              : ""
                          }`}
                        >
                          {isCurrentMonth ? day : day <= 0 ? 30 + day : day - 31}
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center text-xs">
                      <div className="w-3 h-3 bg-primary rounded mr-2"></div>
                      <span className="text-muted-foreground">Today</span>
                    </div>
                    <div className="flex items-center text-xs">
                      <div className="w-3 h-3 bg-accent rounded mr-2"></div>
                      <span className="text-muted-foreground">Event</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Event Creation Modal */}
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogContent className="max-w-2xl">
              <EventForm onSuccess={() => setIsCreateModalOpen(false)} />
            </DialogContent>
          </Dialog>

          {/* Event Edit Modal */}
          <Dialog open={!!editingEvent} onOpenChange={() => setEditingEvent(undefined)}>
            <DialogContent className="max-w-2xl">
              {editingEvent && (
                <EventForm
                  event={editingEvent}
                  onSuccess={() => setEditingEvent(undefined)}
                />
              )}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
