import express from "express";
import { getInventory, addInventoryItem, restockItem, editItem, removeItem, changePassword } from "../controllers/inventoryController.js";
import { verifyToken } from "../middleware/authMiddleware.js"; 

const router = express.Router();

router.get("/all", getInventory);
router.post("/add", addInventoryItem);
router.put("/restock/:id", restockItem);   
router.patch("/edit/:id", editItem); 
router.delete("/delete/:id", removeItem); 
router.put("/change-password", verifyToken, changePassword);

export default router;