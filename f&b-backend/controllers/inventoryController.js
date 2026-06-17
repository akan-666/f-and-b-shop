import * as InventoryModel from "../models/inventoryModel.js";
import db from "../config/db.js"; 
import bcrypt from "bcrypt";

export const getInventory = async (req, res) => {
  try {
    const items = await InventoryModel.getAllInventoryItems();
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch inventory." });
  }
};

export const addInventoryItem = async (req, res) => {
  try {
    const { name, category, stocks, critical, status, supplier } = req.body;
    
    const now = new Date();
    const phOffset = 8 * 60 * 60 * 1000; 
    const phTime = new Date(now.getTime() + phOffset);
    const formattedPHTime = phTime.toISOString().replace('Z', ''); 

    const insertPayload = {
      name,
      category,
      stocks,
      critical,
      status: status || "Good",
      supplier,
      date: formattedPHTime 
    };

    await db
      .insertInto("inventory")
      .values(insertPayload)
      .execute();

    return res.status(201).json({ message: "Item saved successfully." });
  } catch (error) {
    console.error("Backend error:", error);
    return res.status(500).json({ error: "Failed to add item." });
  }
};

export const restockItem = async (req, res) => {
  const { id } = req.params;
  try {
    const { stocks, status, critical } = req.body;
    
    const now = new Date();
    const phOffset = 8 * 60 * 60 * 1000;
    const phTime = new Date(now.getTime() + phOffset);
    const formattedPHTime = phTime.toISOString().replace('Z', '');

    const dynamicPayload = {};
    if (stocks) dynamicPayload.stocks = stocks;
    if (status) dynamicPayload.status = status || "Good";
    if (critical) dynamicPayload.critical = critical;
    dynamicPayload.date = formattedPHTime; 

    await db
      .updateTable("inventory")
      .set(dynamicPayload)
      .where("id", "=", id)
      .execute();
    
    return res.status(200).json({ message: "Inventory updated successfully." });
  } catch (error) {
    console.error("Restock error:", error);
    return res.status(500).json({ error: "Failed to restock item." });
  }
};

export const editItem = async (req, res) => {
  const { id } = req.params;
  try {
    const { name, category, stocks, critical, status, supplier } = req.body;
    
    const fieldsToUpdate = {};
    if (name) fieldsToUpdate.name = name;
    if (category) fieldsToUpdate.category = category;
    if (stocks) fieldsToUpdate.stocks = stocks;
    if (critical) fieldsToUpdate.critical = critical;
    if (status) fieldsToUpdate.status = status;
    if (supplier) fieldsToUpdate.supplier = supplier;

    await InventoryModel.updateInventoryStock(id, fieldsToUpdate);
    return res.status(200).json({ message: "Item updated successfully." });
  } catch (error) {
    return res.status(500).json({ error: "Failed to update item." });
  }
};

export const removeItem = async (req, res) => {
  const { id } = req.params;
  try {
    await InventoryModel.deleteInventoryItem(id);
    return res.status(200).json({ message: "Item deleted successfully." });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete item." });
  }
};

export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id; 
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: "Missing fields." });
    }

    const [user] = await db
      .selectFrom("users")
      .selectAll()
      .where("id", "=", userId)
      .execute();

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    await db
      .updateTable("users")
      .set({ password: hashedPassword })
      .where("id", "=", userId)
      .execute();

    return res.status(200).json({ message: "Password updated successfully." });

  } catch (error) {
    console.error("Password update error:", error);
    return res.status(500).json({ error: "Server error." });
  }
};