import express, { type Express, type Request, type Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { venueOnboardingSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";

const step1Schema = z.object({
  venueId: z.string().optional(),
  venueName: z.string().min(1, "Venue name is required"),
  venueLocation: z.string().min(1, "Location is required"),
  logoUrl: z.string().optional(),
  coverPhotoUrl: z.string().optional(),
  brandColor: z.string().optional(),
});

const step2Schema = z.object({
  venueId: z.string(),
  spaces: z.array(z.object({
    name: z.string().min(1, "Space name is required"),
    description: z.string().optional(),
    maxCapacity: z.number().optional(),
    imageUrl: z.string().optional(),
  })).min(1, "At least one space is required"),
});

const step3Schema = z.object({
  venueId: z.string(),
  spaces: z.array(z.object({
    name: z.string(),
    description: z.string().optional(),
    maxCapacity: z.number().optional(),
    imageUrl: z.string().optional(),
    scenes: z.array(z.object({
      name: z.string().min(1, "Scene name is required"),
      description: z.string().optional(),
      floorplanUrls: z.array(z.string()).optional(),
    })).min(1, "At least one scene is required"),
  })),
});

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.use("/uploads", (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  }, express.static(uploadDir));

  app.post("/api/upload", upload.single("file"), (req: Request, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    return res.json({ url: fileUrl, filename: req.file.originalname });
  });

  app.post("/api/upload-multiple", upload.array("files", 10), (req: Request, res: Response) => {
    if (!req.files || !Array.isArray(req.files)) {
      return res.status(400).json({ error: "No files uploaded" });
    }
    const files = req.files.map((file) => ({
      url: `/uploads/${file.filename}`,
      filename: file.originalname,
    }));
    return res.json({ files });
  });

  app.post("/api/venues/onboard/step1", async (req: Request, res: Response) => {
    try {
      const data = step1Schema.parse(req.body);
      
      let venue;
      if (data.venueId) {
        venue = await storage.updateVenue(data.venueId, {
          name: data.venueName,
          location: data.venueLocation,
          logoUrl: data.logoUrl || null,
          coverPhotoUrl: data.coverPhotoUrl || null,
          brandColor: data.brandColor || null,
          onboardingStep: 1,
        });
        if (!venue) {
          return res.status(404).json({ error: "Venue not found" });
        }
      } else {
        venue = await storage.createVenue({
          name: data.venueName,
          location: data.venueLocation,
          logoUrl: data.logoUrl || null,
          coverPhotoUrl: data.coverPhotoUrl || null,
          brandColor: data.brandColor || null,
          status: "draft",
          onboardingStep: 1,
        });
      }
      
      return res.json({ success: true, venueId: venue.id });
    } catch (error: any) {
      console.error("Step 1 error:", error);
      return res.status(400).json({ error: error.message || "Invalid data" });
    }
  });

  app.post("/api/venues/onboard/step2", async (req: Request, res: Response) => {
    try {
      const data = step2Schema.parse(req.body);
      
      const venue = await storage.getVenue(data.venueId);
      if (!venue) {
        return res.status(404).json({ error: "Venue not found" });
      }
      
      await storage.deleteSpacesByVenue(data.venueId);
      
      for (const spaceData of data.spaces) {
        await storage.createSpace({
          venueId: data.venueId,
          name: spaceData.name,
          description: spaceData.description || null,
          maxCapacity: spaceData.maxCapacity || null,
          imageUrl: spaceData.imageUrl || null,
        });
      }
      
      await storage.updateVenue(data.venueId, { onboardingStep: 2 });
      
      return res.json({ success: true, venueId: data.venueId });
    } catch (error: any) {
      console.error("Step 2 error:", error);
      return res.status(400).json({ error: error.message || "Invalid data" });
    }
  });

  app.post("/api/venues/onboard/step3", async (req: Request, res: Response) => {
    try {
      const data = step3Schema.parse(req.body);
      
      const venue = await storage.getVenue(data.venueId);
      if (!venue) {
        return res.status(404).json({ error: "Venue not found" });
      }
      
      await storage.deleteSpacesByVenue(data.venueId);
      
      for (const spaceData of data.spaces) {
        const space = await storage.createSpace({
          venueId: data.venueId,
          name: spaceData.name,
          description: spaceData.description || null,
          maxCapacity: spaceData.maxCapacity || null,
          imageUrl: spaceData.imageUrl || null,
        });
        
        for (const sceneData of spaceData.scenes) {
          await storage.createScene({
            spaceId: space.id,
            name: sceneData.name,
            description: sceneData.description || null,
            floorplanUrls: sceneData.floorplanUrls || [],
          });
        }
      }
      
      await storage.updateVenue(data.venueId, { 
        onboardingStep: 3,
        status: "completed" 
      });
      
      return res.json({ success: true, venueId: data.venueId });
    } catch (error: any) {
      console.error("Step 3 error:", error);
      return res.status(400).json({ error: error.message || "Invalid data" });
    }
  });

  app.post("/api/venues/onboard", async (req: Request, res: Response) => {
    try {
      const data = venueOnboardingSchema.parse(req.body);

      const venue = await storage.createVenue({
        name: data.venueName,
        location: data.venueLocation,
        logoUrl: data.logoUrl || null,
        coverPhotoUrl: data.coverPhotoUrl || null,
        brandColor: data.brandColor || null,
      });

      for (const spaceData of data.spaces) {
        const space = await storage.createSpace({
          venueId: venue.id,
          name: spaceData.name,
          description: spaceData.description || null,
          maxCapacity: spaceData.maxCapacity || null,
          imageUrl: spaceData.imageUrl || null,
        });

        for (const sceneData of spaceData.scenes) {
          await storage.createScene({
            spaceId: space.id,
            name: sceneData.name,
            description: sceneData.description || null,
            floorplanUrls: sceneData.floorplanUrls || [],
          });
        }
      }

      return res.json({ success: true, venueId: venue.id });
    } catch (error: any) {
      console.error("Onboarding error:", error);
      return res.status(400).json({ error: error.message || "Invalid data" });
    }
  });

  app.get("/api/venues", async (_req: Request, res: Response) => {
    const venues = await storage.getAllVenues();
    return res.json(venues);
  });

  app.get("/api/venues/:id", async (req: Request, res: Response) => {
    const venue = await storage.getVenue(req.params.id);
    if (!venue) {
      return res.status(404).json({ error: "Venue not found" });
    }
    const spaces = await storage.getSpacesByVenue(venue.id);
    const spacesWithScenes = await Promise.all(
      spaces.map(async (space) => {
        const scenes = await storage.getScenesBySpace(space.id);
        return { ...space, scenes };
      })
    );
    return res.json({ ...venue, spaces: spacesWithScenes });
  });

  const httpServer = createServer(app);
  return httpServer;
}
