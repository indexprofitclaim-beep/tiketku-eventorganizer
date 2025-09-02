import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Events from "@/pages/events";
import Calendar from "@/pages/calendar";
import Attendees from "@/pages/attendees";
import TicketSelection from "@/pages/ticket-selection";
import Checkout from "@/pages/checkout";
import AdminPage from "@/pages/admin";
import SubAdmin from "@/pages/subadmin";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/events" component={Events} />
      <Route path="/calendar" component={Calendar} />
      <Route path="/attendees" component={Attendees} />
      <Route path="/ticket-selection/:eventId" component={TicketSelection} />
      <Route path="/checkout/:eventId" component={Checkout} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/subadmin" component={SubAdmin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
