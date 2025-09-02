import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, decimal, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  date: timestamp("date").notNull(),
  duration: integer("duration").notNull(), // in hours
  location: text("location").notNull(),
  maxAttendees: integer("max_attendees").notNull(),
  ticketPrice: decimal("ticket_price", { precision: 10, scale: 2 }).default("0"),
  imageUrl: text("image_url"),
  status: text("status").notNull().default("upcoming"), // upcoming, active, completed, cancelled
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

export const attendees = pgTable("attendees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => events.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  registeredAt: timestamp("registered_at").default(sql`CURRENT_TIMESTAMP`),
  attended: boolean("attended").default(false),
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAttendeeSchema = createInsertSchema(attendees).omit({
  id: true,
  registeredAt: true,
});

export const updateEventSchema = insertEventSchema.partial();

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;
export type InsertAttendee = z.infer<typeof insertAttendeeSchema>;
export type Attendee = typeof attendees.$inferSelect;

export const eventCategories = [
  "Conference",
  "Workshop",
  "Seminar",
  "Exhibition",
  "Networking",
  "Training",
  "Meeting",
  "Other"
] as const;

export const eventStatuses = [
  "upcoming",
  "active", 
  "completed",
  "cancelled"
] as const;
