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
        const userId = req.user?.userId;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const user = await UserModel.findUserById(userId);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        // Do not send password_hash
        const { password_hash, ...safe } = user;
        return res.json({ user: safe });
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
});
userRouter.get("/favourites", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const favourites = await UserModel.findFavourites(userId);
        return res.status(200).json({
            data: favourites.map((favourite) => ({
                ...favourite,
                color: favourite.color ? favourite.color.split(", ") : [],
                size: favourite.size ? favourite.size.split(", ") : [],
                is_liked: 1,
            })),
        });
    }
    catch (err) {
        if (res.status) {
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.get("/myComments", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        const commentsRows = await UserModel.findMyCommentsWithProducts(userId);
        const updatedComments = commentsRows.map((c) => {
            const { commentId, comment, commentCreatedAt, ...rest } = c;
            return {
                id: commentId,
                comment: comment,
                created_at: commentCreatedAt,
                product: rest,
            };
        });
        return res.status(200).json(updatedComments);
    }
    catch (err) {
        if (res.status) {
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.post("/contactMessage", auth_1.requireAuth, async (req, res) => {
    try {
        const { message } = req.body;
        const userId = req.user?.userId;
        if (!message)
            return res.status(400).json({ message: "Message is required" });
        await UserModel.SendMessage(message, userId);
        return res.status(200).json({ message: "Success" });
    }
    catch (err) {
        if (res.status) {
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.put("/update", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { name } = req.body;
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        if (!name)
            return res.status(400).json({ message: "Name is required" });
        await UserModel.updateUser(userId, name);
        const user = await UserModel.findUserById(userId);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        // Do not send password_hash
        const { password_hash, ...safe } = user;
        return res.json({ user: { ...safe, name: name } });
    }
    catch (err) {
        if (res.status) {
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.put("/comment/:id", auth_1.requireAuth, async (req, res) => {
    try {
        const commentId = parseInt(req.params.id) || req.body.id;
        const { comment } = req.body;
        const userId = req.user?.userId;
        if (!commentId || !userId || !comment) {
            return res.status(400).json({ message: "invalid request" });
        }
        await UserModel.updateComment(commentId, userId, comment);
        return res.status(200).json({ message: "success" });
    }
    catch (err) {
        if (res.status) {
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.delete("/favourite/:id", auth_1.requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const userId = req.user?.userId;
        if (!id)
            return res.status(400).json({ message: "Invalid request" });
        if (!userId)
            return res.status(401).json({ message: "Unauthorized" });
        await UserModel.deleteFavourite(id, userId);
        return res.status(200).json({ message: "Success" });
    }
    catch (err) {
        if (res.status) {
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
userRouter.delete("/onCartProduct/:id", auth_1.requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const userId = req.user?.userId;
        if (!id)
            return res.status(400).json({ message: "Invalid request" });
        const rows = await UserModel.checkIfUserHasProduct(id, userId);
        if (rows.length <= 0)
            return res.status(404).json({ message: "Product not found" });
        await UserModel.deleteOnCartProduct(id, userId);
        return res.status(200).json({ message: "Success" });
    }
    catch (err) {
        if (res.status) {
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
exports.default = userRouter;
