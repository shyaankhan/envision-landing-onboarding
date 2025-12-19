import { type User, type InsertUser, type Venue, type InsertVenue, type Space, type InsertSpace, type Scene, type InsertScene } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createVenue(venue: InsertVenue): Promise<Venue>;
  getVenue(id: string): Promise<Venue | undefined>;
  getAllVenues(): Promise<Venue[]>;
  
  createSpace(space: InsertSpace): Promise<Space>;
  getSpacesByVenue(venueId: string): Promise<Space[]>;
  
  createScene(scene: InsertScene): Promise<Scene>;
  getScenesBySpace(spaceId: string): Promise<Scene[]>;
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
      contactName: insertVenue.contactName ?? null,
      contactEmail: insertVenue.contactEmail ?? null,
      contactPhone: insertVenue.contactPhone ?? null,
      createdAt: new Date(),
    };
    this.venues.set(id, venue);
    return venue;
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
}

export const storage = new MemStorage();
