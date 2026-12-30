import prisma from "../db/prisma";
import {
  activeSaleWhere,
  formatProductRecord,
  recalculateProductStats,
} from "./product";

export async function ensureUserProfile(
  id: string,
  email: string,
  initialName?: string | null
) {
  const existing = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true },
  });

  if (!existing) {
    const resolvedEmail = email || `${id}@supabase.local`;
    return prisma.user.upsert({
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
    return prisma.user.update({
      where: { id },
      data: { email },
    });
  }

  return existing;
}

export async function findUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
  });
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    created_at: user.createdAt.toISOString(),
    updated_at: user.updatedAt.toISOString(),
  };
}

export async function updateUser(id: string, name: string) {
  await prisma.user.update({
    where: { id },
    data: { name },
  });
}

export async function findFavourites(userId: string) {
  const now = new Date();
  const favs = await prisma.favouriteProduct.findMany({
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
        },
      },
    },
  });

  return favs.map((fp) => {
    const formatted = formatProductRecord(fp.product, {
      includeSaleDates: true,
      isLiked: true,
    });
    return {
      ...formatted,
      created_at: fp.createdAt.toISOString(),
    };
  });
}

export async function deleteFavourite(productId: number, userId: string) {
  await prisma.favouriteProduct.deleteMany({
    where: {
      userId,
      productId,
    },
  });
}

export async function findMyReviewsWithProducts(userId: string) {
  const now = new Date();
  const reviews = await prisma.productReview.findMany({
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

  return reviews.map((pr) => {
    const formatted = formatProductRecord(pr.product, {
      includeSaleDates: true,
      isLiked: pr.product.favourites.length > 0,
    });
    return {
      ...formatted,
      reviewId: pr.id,
      reviewText: pr.review as string,
      userRating: pr.rating,
      reviewCreatedAt: pr.createdAt.toISOString(),
      reviewUpdatedAt: pr.updatedAt.toISOString(),
    };
  });
}

export async function updateReview(
  reviewId: number,
  userId: string,
  review: string,
  rating?: number
) {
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
    await tx.productReview.update({
      where: { id: existing.id },
      data: {
        review,
        ...(rating !== undefined ? { rating } : {}),
      },
    });

    await recalculateProductStats(tx, existing.productId);
  });
}

export async function deleteOnCartProduct(id: number, userId: string) {
  await prisma.inCartProduct.deleteMany({
    where: {
      userId,
      id,
    },
  });
}

export async function checkIfUserHasProduct(id: number, userId: string) {
  return prisma.inCartProduct.findMany({
    where: {
      id,
      userId,
    },
  });
}

export async function SendMessage(message: string, userId: string) {
  await prisma.submittedMessage.create({
    data: {
      userId,
      message,
    },
  });
}

export async function findUserOrders(userId: string) {
  const now = new Date();
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      orderDetail: true,
      product: {
        include: {
          sales: {
            where: activeSaleWhere(now),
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
    product: formatProductRecord(o.product, { includeSaleDates: true }),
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
