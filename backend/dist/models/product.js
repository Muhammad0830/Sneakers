"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeAnOrder = exports.checkIfUserLikedProduct = exports.getInCartProducts = exports.deleteComment = exports.commentAboutProduct = exports.calcProductRating = exports.RateProduct = exports.AddToCart = exports.UnLikeProduct = exports.LikeProduct = void 0;
const helper_1 = require("../middlewares/helper");
const LikeProduct = async (productId, userId) => {
    try {
        const existing = await (0, helper_1.query)(`SELECT id FROM favouriteProducts WHERE productId = :productId AND userId = :userId`, { productId, userId });
        if (existing.length > 0)
            return;
        await (0, helper_1.query)(`INSERT INTO favouriteProducts (productId, userId) 
      VALUES (:productId, :userId)`, {
            productId,
            userId,
        });
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.LikeProduct = LikeProduct;
const UnLikeProduct = async (productId, userId) => {
    try {
        await (0, helper_1.query)(`DELETE FROM favouriteProducts 
      WHERE productId = :productId AND userId = :userId`, {
            productId,
            userId,
        });
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.UnLikeProduct = UnLikeProduct;
const AddToCart = async (productId, userId, quantity, size, color) => {
    try {
        if (!quantity) {
            await (0, helper_1.query)(`DELETE FROM inCartProducts WHERE userId = :userId AND productId = :productId AND size = :size AND color = :color`, {
                productId,
                userId,
                size,
                color,
            });
            return;
        }
        const product = await (0, helper_1.query)(`SELECT * FROM inCartProducts WHERE userId = :userId AND productId = :productId AND size = :size AND color = :color`, {
            productId,
            userId,
            size,
            color,
        });
        if (product.length > 0) {
            await (0, helper_1.query)(`UPDATE inCartProducts SET quantity = :quantity WHERE userId = :userId AND productId = :productId AND size = :size AND color = :color`, {
                productId,
                userId,
                quantity,
                size,
                color,
            });
            return;
        }
        await (0, helper_1.query)(`INSERT INTO inCartProducts (productId, userId, size, color, quantity) 
        VALUES (:productId, :userId, :size, :color, :quantity)`, {
            productId,
            userId,
            size,
            color,
            quantity,
        });
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.AddToCart = AddToCart;
const RateProduct = async (productId, userId, rating) => {
    try {
        const product = await (0, helper_1.query)(`SELECT * FROM products WHERE id = :productId`, {
            productId,
        });
        if (product.length <= 0) {
            throw new Error("product not found");
        }
        const result = await (0, helper_1.query)(`SELECT * FROM ratedProducts WHERE userId = :userId AND productId = :productId`, {
            productId,
            userId,
        });
        if (result.length > 0) {
            await (0, helper_1.query)(`UPDATE ratedProducts SET rating = :rating WHERE userId = :userId AND productId = :productId`, {
                productId,
                userId,
                rating,
            });
            return;
        }
        await (0, helper_1.query)(`INSERT INTO ratedProducts (productId, userId, rating) VALUES (:productId, :userId, :rating)`, {
            productId,
            userId,
            rating,
        });
        return;
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.RateProduct = RateProduct;
const calcProductRating = async (productId) => {
    try {
        const avgResult = await (0, helper_1.query)(`SELECT COALESCE(ROUND(AVG(rating), 2), 0) AS avgRating FROM ratedProducts WHERE productId = :productId`, {
            productId,
        });
        const newAverageRating = avgResult[0].avgRating;
        await (0, helper_1.query)(`UPDATE products SET rating = :newRating WHERE id = :productId`, {
            newRating: newAverageRating,
            productId,
        });
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.calcProductRating = calcProductRating;
const commentAboutProduct = async (productId, userId, comment) => {
    try {
        const result = await (0, helper_1.query)(`SELECT * FROM products WHERE id = :productId`, {
            productId,
        });
        if (result.length <= 0)
            throw new Error("product not found");
        await (0, helper_1.query)(`INSERT INTO productComments (productId, userId, comment) 
      VALUES (:productId, :userId, :comment)`, {
            productId,
            userId,
            comment,
        });
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.commentAboutProduct = commentAboutProduct;
const deleteComment = async (commentId, userId) => {
    try {
        const res = await (0, helper_1.query)(`DELETE FROM productComments WHERE id = :commentId AND userId = :userId`, {
            commentId,
            userId,
        });
        if (res.affectedRows === 0) {
            throw new Error("comment not found");
        }
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.deleteComment = deleteComment;
const getInCartProducts = async (userId) => {
    try {
        const rows = await (0, helper_1.query)(`SELECT p.*,
        CASE WHEN f.id is not null then 1 else 0 end as is_liked, 
        COALESCE(s.discount_type, NULL) AS discount_type, COALESCE(s.discount_value, NULL) AS discount_value, COALESCE(s.sale_to, null) as sale_to, COALESCE(s.sale_from, null) as sale_from,
        cp.id as inCartId, cp.created_at as cartProductCreatedAt, cp.quantity, cp.size as selectedSize, cp.color as selectedColor
        FROM products as p
        LEFT JOIN favouriteProducts f on p.id = f.productId AND f.userId = :userId
        LEFT JOIN on_sale as s ON p.id = s.product_id
          AND NOW() BETWEEN s.sale_from AND s.sale_to AND s.status = 'active'
        JOIN inCartProducts as cp on p.id = cp.productId AND cp.userId = :userId`, {
            userId,
        });
        return rows;
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.getInCartProducts = getInCartProducts;
const checkIfUserLikedProduct = async (id, userId) => {
    try {
        const rows = await (0, helper_1.query)(`SELECT * FROM favouriteProducts WHERE userId = :userId AND productId = :productId`, {
            userId,
            productId: id,
        });
        return rows;
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.checkIfUserLikedProduct = checkIfUserLikedProduct;
const placeAnOrder = async (userId, name, phoneNumber, address, selectedMethod, cardholderName, cardNumber, expiryDate, cvv, cartItems) => {
    try {
        for (const item of cartItems) {
            const result = await (0, helper_1.query)(`INSERT INTO orders (userId, productId, size, color, quantity) VALUES (:userId, :productId, :size, :color, :quantity)`, {
                userId,
                productId: item.product.id,
                size: item.size,
                color: item.color,
                quantity: item.quantity,
            });
            const insertId = result.insertId;
            await (0, helper_1.query)(`INSERT INTO orderDetails (orderId, name, phoneNumber, address, paymentMethod, cardholderName, cardNumber, expiryDate, cvv)
        VALUES (:orderId, :name, :phoneNumber, :address, :paymentMethod, :cardholderName, :cardNumber, :expiryDate, :cvv)`, {
                orderId: insertId,
                name: name,
                phoneNumber: phoneNumber,
                address: address,
                paymentMethod: selectedMethod,
                cardholderName: cardholderName,
                cardNumber: cardNumber,
                expiryDate: expiryDate,
                cvv: cvv,
            });
            if (item.id) {
                await (0, helper_1.query)(`DELETE FROM inCartProducts WHERE id = :cartId AND userId = :userId`, {
                    cartId: item.id,
                    userId,
                });
            }
        }
    }
    catch (err) {
        throw new Error(err);
    }
};
exports.placeAnOrder = placeAnOrder;
