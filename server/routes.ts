import express, { type Express, type Request, type Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { venueOnboardingSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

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
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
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

  app.post("/api/venues/onboard", async (req: Request, res: Response) => {
    try {
      const data = venueOnboardingSchema.parse(req.body);

      const venue = await storage.createVenue({
        name: data.venueName,
        location: data.venueLocation,
        contactName: data.contactName || null,
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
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
