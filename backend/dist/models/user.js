"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureUserProfile = ensureUserProfile;
exports.findUserById = findUserById;
exports.updateUser = updateUser;
exports.findFavourites = findFavourites;
exports.deleteFavourite = deleteFavourite;
exports.findMyReviewsWithProducts = findMyReviewsWithProducts;
exports.updateReview = updateReview;
exports.deleteOnCartProduct = deleteOnCartProduct;
exports.checkIfUserHasProduct = checkIfUserHasProduct;
exports.SendMessage = SendMessage;
exports.findUserOrders = findUserOrders;
const prisma_1 = __importDefault(require("../db/prisma"));
const product_1 = require("./product");
async function ensureUserProfile(id, email, initialName) {
    const existing = await prisma_1.default.user.findUnique({
        where: { id },
        select: { id: true, email: true },
    });
    if (!existing) {
        const resolvedEmail = email || `${id}@supabase.local`;
        return prisma_1.default.user.upsert({
            where: { id },
            update: email ? { email } : {},
            create: {
                id,
                email: resolvedEmail,
                name: initialName ?? null,
            },
        });
    }
    if (email && existing.email !== email) {
        return prisma_1.default.user.update({
            where: { id },
            data: { email },
        });
    }
    return existing;
}
async function findUserById(id) {
    const user = await prisma_1.default.user.findUnique({
        where: { id },
    });
    if (!user)
        return null;
    return {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.createdAt.toISOString(),
        updated_at: user.updatedAt.toISOString(),
    };
}
async function updateUser(id, name) {
    await prisma_1.default.user.update({
        where: { id },
        data: { name },
    });
}
async function findFavourites(userId) {
    const now = new Date();
    const favs = await prisma_1.default.favouriteProduct.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
            product: {
                include: {
                    sales: {
                        where: (0, product_1.activeSaleWhere)(now),
                        orderBy: { discountValue: "desc" },
                        take: 1,
                    },
                },
            },
        },
    });
    return favs.map((fp) => {
        const formatted = (0, product_1.formatProductRecord)(fp.product, {
            includeSaleDates: true,
            isLiked: true,
        });
        return {
            ...formatted,
            created_at: fp.createdAt.toISOString(),
        };
    });
}
async function deleteFavourite(productId, userId) {
    await prisma_1.default.favouriteProduct.deleteMany({
        where: {
            userId,
            productId,
        },
    });
}
async function findMyReviewsWithProducts(userId) {
    const now = new Date();
    const reviews = await prisma_1.default.productReview.findMany({
        where: {
            userId,
            review: { not: null },
            NOT: { review: "" },
        },
        orderBy: { updatedAt: "desc" },
        include: {
            product: {
                include: {
                    sales: {
                        where: (0, product_1.activeSaleWhere)(now),
                        orderBy: { discountValue: "desc" },
                        take: 1,
                    },
                    favourites: {
                        where: { userId },
                        select: { id: true },
                    },
                },
            },
        },
    });
    return reviews.map((pr) => {
        const formatted = (0, product_1.formatProductRecord)(pr.product, {
            includeSaleDates: true,
            isLiked: pr.product.favourites.length > 0,
        });
        return {
            ...formatted,
            reviewId: pr.id,
            reviewText: pr.review,
            userRating: pr.rating,
            reviewCreatedAt: pr.createdAt.toISOString(),
            reviewUpdatedAt: pr.updatedAt.toISOString(),
        };
    });
}
async function updateReview(reviewId, userId, review, rating) {
    const existing = await prisma_1.default.productReview.findFirst({
        where: {
            id: reviewId,
            userId,
        },
        select: { id: true, productId: true },
    });
    if (!existing) {
        throw new Error("review not found");
    }
    await prisma_1.default.$transaction(async (tx) => {
        await tx.productReview.update({
            where: { id: existing.id },
            data: {
                review,
                ...(rating !== undefined ? { rating } : {}),
            },
        });
        await (0, product_1.recalculateProductStats)(tx, existing.productId);
    });
}
async function deleteOnCartProduct(id, userId) {
    await prisma_1.default.inCartProduct.deleteMany({
        where: {
            userId,
            id,
        },
    });
}
async function checkIfUserHasProduct(id, userId) {
    return prisma_1.default.inCartProduct.findMany({
        where: {
            id,
            userId,
        },
    });
}
async function SendMessage(message, userId) {
    await prisma_1.default.submittedMessage.create({
        data: {
            userId,
            message,
        },
    });
}
async function findUserOrders(userId) {
    const now = new Date();
    const orders = await prisma_1.default.order.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
            orderDetail: true,
            product: {
                include: {
                    sales: {
                        where: (0, product_1.activeSaleWhere)(now),
                        orderBy: { discountValue: "desc" },
                        take: 1,
                    },
                },
            },
        },
    });
    return orders.map((o) => ({
        id: o.id,
        size: o.size,
        color: o.color,
        quantity: o.quantity,
        created_at: o.createdAt.toISOString(),
        product: (0, product_1.formatProductRecord)(o.product, { includeSaleDates: true }),
        orderDetail: o.orderDetail
            ? {
                name: o.orderDetail.name,
                phoneNumber: o.orderDetail.phoneNumber,
                address: o.orderDetail.address,
                paymentMethod: o.orderDetail.paymentMethod,
            }
            : null,
    }));
}
