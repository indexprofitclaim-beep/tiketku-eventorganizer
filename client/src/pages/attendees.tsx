import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Mail, Phone, Users } from "lucide-react";
import { useState } from "react";
import { Attendee, Event } from "@shared/schema";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { format } from "date-fns";

export default function Attendees() {
  const [searchTerm, setSearchTerm] = useState("");
  const [eventFilter, setEventFilter] = useState("all");

  const { data: attendees, isLoading: attendeesLoading } = useQuery<Attendee[]>({
    queryKey: ["/api/attendees"],
  });

  const { data: events } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const filteredAttendees = attendees?.filter((attendee) => {
    const matchesSearch = attendee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         attendee.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEvent = eventFilter === "all" || attendee.eventId === eventFilter;
    
    return matchesSearch && matchesEvent;
  }) || [];

  const getEventTitle = (eventId: string) => {
    return events?.find(event => event.id === eventId)?.title || "Unknown Event";
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "No date";
    try {
      return format(new Date(date), "MMM dd, yyyy");
    } catch {
      return "Invalid date";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 p-6">
          <div className="mb-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Attendees</h1>
                <p className="text-muted-foreground mt-1">
                  Manage event registrations and attendee information
                </p>
              </div>
              <div className="text-sm text-muted-foreground">
                Total: {filteredAttendees.length} attendees
              </div>
            </div>

            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search attendees by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-attendees"
                    />
                  </div>
                  
                  <Select value={eventFilter} onValueChange={setEventFilter}>
                    <SelectTrigger className="w-48" data-testid="select-event-filter">
                      <SelectValue placeholder="Filter by event" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Events</SelectItem>
                      {events?.map((event) => (
                        <SelectItem key={event.id} value={event.id}>
                          {event.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Attendees Table */}
            <Card>
              <CardHeader>
                <CardTitle>Attendee List</CardTitle>
              </CardHeader>
              <CardContent>
                {attendeesLoading ? (
                  <LoadingSpinner />
                ) : filteredAttendees.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">
                      {attendees?.length === 0 ? "No attendees yet" : "No attendees match your filters"}
                    </p>
                    <p className="text-sm">
                      {attendees?.length === 0 
                        ? "Attendees will appear here when people register for events" 
                        : "Try adjusting your search or filters"
                      }
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Event</TableHead>
                          <TableHead>Registered</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredAttendees.map((attendee) => (
                          <TableRow key={attendee.id} data-testid={`attendee-row-${attendee.id}`}>
                            <TableCell className="font-medium" data-testid={`attendee-name-${attendee.id}`}>
                              {attendee.name}
                            </TableCell>
                            <TableCell data-testid={`attendee-email-${attendee.id}`}>
                              <div className="flex items-center space-x-2">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <span>{attendee.email}</span>
                              </div>
                            </TableCell>
                            <TableCell data-testid={`attendee-phone-${attendee.id}`}>
                              {attendee.phone ? (
                                <div className="flex items-center space-x-2">
                                  <Phone className="h-4 w-4 text-muted-foreground" />
                                  <span>{attendee.phone}</span>
                                </div>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell data-testid={`attendee-event-${attendee.id}`}>
                              {getEventTitle(attendee.eventId)}
                            </TableCell>
                            <TableCell data-testid={`attendee-registered-${attendee.id}`}>
                              {formatDate(attendee.registeredAt)}
                            </TableCell>
                            <TableCell data-testid={`attendee-status-${attendee.id}`}>
                              <Badge
                                variant={attendee.attended ? "default" : "secondary"}
                              >
                                {attendee.attended ? "Attended" : "Registered"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
