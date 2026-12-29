import prisma from "../db/prisma";
import { activeSaleWhere, formatProductRecord } from "./product";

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

export async function findMyCommentsWithProducts(userId: string) {
  const now = new Date();
  const comments = await prisma.productComment.findMany({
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

  return comments.map((pc) => {
    const formatted = formatProductRecord(pc.product, {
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

export async function updateComment(
  commentId: number,
  userId: string,
  comment: string
) {
  const res = await prisma.productComment.updateMany({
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
