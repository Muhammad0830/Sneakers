"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const helper_1 = require("../middlewares/helper");
const auth_1 = require("../middlewares/auth");
const product_1 = require("../models/product");
const sneakersRouter = express_1.default.Router();
sneakersRouter.get("/", auth_1.optionalAuth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const offset = (page - 1) * limit;
        const fetchType = req.query.fetchType;
        const userId = req.user?.userId;
        const genders = req.query.gender; // can be string or array
        const colors = req.query.color;
        const sizes = req.query.size;
        const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
        const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
        const allowedSortFields = ["popular", "sale", "top", "new"];
        let sortBy = "p.id";
        if (allowedSortFields.includes(req.query.sortBy)) {
            if (req.query.sortBy === "new")
                sortBy = "p.created_at";
            else if (req.query.sortBy === "top")
                sortBy = "p.rating";
            else if (req.query.sortBy === "popular")
                sortBy = "JSON_LENGTH(p.reviews)";
            else if (req.query.sortBy === "sale")
                sortBy = "discount_value";
            else
                sortBy = "p.id";
        }
        const order = req.query.order === "desc" ? "DESC" : "ASC";
        const search = req.query.search?.trim();
        const whereClauses = [];
        const params = { limit, offset };
        if (search) {
            whereClauses.push(`(p.title LIKE :search OR p.description LIKE :search)`);
            params.search = `%${search}%`;
        }
        if (genders) {
            if (Array.isArray(genders)) {
                whereClauses.push(`p.gender IN (:genders)`);
                params.genders = genders;
            }
            else {
                whereClauses.push(`p.gender = :gender`);
                params.gender = genders;
            }
        }
        if (colors) {
            if (Array.isArray(colors)) {
                const colorConditions = colors.map((c, i) => `FIND_IN_SET(:color${i}, REPLACE(p.color, ' ', ''))`);
                whereClauses.push(`(${colorConditions.join(" OR ")})`);
                // Add parameters
                colors.forEach((c, i) => {
                    params[`color${i}`] = c;
                });
            }
            else {
                whereClauses.push(`FIND_IN_SET(:color, REPLACE(p.color, ' ', ''))`);
                params.color = colors;
            }
        }
        if (sizes) {
            if (Array.isArray(sizes)) {
                const sizeConditions = sizes.map((s, i) => `FIND_IN_SET(:size${i}, REPLACE(p.size, ' ', ''))`);
                whereClauses.push(`(${sizeConditions.join(" OR ")})`);
                sizes.forEach((s, i) => {
                    params[`size${i}`] = s;
                });
            }
            else {
                whereClauses.push(`FIND_IN_SET(:size, REPLACE(p.size, ' ', ''))`);
                params.size = sizes;
            }
        }
        if (minPrice !== null && !Number.isNaN(minPrice)) {
            whereClauses.push(`p.price >= :minPrice`);
            params.minPrice = minPrice;
        }
        if (maxPrice !== null && !Number.isNaN(maxPrice)) {
            whereClauses.push(`p.price <= :maxPrice`);
            params.maxPrice = maxPrice;
        }
        const whereSQL = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";
        let data;
        if (!userId) {
            data = await (0, helper_1.query)(`SELECT p.*,
        COALESCE(s.discount_type, NULL) AS discount_type, COALESCE(s.discount_value, NULL) AS discount_value 
        FROM products as p LEFT JOIN on_sale as s ON p.id = s.product_id 
        AND NOW() BETWEEN s.sale_from AND s.sale_to AND s.status = 'active'
        ${whereSQL} ORDER BY ${sortBy} ${order} LIMIT :limit OFFSET :offset`, params);
        }
        else {
            params.userId = userId;
            data = await (0, helper_1.query)(`SELECT p.*,
        MAX(CASE WHEN f.id IS NOT NULL THEN 1 ELSE 0 END) AS is_liked,
        COALESCE(JSON_ARRAYAGG(JSON_OBJECT('comment', pc.comment)), JSON_ARRAY()) AS comments,
        MAX(s.discount_type) AS discount_type, MAX(s.discount_value) AS discount_value
        FROM products as p LEFT JOIN on_sale as s ON p.id = s.product_id 
        AND NOW() BETWEEN s.sale_from AND s.sale_to AND s.status = 'active'
        LEFT JOIN favouriteProducts f ON p.id = f.productId AND f.userId = :userId
        LEFT JOIN productComments pc ON p.id = pc.productId AND pc.userId = :userId
        ${whereSQL} GROUP BY p.id ORDER BY ${sortBy} ${order} LIMIT :limit OFFSET :offset`, params);
        }
        if (data.length === 0) {
            return res
                .status(200)
                .json({ page, limit, total: 0, totalPages: 1, data: [], hasMore: false });
        }
        const totalResult = await (0, helper_1.query)(`SELECT COUNT(*) as count FROM products as p ${whereSQL}`, params);
        const total = totalResult[0].count;
        const totalPages = Math.ceil(total / limit);
        res.status(200).json({
            page,
            limit,
            total,
            totalPages,
            data: data.map((item) => {
                const rawComments = Array.isArray(item.comments) ? item.comments : [];
                const validComments = userId
                    ? rawComments.filter((c) => c && c.comment !== null)
                    : [];
                return {
                    ...item,
                    color: item.color ? item.color.split(", ") : [],
                    size: item.size ? item.size.split(", ") : [],
                    comments: validComments,
                };
            }),
            hasMore: fetchType === "scroll" ? offset + limit < total : false,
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
sneakersRouter.get("/product/:id", auth_1.optionalAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ message: "invalid product id" });
        }
        const userId = req.user?.userId ?? null;
        let data;
        let inCartProducts;
        let comments;
        if (!userId) {
            data = await (0, helper_1.query)(`SELECT p.*,
            COALESCE(s.discount_type, NULL) AS discount_type, COALESCE(s.discount_value, NULL) AS discount_value, COALESCE(s.sale_to, null) as sale_to, COALESCE(s.sale_from, null) as sale_from 
            FROM products as p
            LEFT JOIN on_sale as s ON p.id = s.product_id
            AND NOW() BETWEEN s.sale_from AND s.sale_to AND s.status = 'active'
            WHERE p.id = :id`, {
                id,
            });
        }
        else {
            data = await (0, helper_1.query)(`SELECT p.*,
            case when f.id is not null then 1 else 0 end as is_liked,
            COALESCE(s.discount_type, NULL) as discount_type, COALESCE(s.discount_value, NULL) as discount_value, COALESCE(s.sale_to, null) as sale_to, COALESCE(s.sale_from, null) as sale_from,
            rp.rating as ratedByUser
            FROM products as p
            LEFT JOIN on_sale as s ON p.id = s.product_id
            AND NOW() BETWEEN s.sale_from AND s.sale_to AND s.status = 'active'
            left join favouriteProducts f on p.id = f.productId and f.userId = :userId
            left join ratedProducts rp on p.id = rp.productId and rp.userId = :userId
            WHERE p.id = :id`, {
                id,
                userId,
            });
            inCartProducts = await (0, helper_1.query)(`SELECT size, color, quantity FROM inCartProducts WHERE productId = :productId and userId = :userId`, {
                productId: id,
                userId,
            });
            comments = await (0, helper_1.query)(`SELECT id, comment FROM productComments WHERE productId = :productId AND userId = :userId`, {
                productId: id,
                userId,
            });
        }
        if (data.length <= 0) {
            return res.status(404).json({ message: "no data found" });
        }
        const finalColors = data[0].color ? data[0].color.split(", ") : [];
        const finalSizes = data[0].size ? data[0].size.split(", ") : [];
        res.status(200).json({
            ...data[0],
            color: finalColors,
            size: finalSizes,
            inCartProducts: inCartProducts ?? [],
            comments: comments ?? [],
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
sneakersRouter.get("/trending", async (req, res) => {
    try {
        const data = await (0, helper_1.query)("SELECT * FROM trending");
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
sneakersRouter.get("/testimonials", async (req, res) => {
    try {
        const data = await (0, helper_1.query)("SELECT * FROM testimonials");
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
        const userId = req.user?.userId;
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
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
sneakersRouter.post("/product/like", auth_1.requireAuth, async (req, res) => {
    try {
        const { id } = req.body;
        const userId = req.user?.userId;
        if (!id) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.LikeProduct)(id, userId);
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
sneakersRouter.post("/product/unlike", auth_1.requireAuth, async (req, res) => {
    try {
        const { id } = req.body;
        const userId = req.user?.userId;
        if (!id) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.UnLikeProduct)(id, userId);
        res.status(200).json({ message: "success" });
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
sneakersRouter.post("/product/likeUnlike", auth_1.requireAuth, async (req, res) => {
    try {
        const { id } = req.body;
        const userId = req.user?.userId;
        if (!id) {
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
            res.status(500).json({ message: err.message });
        }
        else {
            throw new Error(err.message);
        }
    }
});
sneakersRouter.post("/product/addtocart", auth_1.requireAuth, async (req, res) => {
    try {
        const { id: productId, quantity, size, color } = req.body;
        const userId = req.user?.userId;
        if (!productId || !size || !color) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.AddToCart)(productId, userId, quantity, size, color);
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
sneakersRouter.post("/product/rate", auth_1.requireAuth, async (req, res) => {
    try {
        const { id, rating } = req.body;
        const userId = req.user?.userId;
        const numericRating = Number(rating);
        if (!id || !userId || !numericRating || numericRating < 1 || numericRating > 5) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.RateProduct)(id, userId, numericRating);
        await (0, product_1.calcProductRating)(id);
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
sneakersRouter.post("/product/comment", auth_1.requireAuth, async (req, res) => {
    try {
        const { id, comment } = req.body;
        const userId = req.user?.userId;
        if (!id || !userId || !comment || !String(comment).trim()) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.commentAboutProduct)(id, userId, String(comment).trim());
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
sneakersRouter.post("/placeOrder", auth_1.requireAuth, async (req, res) => {
    try {
        const { name, phoneNumber, address, selectedMethod, cardholderName, cardNumber, expiryDate, cvv, cartItems, } = req.body;
        if (!name ||
            !phoneNumber ||
            !address ||
            !selectedMethod ||
            !cardholderName ||
            !cardNumber ||
            !expiryDate ||
            !cvv ||
            !Array.isArray(cartItems) ||
            cartItems.length === 0) {
            return res.status(400).json({ message: "invalid request" });
        }
        const userId = req.user?.userId;
        await (0, product_1.placeAnOrder)(userId, name, phoneNumber, address, selectedMethod, cardholderName, cardNumber, expiryDate, cvv, cartItems);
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
sneakersRouter.delete("/product/comment/:id", auth_1.requireAuth, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const userId = req.user?.userId;
        if (!id || !userId) {
            return res.status(400).json({ message: "invalid request" });
        }
        await (0, product_1.deleteComment)(id, userId);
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
exports.default = sneakersRouter;
