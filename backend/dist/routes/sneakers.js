"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middlewares/auth");
const product_1 = require("../models/product");
const sneakersRouter = express_1.default.Router();
sneakersRouter.get("/", auth_1.optionalAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const fetchType = req.query.fetchType;
        const userId = req.user?.userId ? String(req.user.userId) : null;
        const genders = req.query.gender;
        const colors = req.query.color;
        const sizes = req.query.size;
        const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
        const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
        const sortBy = req.query.sortBy;
        const order = req.query.order === "desc" ? "desc" : "asc";
        const search = req.query.search?.trim();
        const result = await (0, product_1.listProducts)({
            page,
            limit,
            fetchType,
            userId,
            genders,
            colors,
            sizes,
            minPrice,
            maxPrice,
            sortBy,
            order,
            search,
        });
        return res.status(200).json(result);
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
sneakersRouter.get("/product/:id", auth_1.optionalAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: "invalid product id" });
        }
        const userId = req.user?.userId ? String(req.user.userId) : null;
        const product = await (0, product_1.getProductById)(id, userId);
        if (!product) {
            return res.status(404).json({ message: "no data found" });
        }
        return res.status(200).json(product);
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
sneakersRouter.get("/filters", async (_req, res) => {
    try {
        const metadata = await (0, product_1.getProductFiltersMetadata)();
        return res.status(200).json(metadata);
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
});
sneakersRouter.get("/trending", async (_req, res) => {
    try {
        const data = await (0, product_1.getTrendingProducts)();
        if (data.length <= 0) {
            return res.status(404).json({ message: "no data found" });
        }
        return res.status(200).json(data);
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
sneakersRouter.get("/testimonials", async (_req, res) => {
    try {
        const data = await (0, product_1.getTestimonials)();
        if (data.length <= 0) {
            return res.status(404).json({ message: "no data found" });
        }
        return res.status(200).json(data);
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
sneakersRouter.get("/products/cart", auth_1.requireAuth, async (req, res) => {
    try {
        const userId = String(req.user?.userId);
        const data = await (0, product_1.getInCartProducts)(userId);
        const updatedData = data.map((item) => {
            const { inCartId, cartProductCreatedAt, quantity, selectedSize, selectedColor, ...rest } = item;
            return {
                id: inCartId,
                createdAt: cartProductCreatedAt,
                quantity,
                size: selectedSize,
                color: selectedColor,
                product: rest,
            };
        });
        return res.status(200).json(updatedData);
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
sneakersRouter.post("/product/like", auth_1.requireAuth, async (req, res) => {
    try {
        const id = Number(req.body.id);
        const userId = String(req.user?.userId);
        if (!id || Number.isNaN(id)) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.LikeProduct)(id, userId);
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
sneakersRouter.post("/product/unlike", auth_1.requireAuth, async (req, res) => {
    try {
        const id = Number(req.body.id);
        const userId = String(req.user?.userId);
        if (!id || Number.isNaN(id)) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.UnLikeProduct)(id, userId);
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
sneakersRouter.post("/product/likeUnlike", auth_1.requireAuth, async (req, res) => {
    try {
        const id = Number(req.body.id);
        const userId = String(req.user?.userId);
        if (!id || Number.isNaN(id)) {
            return res.status(400).json({ message: "invalid request" });
        }
        const rows = await (0, product_1.checkIfUserLikedProduct)(id, userId);
        if (rows.length > 0) {
            await (0, product_1.UnLikeProduct)(id, userId);
        }
        else {
            await (0, product_1.LikeProduct)(id, userId);
        }
        return res
            .status(200)
            .json({ message: rows.length > 0 ? "unliked" : "liked" });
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
sneakersRouter.post("/product/addtocart", auth_1.requireAuth, async (req, res) => {
    try {
        const productId = Number(req.body.id);
        const { quantity, size, color } = req.body;
        const userId = String(req.user?.userId);
        if (!productId || Number.isNaN(productId) || !size || !color) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.AddToCart)(productId, userId, Number(quantity) || 0, String(size), String(color));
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
sneakersRouter.post("/product/rate", auth_1.requireAuth, async (req, res) => {
    try {
        const id = Number(req.body.id);
        const userId = req.user?.userId ? String(req.user.userId) : null;
        const numericRating = Number(req.body.rating);
        if (!id ||
            Number.isNaN(id) ||
            !userId ||
            !numericRating ||
            numericRating < 1 ||
            numericRating > 5) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.RateProduct)(id, userId, numericRating);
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
sneakersRouter.post("/product/review", auth_1.requireAuth, async (req, res) => {
    try {
        const id = Number(req.body.id);
        const reviewText = typeof req.body.review === "string" ? req.body.review.trim() : "";
        const numericRating = Number(req.body.rating);
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!id || Number.isNaN(id) || !userId) {
            return res.status(400).json({ message: "invalid request" });
        }
        if (!reviewText) {
            return res
                .status(400)
                .json({ message: "Please write your review text." });
        }
        if (!numericRating || numericRating < 1 || numericRating > 5) {
            return res
                .status(400)
                .json({ message: "Please select a rating between 1 and 5 stars." });
        }
        const saved = await (0, product_1.upsertProductReview)(id, userId, reviewText, numericRating);
        return res.status(200).json({ message: "success", review: saved });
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
sneakersRouter.post("/placeOrder", auth_1.requireAuth, async (req, res) => {
    try {
        const { name, phoneNumber, address, selectedMethod, cartItems } = req.body;
        if (!name ||
            !phoneNumber ||
            !address ||
            !selectedMethod ||
            !Array.isArray(cartItems) ||
            cartItems.length === 0) {
            return res.status(400).json({ message: "invalid request" });
        }
        const userId = String(req.user?.userId);
        await (0, product_1.placeAnOrder)(userId, String(name), String(phoneNumber), String(address), String(selectedMethod), cartItems);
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
sneakersRouter.delete("/product/review/:id", auth_1.requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const userId = req.user?.userId ? String(req.user.userId) : null;
        if (!id || Number.isNaN(id) || !userId) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.deleteReview)(id, userId);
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
exports.default = sneakersRouter;
