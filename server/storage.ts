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
