import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Edit, Trash2, BarChart3, Copy } from "lucide-react";
import { Event } from "@shared/schema";
import { format } from "date-fns";

interface EventCardProps {
  event: Event;
  onEdit?: (event: Event) => void;
  onDelete?: (eventId: string) => void;
  onDuplicate?: (event: Event) => void;
  onViewAnalytics?: (eventId: string) => void;
}

export default function EventCard({ 
  event, 
  onEdit, 
  onDelete, 
  onDuplicate, 
  onViewAnalytics 
}: EventCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-800";
      case "upcoming":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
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
    <Card className="event-card">
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
            <Calendar className="h-8 w-8 text-muted-foreground" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-foreground truncate" data-testid={`event-title-${event.id}`}>
                {event.title}
              </h3>
              <div className="flex gap-2">
                {event.title.includes("Jackson Wang") && (
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white" data-testid={`coming-soon-badge-${event.id}`}>
                    Coming Soon
                  </Badge>
                )}
                <Badge className={getStatusColor(event.status)} data-testid={`event-status-${event.id}`}>
                  {event.status}
                </Badge>
              </div>
            </div>
            
            <p className="text-muted-foreground text-sm mb-3 line-clamp-2" data-testid={`event-description-${event.id}`}>
              {event.description || "No description available"}
            </p>
            
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4" />
                <span data-testid={`event-date-${event.id}`}>{formatDate(event.date)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPin className="h-4 w-4" />
                <span data-testid={`event-location-${event.id}`} className="truncate">
                  {event.location}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="h-4 w-4" />
                <span data-testid={`event-capacity-${event.id}`}>{event.maxAttendees} max</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {event.status === "completed" ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewAnalytics?.(event.id)}
                  data-testid={`button-analytics-${event.id}`}
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDuplicate?.(event)}
                  data-testid={`button-duplicate-${event.id}`}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit?.(event)}
                  data-testid={`button-edit-${event.id}`}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete?.(event.id)}
                  data-testid={`button-delete-${event.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
