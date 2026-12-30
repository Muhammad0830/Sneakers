"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middlewares/auth");
const UserModel = __importStar(require("../models/user"));
const userRouter = express_1.default.Router();
userRouter.get("/me", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const user = await UserModel.findUserById(userId);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        return res.json({ user });
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
});
userRouter.get("/orders", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const orders = await UserModel.findUserOrders(userId);
        return res.status(200).json(orders);
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
});
userRouter.get("/favourites", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const favourites = await UserModel.findFavourites(userId);
        return res.status(200).json({
            data: favourites.map((favourite) => ({
                ...favourite,
                color: Array.isArray(favourite.color) ? favourite.color : [],
                size: Array.isArray(favourite.size) ? favourite.size : [],
                is_liked: true,
            })),
        });
    }
    catch (err) {
        if (res.status) {
            return res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.get("/myReviews", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const reviewRows = await UserModel.findMyReviewsWithProducts(userId);
        const formattedReviews = reviewRows.map((r) => {
            const { reviewId, reviewText, userRating, reviewCreatedAt, reviewUpdatedAt, ...rest } = r;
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
    }
    catch (err) {
        if (res.status) {
            return res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.post("/contactMessage", auth_1.requireAuth, async (req, res) => {
    try {
        const { message } = req.body;
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        if (!message || !String(message).trim())
            return res.status(400).json({ message: "Message is required" });
        await UserModel.SendMessage(String(message).trim(), userId);
        return res.status(200).json({ message: "Success" });
    }
    catch (err) {
        if (res.status) {
            return res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.put("/update", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = req.user?.userId ? String(req.user.userId) : null;
        const { name } = req.body;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        if (!name || !String(name).trim())
            return res.status(400).json({ message: "Name is required" });
        const cleanName = String(name).trim();
        await UserModel.updateUser(userId, cleanName);
        const user = await UserModel.findUserById(userId);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        return res.json({ user: { ...user, name: cleanName } });
    }
    catch (err) {
        if (res.status) {
            return res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.put("/review/:id", auth_1.requireAuth, async (req, res) => {
    try {
        const reviewId = parseInt(req.params.id) || Number(req.body.id);
        const reviewText = typeof req.body.review === "string" ? req.body.review.trim() : "";
        const hasRating = req.body.rating !== undefined && req.body.rating !== null;
        const numericRating = hasRating ? Number(req.body.rating) : undefined;
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!reviewId || Number.isNaN(reviewId) || !userId || !reviewText) {
            return res.status(400).json({ message: "invalid request" });
        }
        if (numericRating !== undefined &&
            (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5)) {
            return res
                .status(400)
                .json({ message: "Rating must be between 1 and 5." });
        }
        await UserModel.updateReview(reviewId, userId, reviewText, numericRating);
        return res.status(200).json({ message: "success" });
    }
    catch (err) {
        if (res.status) {
            return res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.delete("/favourite/:id", auth_1.requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!id || Number.isNaN(id))
            return res.status(400).json({ message: "Invalid request" });
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        await UserModel.deleteFavourite(id, userId);
        return res.status(200).json({ message: "Success" });
    }
    catch (err) {
        if (res.status) {
            return res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.delete("/onCartProduct/:id", auth_1.requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!id || Number.isNaN(id))
            return res.status(400).json({ message: "Invalid request" });
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const rows = await UserModel.checkIfUserHasProduct(id, userId);
        if (rows.length <= 0)
            return res.status(404).json({ message: "Product not found" });
        await UserModel.deleteOnCartProduct(id, userId);
        return res.status(200).json({ message: "Success" });
    }
    catch (err) {
        if (res.status) {
            return res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
exports.default = userRouter;
