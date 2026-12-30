import express from "express";
import { optionalAuth, requireAuth } from "../middlewares/auth";
import {
  AddToCart,
  checkIfUserLikedProduct,
  deleteReview,
  getInCartProducts,
  getProductById,
  getProductFiltersMetadata,
  getTestimonials,
  getTrendingProducts,
  LikeProduct,
  listProducts,
  placeAnOrder,
  RateProduct,
  UnLikeProduct,
  upsertProductReview,
} from "../models/product";

const sneakersRouter = express.Router();

sneakersRouter.get("/", optionalAuth, async (req: any, res: any) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const fetchType = req.query.fetchType as string;
    const userId = req.user?.userId ? String(req.user.userId) : null;

    const genders = req.query.gender as string | string[] | undefined;
    const colors = req.query.color as string | string[] | undefined;
    const sizes = req.query.size as string | string[] | undefined;
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
    const sortBy = req.query.sortBy as string | undefined;
    const order = req.query.order === "desc" ? "desc" : "asc";
    const search = (req.query.search as string)?.trim();

    const result = await listProducts({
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
  } catch (err: any) {
    if (res.status) {
      return res.status(500).json({ message: err.message });
    } else {
      throw new Error(err.message);
    }
  }
});

sneakersRouter.get(
  "/product/:id",
  optionalAuth as any,
  async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id as string);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "invalid product id" });
      }
      const userId = req.user?.userId ? String(req.user.userId) : null;

      const product = await getProductById(id, userId);
      if (!product) {
        return res.status(404).json({ message: "no data found" });
      }

      return res.status(200).json(product);
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.get("/filters", async (_req: any, res: any) => {
  try {
    const metadata = await getProductFiltersMetadata();
    return res.status(200).json(metadata);
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
});

sneakersRouter.get("/trending", async (_req: any, res: any) => {
  try {
    const data = await getTrendingProducts();

    if (data.length <= 0) {
      return res.status(404).json({ message: "no data found" });
    }

    return res.status(200).json(data);
  } catch (err: any) {
    if (res.status) {
      return res.status(500).json({ message: err.message });
    } else {
      throw new Error(err.message);
    }
  }
});

sneakersRouter.get("/testimonials", async (_req: any, res: any) => {
  try {
    const data = await getTestimonials();

    if (data.length <= 0) {
      return res.status(404).json({ message: "no data found" });
    }

    return res.status(200).json(data);
  } catch (err: any) {
    if (res.status) {
      return res.status(500).json({ message: err.message });
    } else {
      throw new Error(err.message);
    }
  }
});

sneakersRouter.get(
  "/products/cart",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const userId = String(req.user?.userId);

      const data = await getInCartProducts(userId);
      const updatedData = data.map((item) => {
        const {
          inCartId,
          cartProductCreatedAt,
          quantity,
          selectedSize,
          selectedColor,
          ...rest
        } = item;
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
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.post(
  "/product/like",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const id = Number(req.body.id);
      const userId = String(req.user?.userId);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({ message: "invalid request" });
      }

      await LikeProduct(id, userId);

      return res.status(200).json({ message: "success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.post(
  "/product/unlike",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const id = Number(req.body.id);
      const userId = String(req.user?.userId);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({ message: "invalid request" });
      }

      await UnLikeProduct(id, userId);

      return res.status(200).json({ message: "success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.post(
  "/product/likeUnlike",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const id = Number(req.body.id);
      const userId = String(req.user?.userId);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({ message: "invalid request" });
      }

      const rows = await checkIfUserLikedProduct(id, userId);

      if (rows.length > 0) {
        await UnLikeProduct(id, userId);
      } else {
        await LikeProduct(id, userId);
      }

      return res
        .status(200)
        .json({ message: rows.length > 0 ? "unliked" : "liked" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.post(
  "/product/addtocart",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const productId = Number(req.body.id);
      const { quantity, size, color } = req.body;
      const userId = String(req.user?.userId);

      if (!productId || Number.isNaN(productId) || !size || !color) {
        return res.status(400).json({ message: "invalid request" });
      }

      await AddToCart(
        productId,
        userId,
        Number(quantity) || 0,
        String(size),
        String(color)
      );

      return res.status(200).json({ message: "success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.post(
  "/product/rate",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const id = Number(req.body.id);
      const userId = req.user?.userId ? String(req.user.userId) : null;
      const numericRating = Number(req.body.rating);

      if (
        !id ||
        Number.isNaN(id) ||
        !userId ||
        !numericRating ||
        numericRating < 1 ||
        numericRating > 5
      ) {
        return res.status(400).json({ message: "invalid request" });
      }

      await RateProduct(id, userId, numericRating);

      return res.status(200).json({ message: "success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.post(
  "/product/review",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const id = Number(req.body.id);
      const reviewText =
        typeof req.body.review === "string" ? req.body.review.trim() : "";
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

      const saved = await upsertProductReview(
        id,
        userId,
        reviewText,
        numericRating
      );

      return res.status(200).json({ message: "success", review: saved });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.post(
  "/placeOrder",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const { name, phoneNumber, address, selectedMethod, cartItems } =
        req.body;

      if (
        !name ||
        !phoneNumber ||
        !address ||
        !selectedMethod ||
        !Array.isArray(cartItems) ||
        cartItems.length === 0
      ) {
        return res.status(400).json({ message: "invalid request" });
      }

      const userId = String(req.user?.userId);

      await placeAnOrder(
        userId,
        String(name),
        String(phoneNumber),
        String(address),
        String(selectedMethod),
        cartItems
      );

      return res.status(200).json({ message: "success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

sneakersRouter.delete(
  "/product/review/:id",
  requireAuth as any,
  async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id as string);
      const userId = req.user?.userId ? String(req.user.userId) : null;

      if (!id || Number.isNaN(id) || !userId) {
        return res.status(400).json({ message: "invalid request" });
      }
      await deleteReview(id, userId);

      return res.status(200).json({ message: "success" });
    } catch (err: any) {
      if (res.status) {
        return res.status(500).json({ message: err.message });
      } else {
        throw new Error(err.message);
      }
    }
  }
);

export default sneakersRouter;
