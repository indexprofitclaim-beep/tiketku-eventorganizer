import { type Event, type InsertEvent, type Attendee, type InsertAttendee } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Events
  getEvent(id: string): Promise<Event | undefined>;
  getAllEvents(): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<boolean>;
  
  // Attendees
  getAttendee(id: string): Promise<Attendee | undefined>;
  getAttendeesByEvent(eventId: string): Promise<Attendee[]>;
  getAllAttendees(): Promise<Attendee[]>;
  createAttendee(attendee: InsertAttendee): Promise<Attendee>;
  updateAttendee(id: string, attendee: Partial<InsertAttendee>): Promise<Attendee | undefined>;
  deleteAttendee(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private events: Map<string, Event>;
  private attendees: Map<string, Attendee>;

  constructor() {
    this.events = new Map();
    this.attendees = new Map();
  }

  // Events
  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async getAllEvents(): Promise<Event[]> {
    return Array.from(this.events.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const now = new Date();
    const event: Event = { 
      ...insertEvent, 
      id,
      description: insertEvent.description || null,
      ticketPrice: insertEvent.ticketPrice || null,
      imageUrl: insertEvent.imageUrl || null,
      status: insertEvent.status || "upcoming",
      createdAt: now,
      updatedAt: now
    };
    this.events.set(id, event);
    return event;
  }

  async updateEvent(id: string, updateData: Partial<InsertEvent>): Promise<Event | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;

    const updatedEvent: Event = {
      ...event,
      ...updateData,
      updatedAt: new Date()
    };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<boolean> {
    // Also delete associated attendees
    const eventAttendees = Array.from(this.attendees.values()).filter(a => a.eventId === id);
    eventAttendees.forEach(attendee => this.attendees.delete(attendee.id));
    
    return this.events.delete(id);
  }

  // Attendees
  async getAttendee(id: string): Promise<Attendee | undefined> {
    return this.attendees.get(id);
  }

  async getAttendeesByEvent(eventId: string): Promise<Attendee[]> {
    return Array.from(this.attendees.values()).filter(attendee => attendee.eventId === eventId);
  }

  async getAllAttendees(): Promise<Attendee[]> {
    return Array.from(this.attendees.values());
  }

  async createAttendee(insertAttendee: InsertAttendee): Promise<Attendee> {
    const id = randomUUID();
    const attendee: Attendee = { 
      ...insertAttendee, 
      id,
      phone: insertAttendee.phone || null,
      registeredAt: new Date(),
      attended: false
    };
    this.attendees.set(id, attendee);
    return attendee;
  }

  async updateAttendee(id: string, updateData: Partial<InsertAttendee>): Promise<Attendee | undefined> {
    const attendee = this.attendees.get(id);
    if (!attendee) return undefined;

    const updatedAttendee: Attendee = {
      ...attendee,
      ...updateData
    };
    this.attendees.set(id, updatedAttendee);
    return updatedAttendee;
  }

  async deleteAttendee(id: string): Promise<boolean> {
    return this.attendees.delete(id);
  }
}

export const storage = new MemStorage();

// Add sample events for demonstration
(async () => {
  // Jackson Wang event - Coming Soon
  await storage.createEvent({
    title: "Jackson Wang MAGICMAN 2 World Tour 2025-2026",
    description: "Accept it, move on, live the magic. Jackson Wang presents MAGICMAN 2 World Tour with exclusive VIP packages and unforgettable experience.",
    category: "Concert",
    date: new Date("2025-10-18T19:00:00.000Z"),
    duration: 3,
    location: "Istora Senayan, Jakarta",
    maxAttendees: 15000,
    ticketPrice: "7800000",
    imageUrl: "@assets/generated_images/Jackson_Wang_concert_performance_75ea934a.png",
    status: "upcoming"
  });
  
  // BLACKPINK event
  await storage.createEvent({
    title: "BLACKPINK 2025 World Tour Jakarta",
    description: "BLACKPINK is back with their highly anticipated 2025 World Tour! Experience the ultimate K-pop concert with spectacular performances and VIP packages.",
    category: "Concert", 
    date: new Date("2025-11-01T19:00:00.000Z"),
    duration: 4,
    location: "Gelora Bung Karno Main Stadium",
    maxAttendees: 80000,
    ticketPrice: "3800000",
    imageUrl: "@assets/generated_images/BLACKPINK_K-pop_concert_c40752e0.png",
    status: "upcoming"
  });
})();
