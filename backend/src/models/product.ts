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
  reviewsCount: number;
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
    reviewsCount: product.reviewsCount ?? 0,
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

export async function recalculateProductStats(
  client: Prisma.TransactionClient | typeof prisma,
  productId: number
) {
  const [agg, writtenReviewsCount] = await Promise.all([
    client.productReview.aggregate({
      where: { productId },
      _avg: { rating: true },
    }),
    client.productReview.count({
      where: {
        productId,
        review: { not: null },
        NOT: { review: "" },
      },
    }),
  ]);

  const avg = agg._avg.rating ?? 0;
  const rounded = Math.round(avg * 100) / 100;

  await client.product.update({
    where: { id: productId },
    data: {
      rating: rounded.toFixed(2),
      reviewsCount: writtenReviewsCount,
    },
  });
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
    const rawColors = (Array.isArray(colors) ? colors : [colors])
      .map((c) => String(c).trim())
      .filter(Boolean);
    const colorVariants = Array.from(
      new Set(
        rawColors.flatMap((c) => {
          const lower = c.toLowerCase();
          const title = lower.charAt(0).toUpperCase() + lower.slice(1);
          return [lower, c, title, c.toUpperCase()];
        })
      )
    );
    if (colorVariants.length > 0) {
      andConditions.push({
        color: { hasSome: colorVariants },
      });
    }
  }

  if (sizes) {
    const rawSizes = (Array.isArray(sizes) ? sizes : [sizes])
      .map((s) => String(s).trim())
      .filter(Boolean);
    const sizeVariants = Array.from(
      new Set(rawSizes.flatMap((s) => [s.toUpperCase(), s.toLowerCase(), s]))
    );
    if (sizeVariants.length > 0) {
      andConditions.push({
        size: { hasSome: sizeVariants },
      });
    }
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
          reviews: {
            where: { userId },
            select: { id: true, rating: true, review: true },
            take: 1,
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
    const ownReview =
      userId && row.reviews && row.reviews.length > 0 ? row.reviews[0] : null;
    return {
      ...formatted,
      userReview: ownReview
        ? {
            id: ownReview.id,
            rating: ownReview.rating,
            review: ownReview.review,
          }
        : null,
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
  const [product, allReviews] = await Promise.all([
    prisma.product.findUnique({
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
              cartItems: {
                where: { userId },
                select: { size: true, color: true, quantity: true },
              },
            }
          : {}),
      },
    }),
    prisma.productReview.findMany({
      where: { productId: id },
      orderBy: { updatedAt: "desc" },
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
    }),
  ]);

  if (!product) return null;

  const reviews = allReviews
    .filter((r) => Boolean(r.review && r.review.trim().length > 0))
    .map((r) => {
      const rawName = r.user?.name?.trim();
      const fallbackName = r.user?.email
        ? r.user.email.split("@")[0]
        : "Sneaker Buyer";
      return {
        id: r.id,
        userId: r.userId,
        authorName: rawName || fallbackName,
        review: r.review as string,
        rating: r.rating,
        created_at: r.createdAt.toISOString(),
        updated_at: r.updatedAt.toISOString(),
        isOwn: Boolean(userId && r.userId === userId),
      };
    });

  const ownRow = userId ? allReviews.find((r) => r.userId === userId) : null;

  const pAny = product as any;
  const formatted = formatProductRecord(product, {
    includeSaleDates: true,
    isLiked: userId ? (pAny.favourites?.length ?? 0) > 0 : undefined,
  });

  return {
    ...formatted,
    ...(userId
      ? {
          ratedByUser: ownRow ? ownRow.rating : null,
        }
      : {}),
    inCartProducts: userId ? pAny.cartItems ?? [] : [],
    userReview: ownRow
      ? {
          id: ownRow.id,
          rating: ownRow.rating,
          review: ownRow.review,
          created_at: ownRow.createdAt.toISOString(),
          updated_at: ownRow.updatedAt.toISOString(),
        }
      : null,
    reviews,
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

export const getProductFiltersMetadata = async () => {
  const rows = await prisma.product.findMany({
    select: {
      color: true,
      size: true,
      gender: true,
      price: true,
    },
  });

  const colorSet = new Set<string>();
  const sizeSet = new Set<string>();
  const genderSet = new Set<string>();
  let minPrice = Infinity;
  let maxPrice = 0;

  for (const row of rows) {
    for (const c of row.color ?? []) {
      if (c) colorSet.add(c.trim().toLowerCase());
    }
    for (const s of row.size ?? []) {
      if (s) sizeSet.add(s.trim().toUpperCase());
    }
    if (row.gender) {
      genderSet.add(row.gender.trim().toLowerCase());
    }
    const p = Number(row.price);
    if (!Number.isNaN(p)) {
      if (p < minPrice) minPrice = p;
      if (p > maxPrice) maxPrice = p;
    }
  }

  const sizeOrder = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];
  const sizes = Array.from(sizeSet).sort((a, b) => {
    const ia = sizeOrder.indexOf(a);
    const ib = sizeOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  return {
    colors: Array.from(colorSet).sort((a, b) => a.localeCompare(b)),
    sizes,
    genders: Array.from(genderSet),
    minPrice: minPrice === Infinity ? 0 : Math.floor(minPrice),
    maxPrice: maxPrice === 0 ? 100 : Math.ceil(maxPrice),
  };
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

  await prisma.$transaction(async (tx) => {
    await tx.productReview.upsert({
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
        review: null,
      },
    });

    await recalculateProductStats(tx, productId);
  });
};

export const upsertProductReview = async (
  productId: number,
  userId: string,
  review: string,
  rating: number
) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });

  if (!product) throw new Error("product not found");

  return prisma.$transaction(async (tx) => {
    const saved = await tx.productReview.upsert({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      update: {
        rating,
        review,
      },
      create: {
        productId,
        userId,
        rating,
        review,
      },
    });

    await recalculateProductStats(tx, productId);

    return {
      id: saved.id,
      rating: saved.rating,
      review: saved.review,
      created_at: saved.createdAt.toISOString(),
      updated_at: saved.updatedAt.toISOString(),
    };
  });
};

export const deleteReview = async (reviewId: number, userId: string) => {
  const existing = await prisma.productReview.findFirst({
    where: {
      id: reviewId,
      userId,
    },
    select: { id: true, productId: true },
  });

  if (!existing) {
    throw new Error("review not found");
  }

  await prisma.$transaction(async (tx) => {
    await tx.productReview.delete({
      where: { id: existing.id },
    });

    await recalculateProductStats(tx, existing.productId);
  });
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
