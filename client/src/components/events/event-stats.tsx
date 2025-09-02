import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Play, Users, DollarSign } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";

interface StatsData {
  totalEvents: number;
  activeEvents: number;
  upcomingEvents: number;
  completedEvents: number;
  totalAttendees: number;
  totalRevenue: number;
}

export default function EventStats() {
  const { data: stats, isLoading } = useQuery<StatsData>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!stats) {
    return (
      <div className="text-center text-muted-foreground py-8">
        Unable to load statistics
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Events",
      value: stats.totalEvents,
      icon: Calendar,
      bgColor: "bg-primary/10",
      iconColor: "text-primary",
      change: "+12%",
    },
    {
      title: "Active Events",
      value: stats.activeEvents,
      icon: Play,
      bgColor: "bg-accent/10",
      iconColor: "text-accent-foreground",
      change: "+5%",
    },
    {
      title: "Total Attendees",
      value: stats.totalAttendees.toLocaleString(),
      icon: Users,
      bgColor: "bg-emerald-500/10",
      iconColor: "text-emerald-600",
      change: "+23%",
    },
    {
      title: "Revenue",
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      bgColor: "bg-emerald-500/10",
      iconColor: "text-emerald-600",
      change: "+18%",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-foreground" data-testid={`stat-${stat.title.toLowerCase().replace(' ', '-')}`}>
                    {stat.value}
                  </p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <Icon className={`${stat.iconColor} h-6 w-6`} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-emerald-600 font-medium">{stat.change}</span>
                <span className="text-muted-foreground ml-1">from last month</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
