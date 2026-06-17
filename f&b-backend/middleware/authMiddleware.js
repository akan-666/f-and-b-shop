import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; 

  if (!token) {
    return res.status(401).json({ error: "Access Denied." });
  }

  try {
    const verifiedData = jwt.verify(token, "FB_SHOP_SUPER_SECRET_KEY");
    req.user = verifiedData; 
    next(); 
  } catch (error) {
    return res.status(403).json({ error: "Invalid token." });
  }
};