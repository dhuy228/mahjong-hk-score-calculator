import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSavedHandSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all saved hands
  app.get("/api/saved-hands", async (req, res) => {
    try {
      const hands = await storage.getSavedHands();
      res.json(hands);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch saved hands" });
    }
  });

  // Save a new hand
  app.post("/api/saved-hands", async (req, res) => {
    try {
      const validatedData = insertSavedHandSchema.parse(req.body);
      const hand = await storage.createSavedHand(validatedData);
      res.status(201).json(hand);
    } catch (error) {
      res.status(400).json({ message: "Invalid hand data" });
    }
  });

  // Delete a saved hand
  app.delete("/api/saved-hands/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteSavedHand(id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(404).json({ message: "Hand not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete hand" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
