"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findUserByEmail = findUserByEmail;
exports.findUserById = findUserById;
exports.createUser = createUser;
exports.updateUser = updateUser;
exports.findFavourites = findFavourites;
exports.deleteFavourite = deleteFavourite;
exports.findMyCommentsWithProducts = findMyCommentsWithProducts;
exports.updateComment = updateComment;
exports.deleteOnCartProduct = deleteOnCartProduct;
exports.checkIfUserHasProduct = checkIfUserHasProduct;
exports.SendMessage = SendMessage;
const helper_1 = require("../middlewares/helper");
async function findUserByEmail(email) {
    const rows = await (0, helper_1.query)("SELECT * FROM users WHERE email = ?", [email]);
    const arr = rows;
    return arr[0] ?? null;
}
async function findUserById(id) {
    const rows = await (0, helper_1.query)("SELECT * FROM users WHERE id = ?", [id]);
    const arr = rows;
    return arr[0] ?? null;
}
async function createUser(email, passwordHash, name) {
    const res = await (0, helper_1.query)("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)", [email, passwordHash, name ?? null]);
    return res.insertId;
}
async function updateUser(id, name) {
    const res = await (0, helper_1.query)(`UPDATE users SET name = :name WHERE id = :id`, {
        id: id,
        name: name,
    });
}
async function findFavourites(userId) {
    const rows = await (0, helper_1.query)(`SELECT p.*, fp.created_at as created_at, 
    COALESCE(s.discount_type, NULL) AS discount_type, COALESCE(s.discount_value, NULL) AS discount_value, COALESCE(s.sale_to, null) as sale_to, COALESCE(s.sale_from, null) as sale_from
    FROM products as p
    LEFT JOIN on_sale as s ON p.id = s.product_id
    AND NOW() BETWEEN s.sale_from AND s.sale_to AND s.status = 'active'
    JOIN favouriteProducts as fp on fp.productId = p.id and userId = :userId ORDER BY fp.created_at DESC`, {
        userId,
    });
    return rows;
}
async function deleteFavourite(productId, userId) {
    const res = await (0, helper_1.query)(`DELETE FROM favouriteProducts WHERE userId = :userId AND productId = :productId`, {
        userId,
        productId,
    });
}
async function findMyCommentsWithProducts(userId) {
    const rows = await (0, helper_1.query)(`SELECT p.*, pc.id as commentId, pc.comment, pc.created_at as commentCreatedAt
    FROM products as p
    JOIN productComments as pc ON pc.userId = :userId AND pc.productId = p.id`, {
        userId,
    });
    return rows;
}
async function updateComment(commentId, userId, comment) {
    const res = await (0, helper_1.query)(`SELECT * FROM productComments WHERE userId = :userId AND id = :commentId`, {
        userId,
        commentId,
    });
    if (res.length <= 0)
        throw new Error("comment not found");
    await (0, helper_1.query)(`UPDATE productComments SET comment = :comment WHERE id = :commentId`, {
        commentId,
        comment,
    });
}
async function deleteOnCartProduct(id, userId) {
    await (0, helper_1.query)(`DELETE FROM inCartProducts WHERE userId = :userId AND id = :id`, {
        userId,
        id,
    });
}
async function checkIfUserHasProduct(id, userId) {
    const rows = await (0, helper_1.query)(`SELECT * FROM inCartProducts WHERE id = :id AND userId = :userId`, {
        id,
        userId,
    });
    return rows;
}
async function SendMessage(message, userId) {
    await (0, helper_1.query)(`INSERT INTO submittedMessages (userId, message) 
      VALUES (:userId, :message)`, {
        userId,
        message,
    });
}
