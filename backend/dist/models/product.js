"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeAnOrder = exports.checkIfUserLikedProduct = exports.getInCartProducts = exports.deleteComment = exports.commentAboutProduct = exports.calcProductRating = exports.RateProduct = exports.AddToCart = exports.UnLikeProduct = exports.LikeProduct = exports.getTestimonials = exports.getTrendingProducts = exports.getProductById = exports.listProducts = void 0;
exports.activeSaleWhere = activeSaleWhere;
exports.formatProductRecord = formatProductRecord;
const prisma_1 = __importDefault(require("../db/prisma"));
function activeSaleWhere(now = new Date()) {
    return {
        status: "active",
        saleFrom: { lte: now },
        saleTo: { gte: now },
    };
}
function formatProductRecord(product, extra) {
    const activeSale = product.sales && product.sales.length > 0 ? product.sales[0] : null;
    const base = {
        id: product.id,
        title: product.title,
        description: product.description,
        image: product.image,
        color: product.color ?? [],
        size: product.size ?? [],
        price: product.price.toFixed(2),
        rating: product.rating.toString(),
        reviews: product.reviews ?? [],
        gender: product.gender,
        variants: product.variants ?? [],
        keyFeatures: product.keyFeatures ?? [],
        created_at: product.createdAt.toISOString(),
        updated_at: product.updatedAt.toISOString(),
        discount_type: activeSale ? activeSale.discountType : null,
        discount_value: activeSale ? activeSale.discountValue.toString() : null,
    };
    if (extra?.includeSaleDates) {
        base.sale_from = activeSale ? activeSale.saleFrom.toISOString() : null;
        base.sale_to = activeSale ? activeSale.saleTo.toISOString() : null;
    }
    if (extra?.isLiked !== undefined) {
        base.is_liked = extra.isLiked;
    }
    return base;
}
const listProducts = async (params) => {
    const { page, limit, fetchType, userId, genders, colors, sizes, minPrice, maxPrice, sortBy, order, search, } = params;
    const offset = (page - 1) * limit;
    const now = new Date();
    const andConditions = [];
    if (search) {
        andConditions.push({
            OR: [
                { title: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
            ],
        });
    }
    if (genders) {
        const genderList = (Array.isArray(genders) ? genders : [genders]).map((g) => String(g).trim());
        andConditions.push({
            OR: genderList.map((g) => ({
                gender: { equals: g, mode: "insensitive" },
            })),
        });
    }
    if (colors) {
        const colorList = (Array.isArray(colors) ? colors : [colors]).map((c) => String(c).trim());
        andConditions.push({
            color: { hasSome: colorList },
        });
    }
    if (sizes) {
        const sizeList = (Array.isArray(sizes) ? sizes : [sizes]).map((s) => String(s).trim());
        andConditions.push({
            size: { hasSome: sizeList },
        });
    }
    if (minPrice !== null && minPrice !== undefined && !Number.isNaN(minPrice)) {
        andConditions.push({ price: { gte: minPrice } });
    }
    if (maxPrice !== null && maxPrice !== undefined && !Number.isNaN(maxPrice)) {
        andConditions.push({ price: { lte: maxPrice } });
    }
    const where = andConditions.length > 0 ? { AND: andConditions } : {};
    const include = {
        sales: {
            where: activeSaleWhere(now),
            orderBy: { discountValue: "desc" },
            take: 1,
        },
        ...(userId
            ? {
                favourites: {
                    where: { userId },
                    select: { id: true },
                },
                comments: {
                    where: { userId },
                    select: { id: true, comment: true },
                },
            }
            : {}),
    };
    let orderBy = { id: order };
    if (sortBy === "new")
        orderBy = { createdAt: order };
    else if (sortBy === "top")
        orderBy = { rating: order };
    else if (sortBy === "popular")
        orderBy = { reviewsCount: order };
    let rows;
    let total;
    if (sortBy === "sale") {
        const allRows = await prisma_1.default.product.findMany({
            where,
            include,
        });
        total = allRows.length;
        allRows.sort((a, b) => {
            const aVal = a.sales && a.sales.length > 0 ? Number(a.sales[0].discountValue) : -1;
            const bVal = b.sales && b.sales.length > 0 ? Number(b.sales[0].discountValue) : -1;
            return order === "desc" ? bVal - aVal : aVal - bVal;
        });
        rows = allRows.slice(offset, offset + limit);
    }
    else {
        [rows, total] = await Promise.all([
            prisma_1.default.product.findMany({
                where,
                include,
                orderBy,
                skip: offset,
                take: limit,
            }),
            prisma_1.default.product.count({ where }),
        ]);
    }
    if (rows.length === 0) {
        return {
            page,
            limit,
            total: 0,
            totalPages: 1,
            data: [],
            hasMore: false,
        };
    }
    const totalPages = Math.ceil(total / limit);
    const data = rows.map((row) => {
        const formatted = formatProductRecord(row, {
            isLiked: userId ? (row.favourites?.length ?? 0) > 0 : undefined,
        });
        return {
            ...formatted,
            comments: userId
                ? (row.comments ?? []).map((c) => ({
                    id: c.id,
                    comment: c.comment,
                }))
                : [],
        };
    });
    return {
        page,
        limit,
        total,
        totalPages,
        data,
        hasMore: fetchType === "scroll" ? offset + limit < total : false,
    };
};
exports.listProducts = listProducts;
const getProductById = async (id, userId) => {
    const now = new Date();
    const product = await prisma_1.default.product.findUnique({
        where: { id },
        include: {
            sales: {
                where: activeSaleWhere(now),
                orderBy: { discountValue: "desc" },
                take: 1,
            },
            ...(userId
                ? {
                    favourites: {
                        where: { userId },
                        select: { id: true },
                    },
                    ratings: {
                        where: { userId },
                        select: { rating: true },
                        take: 1,
                    },
                    cartItems: {
                        where: { userId },
                        select: { size: true, color: true, quantity: true },
                    },
                    comments: {
                        where: { userId },
                        select: { id: true, comment: true },
                        orderBy: { createdAt: "desc" },
                    },
                }
                : {}),
        },
    });
    if (!product)
        return null;
    const pAny = product;
    const formatted = formatProductRecord(product, {
        includeSaleDates: true,
        isLiked: userId ? (pAny.favourites?.length ?? 0) > 0 : undefined,
    });
    return {
        ...formatted,
        ...(userId
            ? {
                ratedByUser: pAny.ratings && pAny.ratings.length > 0
                    ? pAny.ratings[0].rating
                    : null,
            }
            : {}),
        inCartProducts: userId ? pAny.cartItems ?? [] : [],
        comments: userId ? pAny.comments ?? [] : [],
    };
};
exports.getProductById = getProductById;
const getTrendingProducts = async () => {
    const rows = await prisma_1.default.trending.findMany({
        orderBy: { id: "asc" },
    });
    return rows.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        image: row.image,
        created_at: row.createdAt.toISOString(),
    }));
};
exports.getTrendingProducts = getTrendingProducts;
const getTestimonials = async () => {
    const rows = await prisma_1.default.testimonial.findMany({
        orderBy: { id: "asc" },
    });
    return rows.map((row) => ({
        id: row.id,
        name: row.name,
        image: row.image,
        text: row.text,
        likes: row.likes,
        postedAt: row.postedAt.toISOString(),
    }));
};
exports.getTestimonials = getTestimonials;
const LikeProduct = async (productId, userId) => {
    await prisma_1.default.favouriteProduct.upsert({
        where: {
            userId_productId: {
                userId,
                productId,
            },
        },
        update: {},
        create: {
            userId,
            productId,
        },
    });
};
exports.LikeProduct = LikeProduct;
const UnLikeProduct = async (productId, userId) => {
    await prisma_1.default.favouriteProduct.deleteMany({
        where: {
            productId,
            userId,
        },
    });
};
exports.UnLikeProduct = UnLikeProduct;
const AddToCart = async (productId, userId, quantity, size, color) => {
    if (!quantity || quantity <= 0) {
        await prisma_1.default.inCartProduct.deleteMany({
            where: {
                userId,
                productId,
                size,
                color,
            },
        });
        return;
    }
    await prisma_1.default.inCartProduct.upsert({
        where: {
            userId_productId_size_color: {
                userId,
                productId,
                size,
                color,
            },
        },
        update: {
            quantity,
        },
        create: {
            productId,
            userId,
            size,
            color,
            quantity,
        },
    });
};
exports.AddToCart = AddToCart;
const RateProduct = async (productId, userId, rating) => {
    const product = await prisma_1.default.product.findUnique({
        where: { id: productId },
        select: { id: true },
    });
    if (!product) {
        throw new Error("product not found");
    }
    await prisma_1.default.ratedProduct.upsert({
        where: {
            userId_productId: {
                userId,
                productId,
            },
        },
        update: {
            rating,
        },
        create: {
            productId,
            userId,
            rating,
        },
    });
};
exports.RateProduct = RateProduct;
const calcProductRating = async (productId) => {
    const agg = await prisma_1.default.ratedProduct.aggregate({
        where: { productId },
        _avg: { rating: true },
    });
    const avg = agg._avg.rating ?? 0;
    const rounded = Math.round(avg * 100) / 100;
    await prisma_1.default.product.update({
        where: { id: productId },
        data: { rating: rounded.toFixed(2) },
    });
};
exports.calcProductRating = calcProductRating;
const commentAboutProduct = async (productId, userId, comment) => {
    const product = await prisma_1.default.product.findUnique({
        where: { id: productId },
        select: { id: true },
    });
    if (!product)
        throw new Error("product not found");
    await prisma_1.default.productComment.create({
        data: {
            productId,
            userId,
            comment,
        },
    });
};
exports.commentAboutProduct = commentAboutProduct;
const deleteComment = async (commentId, userId) => {
    const res = await prisma_1.default.productComment.deleteMany({
        where: {
            id: commentId,
            userId,
        },
    });
    if (res.count === 0) {
        throw new Error("comment not found");
    }
};
exports.deleteComment = deleteComment;
const getInCartProducts = async (userId) => {
    const now = new Date();
    const cartRows = await prisma_1.default.inCartProduct.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
            product: {
                include: {
                    sales: {
                        where: activeSaleWhere(now),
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
    return cartRows.map((cp) => {
        const formattedProduct = formatProductRecord(cp.product, {
            includeSaleDates: true,
            isLiked: cp.product.favourites.length > 0,
        });
        return {
            ...formattedProduct,
            inCartId: cp.id,
            cartProductCreatedAt: cp.createdAt.toISOString(),
            quantity: cp.quantity,
            selectedSize: cp.size,
            selectedColor: cp.color,
        };
    });
};
exports.getInCartProducts = getInCartProducts;
const checkIfUserLikedProduct = async (id, userId) => {
    return prisma_1.default.favouriteProduct.findMany({
        where: {
            userId,
            productId: id,
        },
    });
};
exports.checkIfUserLikedProduct = checkIfUserLikedProduct;
const placeAnOrder = async (userId, name, phoneNumber, address, selectedMethod, cartItems) => {
    await prisma_1.default.$transaction(async (tx) => {
        for (const item of cartItems) {
            await tx.order.create({
                data: {
                    userId,
                    productId: Number(item.product.id),
                    size: String(item.size),
                    color: String(item.color),
                    quantity: Number(item.quantity),
                    orderDetail: {
                        create: {
                            name,
                            phoneNumber,
                            address,
                            paymentMethod: selectedMethod,
                        },
                    },
                },
            });
            if (item.id) {
                await tx.inCartProduct.deleteMany({
                    where: {
                        id: Number(item.id),
                        userId,
                    },
                });
            }
        }
    });
};
exports.placeAnOrder = placeAnOrder;
