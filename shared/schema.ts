import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const venues = pgTable("venues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  logoUrl: text("logo_url"),
  coverPhotoUrl: text("cover_photo_url"),
  brandColor: text("brand_color"),
  status: text("status").notNull().default("draft"),
  onboardingStep: integer("onboarding_step").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

export const spaces = pgTable("spaces", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  venueId: varchar("venue_id").notNull().references(() => venues.id),
  name: text("name").notNull(),
  description: text("description"),
  maxCapacity: integer("max_capacity"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const scenes = pgTable("scenes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  spaceId: varchar("space_id").notNull().references(() => spaces.id),
  name: text("name").notNull(),
  description: text("description"),
  floorplanUrls: jsonb("floorplan_urls").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertVenueSchema = createInsertSchema(venues).omit({
  id: true,
  createdAt: true,
});

export const insertSpaceSchema = createInsertSchema(spaces).omit({
  id: true,
  createdAt: true,
});

export const insertSceneSchema = createInsertSchema(scenes).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertVenue = z.infer<typeof insertVenueSchema>;
export type Venue = typeof venues.$inferSelect;
export type InsertSpace = z.infer<typeof insertSpaceSchema>;
export type Space = typeof spaces.$inferSelect;
export type InsertScene = z.infer<typeof insertSceneSchema>;
export type Scene = typeof scenes.$inferSelect;

export const sceneFormSchema = z.object({
  name: z.string().min(1, "Scene name is required"),
  description: z.string().optional(),
  floorplanUrls: z.array(z.string()).optional(),
});

export const spaceFormSchema = z.object({
  name: z.string().min(1, "Space name is required"),
  description: z.string().optional(),
  maxCapacity: z.number().min(1, "Capacity must be at least 1").optional(),
  imageUrl: z.string().optional(),
  scenes: z.array(sceneFormSchema).min(1, "At least one scene is required"),
});

export const venueOnboardingSchema = z.object({
  venueName: z.string().min(1, "Venue name is required"),
  venueLocation: z.string().min(1, "Location is required"),
  logoUrl: z.string().optional(),
  coverPhotoUrl: z.string().optional(),
  brandColor: z.string().optional(),
  spaces: z.array(spaceFormSchema).min(1, "At least one space is required"),
});

export type VenueOnboardingData = z.infer<typeof venueOnboardingSchema>;
export type SpaceFormData = z.infer<typeof spaceFormSchema>;
export type SceneFormData = z.infer<typeof sceneFormSchema>;
