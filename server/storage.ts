import { type User, type InsertUser, type Venue, type InsertVenue, type Space, type InsertSpace, type Scene, type InsertScene, users, venues, spaces, scenes } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createVenue(venue: InsertVenue): Promise<Venue>;
  updateVenue(id: string, venue: Partial<InsertVenue>): Promise<Venue | undefined>;
  getVenue(id: string): Promise<Venue | undefined>;
  getAllVenues(): Promise<Venue[]>;
  
  createSpace(space: InsertSpace): Promise<Space>;
  getSpacesByVenue(venueId: string): Promise<Space[]>;
  deleteSpacesByVenue(venueId: string): Promise<void>;
  
  createScene(scene: InsertScene): Promise<Scene>;
  getScenesBySpace(spaceId: string): Promise<Scene[]>;
  deleteScenesBySpace(spaceId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async createVenue(insertVenue: InsertVenue): Promise<Venue> {
    const result = await db.insert(venues).values(insertVenue).returning();
    return result[0];
  }

  async updateVenue(id: string, updates: Partial<InsertVenue>): Promise<Venue | undefined> {
    const result = await db.update(venues).set(updates).where(eq(venues.id, id)).returning();
    return result[0];
  }

  async getVenue(id: string): Promise<Venue | undefined> {
    const result = await db.select().from(venues).where(eq(venues.id, id));
    return result[0];
  }

  async getAllVenues(): Promise<Venue[]> {
    return await db.select().from(venues);
  }

  async createSpace(insertSpace: InsertSpace): Promise<Space> {
    const result = await db.insert(spaces).values(insertSpace).returning();
    return result[0];
  }

  async getSpacesByVenue(venueId: string): Promise<Space[]> {
    return await db.select().from(spaces).where(eq(spaces.venueId, venueId));
  }

  async deleteSpacesByVenue(venueId: string): Promise<void> {
    const venueSpaces = await this.getSpacesByVenue(venueId);
    for (const space of venueSpaces) {
      await this.deleteScenesBySpace(space.id);
    }
    await db.delete(spaces).where(eq(spaces.venueId, venueId));
  }

  async createScene(insertScene: InsertScene): Promise<Scene> {
    const result = await db.insert(scenes).values({
      name: insertScene.name,
      spaceId: insertScene.spaceId,
      description: insertScene.description,
      floorplanUrls: Array.isArray(insertScene.floorplanUrls) ? insertScene.floorplanUrls : [],
    }).returning();
    return result[0];
  }

  async getScenesBySpace(spaceId: string): Promise<Scene[]> {
    return await db.select().from(scenes).where(eq(scenes.spaceId, spaceId));
  }

  async deleteScenesBySpace(spaceId: string): Promise<void> {
    await db.delete(scenes).where(eq(scenes.spaceId, spaceId));
  }
}

export const storage = new DatabaseStorage();
