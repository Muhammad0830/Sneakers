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
exports.findMyCommentsWithProducts = findMyCommentsWithProducts;
exports.updateComment = updateComment;
exports.deleteOnCartProduct = deleteOnCartProduct;
exports.checkIfUserHasProduct = checkIfUserHasProduct;
exports.SendMessage = SendMessage;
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
async function findMyCommentsWithProducts(userId) {
    const now = new Date();
    const comments = await prisma_1.default.productComment.findMany({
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
                    favourites: {
                        where: { userId },
                        select: { id: true },
                    },
                },
            },
        },
    });
    return comments.map((pc) => {
        const formatted = (0, product_1.formatProductRecord)(pc.product, {
            includeSaleDates: true,
            isLiked: pc.product.favourites.length > 0,
        });
        return {
            ...formatted,
            commentId: pc.id,
            comment: pc.comment,
            commentCreatedAt: pc.createdAt.toISOString(),
        };
    });
}
async function updateComment(commentId, userId, comment) {
    const res = await prisma_1.default.productComment.updateMany({
        where: {
            id: commentId,
            userId,
        },
        data: {
            comment,
        },
    });
    if (res.count === 0) {
        throw new Error("comment not found");
    }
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
