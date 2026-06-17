import db from "../config/db.js";

export const getAllInventoryItems = async () => {
  return await db
    .selectFrom("inventory")
    .selectAll()
    .execute();
};

export const createInventoryItem = async (data) => {
  return await db
    .insertInto("inventory")
    .values(data)
    .execute();
};

export const updateInventoryStock = async (id, updatedData) => {
  return await db
    .updateTable("inventory")
    .set(updatedData)
    .where("id", "=", id)
    .execute();
};

export const deleteInventoryItem = async (id) => {
  return await db
    .deleteFrom("inventory")
    .where("id", "=", id)
    .execute();
};