import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";

export default function Calendar() {
  const getCurrentMonth = () => {
    const now = new Date();
    return now.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  const getDaysInMonth = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Calendar</h1>
            <p className="text-muted-foreground mt-1">
              View your events in a calendar format
            </p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle data-testid="text-calendar-title">{getCurrentMonth()}</CardTitle>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" data-testid="button-prev-month">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" data-testid="button-next-month">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                  <div key={day} className="p-4 text-center font-medium text-muted-foreground border-b">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {/* Empty cells for days before month starts */}
                {Array.from({ length: startingDayOfWeek }, (_, i) => (
                  <div key={`empty-${i}`} className="p-4 h-24"></div>
                ))}
                
                {/* Days of the month */}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1;
                  const isToday = day === new Date().getDate();
                  const hasEvent = day === 15 || day === 22; // Sample events
                  
                  return (
                    <div
                      key={day}
                      className={`p-2 h-24 border border-border cursor-pointer hover:bg-muted/50 ${
                        isToday ? "bg-primary/10 border-primary" : ""
                      }`}
                      data-testid={`calendar-day-${day}`}
                    >
                      <div className={`text-sm font-medium ${isToday ? "text-primary" : ""}`}>
                        {day}
                      </div>
                      {hasEvent && (
                        <div className="mt-1">
                          <div className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded truncate">
                            {day === 15 ? "Tech Conference" : "Gallery Opening"}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-6 flex flex-wrap gap-4 text-sm">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-primary/10 border border-primary rounded mr-2"></div>
                  <span className="text-muted-foreground">Today</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-accent rounded mr-2"></div>
                  <span className="text-muted-foreground">Event</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Empty state for no events */}
          <Card className="mt-6">
            <CardContent className="p-12">
              <div className="text-center text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Calendar integration coming soon</p>
                <p className="text-sm">
                  Full calendar functionality with event management will be available in the next update
                </p>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
