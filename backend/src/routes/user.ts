import express from "express";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import * as UserModel from "../models/user";

const userRouter = express.Router();

userRouter.get(
  "/me",
  requireAuth as any,
  async (req: AuthRequest, res: any) => {
    try {
      const userId = req.user?.userId ? String(req.user.userId) : null;
      if (!userId) return res.status(401).json({ message: "Unauthorized" });
      const user = await UserModel.findUserById(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      return res.json({ user });
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }
);

userRouter.get(
  "/orders",
  requireAuth as any,
  async (req: AuthRequest, res: any) => {
    try {
      const userId = req.user?.userId ? String(req.user.userId) : null;
      if (!userId) return res.status(401).json({ message: "Unauthorized" });
      const orders = await UserModel.findUserOrders(userId);
      return res.status(200).json(orders);
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }
);

userRouter.get(
  "/favourites",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const userId = req.user?.userId ? String(req.user.userId) : null;

      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const favourites = await UserModel.findFavourites(userId);

      return res.status(200).json({
        data: favourites.map((favourite) => ({
          ...favourite,
          color: Array.isArray(favourite.color) ? favourite.color : [],
          size: Array.isArray(favourite.size) ? favourite.size : [],
          is_liked: true,
        })),
      });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

userRouter.get(
  "/myReviews",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const userId = req.user?.userId ? String(req.user.userId) : null;

      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const reviewRows = await UserModel.findMyReviewsWithProducts(userId);

      const formattedReviews = reviewRows.map((r) => {
        const {
          reviewId,
          reviewText,
          userRating,
          reviewCreatedAt,
          reviewUpdatedAt,
          ...rest
        } = r;
        return {
          id: reviewId,
          review: reviewText,
          rating: userRating,
          created_at: reviewCreatedAt,
          updated_at: reviewUpdatedAt,
          product: rest,
        };
      });

      return res.status(200).json(formattedReviews);
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

userRouter.post(
  "/contactMessage",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const { message } = req.body;
      const userId = req.user?.userId ? String(req.user.userId) : null;

      if (!userId) return res.status(401).json({ message: "Unauthorized" });
      if (!message || !String(message).trim())
        return res.status(400).json({ message: "Message is required" });

      await UserModel.SendMessage(String(message).trim(), userId);

      return res.status(200).json({ message: "Success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

userRouter.put(
  "/update",
  requireAuth as any,
  async (req: AuthRequest, res: any) => {
    try {
      const userId = req.user?.userId ? String(req.user.userId) : null;
      const { name } = req.body;

      if (!userId) return res.status(401).json({ message: "Unauthorized" });
      if (!name || !String(name).trim())
        return res.status(400).json({ message: "Name is required" });

      const cleanName = String(name).trim();
      await UserModel.updateUser(userId, cleanName);

      const user = await UserModel.findUserById(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      return res.json({ user: { ...user, name: cleanName } });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

userRouter.put(
  "/review/:id",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const reviewId = parseInt(req.params.id as string) || Number(req.body.id);
      const reviewText =
        typeof req.body.review === "string" ? req.body.review.trim() : "";
      const hasRating =
        req.body.rating !== undefined && req.body.rating !== null;
      const numericRating = hasRating ? Number(req.body.rating) : undefined;
      const userId = req.user?.userId ? String(req.user.userId) : null;

      if (!reviewId || Number.isNaN(reviewId) || !userId || !reviewText) {
        return res.status(400).json({ message: "invalid request" });
      }
      if (
        numericRating !== undefined &&
        (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5)
      ) {
        return res
          .status(400)
          .json({ message: "Rating must be between 1 and 5." });
      }

      await UserModel.updateReview(reviewId, userId, reviewText, numericRating);

      return res.status(200).json({ message: "success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

userRouter.delete(
  "/favourite/:id",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id as string);
      const userId = req.user?.userId ? String(req.user.userId) : null;

      if (!id || Number.isNaN(id))
        return res.status(400).json({ message: "Invalid request" });
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      await UserModel.deleteFavourite(id, userId);

      return res.status(200).json({ message: "Success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

userRouter.delete(
  "/onCartProduct/:id",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id as string);
      const userId = req.user?.userId ? String(req.user.userId) : null;

      if (!id || Number.isNaN(id))
        return res.status(400).json({ message: "Invalid request" });
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const rows = await UserModel.checkIfUserHasProduct(id, userId);
      if (rows.length <= 0)
        return res.status(404).json({ message: "Product not found" });

      await UserModel.deleteOnCartProduct(id, userId);

      return res.status(200).json({ message: "Success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

export default userRouter;
