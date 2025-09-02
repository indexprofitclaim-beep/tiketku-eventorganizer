import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEventSchema, insertAttendeeSchema, updateEventSchema } from "@shared/schema";
import { z } from "zod";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Events endpoints
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getAllEvents();
      res.json(events);
    } catch (error) {
      console.error("Error getting events:", error);
      res.status(500).json({ error: "Failed to get events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error getting event:", error);
      res.status(500).json({ error: "Failed to get event" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const validatedData = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(validatedData);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid event data", details: error.errors });
      }
      console.error("Error creating event:", error);
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.put("/api/events/:id", async (req, res) => {
    try {
      const validatedData = updateEventSchema.parse(req.body);
      const event = await storage.updateEvent(req.params.id, validatedData);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid event data", details: error.errors });
      }
      console.error("Error updating event:", error);
      res.status(500).json({ error: "Failed to update event" });
    }
  });

  app.delete("/api/events/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteEvent(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  // Attendees endpoints
  app.get("/api/attendees", async (req, res) => {
    try {
      const attendees = await storage.getAllAttendees();
      res.json(attendees);
    } catch (error) {
      console.error("Error getting attendees:", error);
      res.status(500).json({ error: "Failed to get attendees" });
    }
  });

  app.get("/api/events/:eventId/attendees", async (req, res) => {
    try {
      const attendees = await storage.getAttendeesByEvent(req.params.eventId);
      res.json(attendees);
    } catch (error) {
      console.error("Error getting event attendees:", error);
      res.status(500).json({ error: "Failed to get event attendees" });
    }
  });

  app.post("/api/events/:eventId/attendees", async (req, res) => {
    try {
      const validatedData = insertAttendeeSchema.parse({
        ...req.body,
        eventId: req.params.eventId
      });
      const attendee = await storage.createAttendee(validatedData);
      res.status(201).json(attendee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid attendee data", details: error.errors });
      }
      console.error("Error creating attendee:", error);
      res.status(500).json({ error: "Failed to create attendee" });
    }
  });

  app.put("/api/attendees/:id", async (req, res) => {
    try {
      const validatedData = insertAttendeeSchema.partial().parse(req.body);
      const attendee = await storage.updateAttendee(req.params.id, validatedData);
      if (!attendee) {
        return res.status(404).json({ error: "Attendee not found" });
      }
      res.json(attendee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid attendee data", details: error.errors });
      }
      console.error("Error updating attendee:", error);
      res.status(500).json({ error: "Failed to update attendee" });
    }
  });

  app.delete("/api/attendees/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteAttendee(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Attendee not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting attendee:", error);
      res.status(500).json({ error: "Failed to delete attendee" });
    }
  });

  // Payment proof upload endpoint
  app.post("/api/payment-proof/upload-url", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getPaymentProofUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting payment proof upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Analytics endpoint
  app.get("/api/analytics", async (req, res) => {
    try {
      const events = await storage.getAllEvents();
      const attendees = await storage.getAllAttendees();

      const totalEvents = events.length;
      const activeEvents = events.filter(e => e.status === "active").length;
      const upcomingEvents = events.filter(e => e.status === "upcoming").length;
      const completedEvents = events.filter(e => e.status === "completed").length;
      const totalAttendees = attendees.length;
      const totalRevenue = events.reduce((sum, event) => {
        const eventAttendees = attendees.filter(a => a.eventId === event.id).length;
        return sum + (eventAttendees * parseFloat(event.ticketPrice || "0"));
      }, 0);

      res.json({
        totalEvents,
        activeEvents,
        upcomingEvents,
        completedEvents,
        totalAttendees,
        totalRevenue
      });
    } catch (error) {
      console.error("Error getting analytics:", error);
      res.status(500).json({ error: "Failed to get analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
