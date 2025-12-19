import { type User, type InsertUser, type Venue, type InsertVenue, type Space, type InsertSpace, type Scene, type InsertScene } from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private venues: Map<string, Venue>;
  private spaces: Map<string, Space>;
  private scenes: Map<string, Scene>;

  constructor() {
    this.users = new Map();
    this.venues = new Map();
    this.spaces = new Map();
    this.scenes = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createVenue(insertVenue: InsertVenue): Promise<Venue> {
    const id = randomUUID();
    const venue: Venue = { 
      id,
      name: insertVenue.name,
      location: insertVenue.location,
      logoUrl: insertVenue.logoUrl ?? null,
      coverPhotoUrl: insertVenue.coverPhotoUrl ?? null,
      brandColor: insertVenue.brandColor ?? null,
      status: insertVenue.status ?? "draft",
      onboardingStep: insertVenue.onboardingStep ?? 1,
      createdAt: new Date(),
    };
    this.venues.set(id, venue);
    return venue;
  }

  async updateVenue(id: string, updates: Partial<InsertVenue>): Promise<Venue | undefined> {
    const venue = this.venues.get(id);
    if (!venue) return undefined;
    
    const updatedVenue: Venue = {
      ...venue,
      name: updates.name ?? venue.name,
      location: updates.location ?? venue.location,
      logoUrl: updates.logoUrl !== undefined ? updates.logoUrl : venue.logoUrl,
      coverPhotoUrl: updates.coverPhotoUrl !== undefined ? updates.coverPhotoUrl : venue.coverPhotoUrl,
      brandColor: updates.brandColor !== undefined ? updates.brandColor : venue.brandColor,
      status: updates.status ?? venue.status,
      onboardingStep: updates.onboardingStep ?? venue.onboardingStep,
    };
    this.venues.set(id, updatedVenue);
    return updatedVenue;
  }

  async getVenue(id: string): Promise<Venue | undefined> {
    return this.venues.get(id);
  }

  async getAllVenues(): Promise<Venue[]> {
    return Array.from(this.venues.values());
  }

  async createSpace(insertSpace: InsertSpace): Promise<Space> {
    const id = randomUUID();
    const space: Space = { 
      id,
      venueId: insertSpace.venueId,
      name: insertSpace.name,
      description: insertSpace.description ?? null,
      maxCapacity: insertSpace.maxCapacity ?? null,
      imageUrl: insertSpace.imageUrl ?? null,
      createdAt: new Date(),
    };
    this.spaces.set(id, space);
    return space;
  }

  async getSpacesByVenue(venueId: string): Promise<Space[]> {
    return Array.from(this.spaces.values()).filter(
      (space) => space.venueId === venueId
    );
  }

  async deleteSpacesByVenue(venueId: string): Promise<void> {
    const spacesToDelete = Array.from(this.spaces.values()).filter(
      (space) => space.venueId === venueId
    );
    for (const space of spacesToDelete) {
      await this.deleteScenesBySpace(space.id);
      this.spaces.delete(space.id);
    }
  }

  async createScene(insertScene: InsertScene): Promise<Scene> {
    const id = randomUUID();
    const scene: Scene = { 
      id,
      spaceId: insertScene.spaceId,
      name: insertScene.name,
      description: insertScene.description ?? null,
      floorplanUrls: (insertScene.floorplanUrls as string[]) ?? [],
      createdAt: new Date(),
    };
    this.scenes.set(id, scene);
    return scene;
  }

  async getScenesBySpace(spaceId: string): Promise<Scene[]> {
    return Array.from(this.scenes.values()).filter(
      (scene) => scene.spaceId === spaceId
    );
  }

  async deleteScenesBySpace(spaceId: string): Promise<void> {
    const scenesToDelete = Array.from(this.scenes.values()).filter(
      (scene) => scene.spaceId === spaceId
    );
    for (const scene of scenesToDelete) {
      this.scenes.delete(scene.id);
    }
  }
}

export const storage = new MemStorage();
