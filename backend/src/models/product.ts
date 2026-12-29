import { Prisma, Product as PrismaProduct, OnSale } from "@prisma/client";
import prisma from "../db/prisma";

export function activeSaleWhere(now = new Date()): Prisma.OnSaleWhereInput {
  return {
    status: "active",
    saleFrom: { lte: now },
    saleTo: { gte: now },
  };
}

export interface FormattedProduct {
  id: number;
  title: string;
  description: string | null;
  image: string | null;
  color: string[];
  size: string[];
  price: string;
  rating: string;
  reviews: string[];
  gender: string | null;
  variants: string[];
  keyFeatures: string[];
  created_at: string;
  updated_at: string;
  discount_type: string | null;
  discount_value: string | null;
  sale_from?: string | null;
  sale_to?: string | null;
  is_liked?: boolean;
}

export function formatProductRecord(
  product: PrismaProduct & {
    sales?: OnSale[];
  },
  extra?: {
    isLiked?: boolean;
    includeSaleDates?: boolean;
  }
): FormattedProduct {
  const activeSale =
    product.sales && product.sales.length > 0 ? product.sales[0] : null;

  const base: FormattedProduct = {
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

export interface ListProductsParams {
  page: number;
  limit: number;
  fetchType?: string;
  userId?: string | null;
  genders?: string | string[];
  colors?: string | string[];
  sizes?: string | string[];
  minPrice?: number | null;
  maxPrice?: number | null;
  sortBy?: string;
  order: "asc" | "desc";
  search?: string;
}

export const listProducts = async (params: ListProductsParams) => {
  const {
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
  } = params;

  const offset = (page - 1) * limit;
  const now = new Date();
  const andConditions: Prisma.ProductWhereInput[] = [];

  if (search) {
    andConditions.push({
      OR: [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ],
    });
  }

  if (genders) {
    const genderList = (Array.isArray(genders) ? genders : [genders]).map((g) =>
      String(g).trim()
    );
    andConditions.push({
      OR: genderList.map((g) => ({
        gender: { equals: g, mode: "insensitive" },
      })),
    });
  }

  if (colors) {
    const colorList = (Array.isArray(colors) ? colors : [colors]).map((c) =>
      String(c).trim()
    );
    andConditions.push({
      color: { hasSome: colorList },
    });
  }

  if (sizes) {
    const sizeList = (Array.isArray(sizes) ? sizes : [sizes]).map((s) =>
      String(s).trim()
    );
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

  const where: Prisma.ProductWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const include: Prisma.ProductInclude = {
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

  let orderBy: Prisma.ProductOrderByWithRelationInput = { id: order };
  if (sortBy === "new") orderBy = { createdAt: order };
  else if (sortBy === "top") orderBy = { rating: order };
  else if (sortBy === "popular") orderBy = { reviewsCount: order };

  let rows: any[];
  let total: number;

  if (sortBy === "sale") {
    const allRows = await prisma.product.findMany({
      where,
      include,
    });
    total = allRows.length;
    allRows.sort((a, b) => {
      const aVal =
        a.sales && a.sales.length > 0 ? Number(a.sales[0].discountValue) : -1;
      const bVal =
        b.sales && b.sales.length > 0 ? Number(b.sales[0].discountValue) : -1;
      return order === "desc" ? bVal - aVal : aVal - bVal;
    });
    rows = allRows.slice(offset, offset + limit);
  } else {
    [rows, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include,
        orderBy,
        skip: offset,
        take: limit,
      }),
      prisma.product.count({ where }),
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
        ? (row.comments ?? []).map((c: { id: number; comment: string }) => ({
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

export const getProductById = async (id: number, userId?: string | null) => {
  const now = new Date();
  const product = await prisma.product.findUnique({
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

  if (!product) return null;

  const pAny = product as any;
  const formatted = formatProductRecord(product, {
    includeSaleDates: true,
    isLiked: userId ? (pAny.favourites?.length ?? 0) > 0 : undefined,
  });

  return {
    ...formatted,
    ...(userId
      ? {
          ratedByUser:
            pAny.ratings && pAny.ratings.length > 0
              ? pAny.ratings[0].rating
              : null,
        }
      : {}),
    inCartProducts: userId ? pAny.cartItems ?? [] : [],
    comments: userId ? pAny.comments ?? [] : [],
  };
};

export const getTrendingProducts = async () => {
  const rows = await prisma.trending.findMany({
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

export const getTestimonials = async () => {
  const rows = await prisma.testimonial.findMany({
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

export const LikeProduct = async (productId: number, userId: string) => {
  await prisma.favouriteProduct.upsert({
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

export const UnLikeProduct = async (productId: number, userId: string) => {
  await prisma.favouriteProduct.deleteMany({
    where: {
      productId,
      userId,
    },
  });
};

export const AddToCart = async (
  productId: number,
  userId: string,
  quantity: number,
  size: string,
  color: string
) => {
  if (!quantity || quantity <= 0) {
    await prisma.inCartProduct.deleteMany({
      where: {
        userId,
        productId,
        size,
        color,
      },
    });
    return;
  }

  await prisma.inCartProduct.upsert({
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

export const RateProduct = async (
  productId: number,
  userId: string,
  rating: number
) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });

  if (!product) {
    throw new Error("product not found");
  }

  await prisma.ratedProduct.upsert({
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

export const calcProductRating = async (productId: number) => {
  const agg = await prisma.ratedProduct.aggregate({
    where: { productId },
    _avg: { rating: true },
  });

  const avg = agg._avg.rating ?? 0;
  const rounded = Math.round(avg * 100) / 100;

  await prisma.product.update({
    where: { id: productId },
    data: { rating: rounded.toFixed(2) },
  });
};

export const commentAboutProduct = async (
  productId: number,
  userId: string,
  comment: string
) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });

  if (!product) throw new Error("product not found");

  await prisma.productComment.create({
    data: {
      productId,
      userId,
      comment,
    },
  });
};

export const deleteComment = async (commentId: number, userId: string) => {
  const res = await prisma.productComment.deleteMany({
    where: {
      id: commentId,
      userId,
    },
  });

  if (res.count === 0) {
    throw new Error("comment not found");
  }
};

export const getInCartProducts = async (userId: string) => {
  const now = new Date();
  const cartRows = await prisma.inCartProduct.findMany({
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

export const checkIfUserLikedProduct = async (id: number, userId: string) => {
  return prisma.favouriteProduct.findMany({
    where: {
      userId,
      productId: id,
    },
  });
};

export const placeAnOrder = async (
  userId: string,
  name: string,
  phoneNumber: string,
  address: string,
  selectedMethod: string,
  cartItems: any[]
) => {
  await prisma.$transaction(async (tx) => {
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
