import express from 'express';
import mysql from 'mysql2';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import jwt from 'jsonwebtoken'; 
import inventoryRoutes from "./routes/inventoryRoutes.js"; 

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.use("/api/inventory", inventoryRoutes); 

const db = mysql.createPool({
    host: 'localhost',
    port: 3307,
    user: 'root',         
    password: '',        
    database: 'f&b_shop',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection runtime error: ', err.message);
    } else {
        console.log('Database system status: Connected to f&b_shop.');
        connection.release();
    }
});

app.post('/api/auth/register', async (req, res) => {
    const { fullName, username, password, role } = req.body;

    if (!fullName || !username || !password || !role) {
        return res.status(400).json({ error: 'All input parameters are required.' });
    }

    try {
        const sanitizedUsername = username.toLowerCase().trim();

        db.query('SELECT username FROM users WHERE username = ?', [sanitizedUsername], async (err, results) => {
            if (err) return res.status(500).json({ error: 'Database system query failure.' });

            if (results.length > 0) {
                return res.status(409).json({ error: 'Username identifier is already registered.' });
            }

            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);

            const insertQuery = 'INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)';
            db.query(insertQuery, [fullName, sanitizedUsername, hashedPassword, role], (insertErr, insertResults) => {
                if (insertErr) {
                    return res.status(500).json({ error: 'Failed to write record credentials to schema.' });
                }
                return res.status(201).json({ message: 'User account created successfully.' });
            });
        });
    } catch (error) {
        return res.status(500).json({ error: 'Internal validation process crash.' });
    }
});

app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Please supply username and password parameters.' });
    }

    const sanitizedUsername = username.toLowerCase().trim();

    db.query('SELECT * FROM users WHERE username = ?', [sanitizedUsername], async (err, results) => {
        if (err) return res.status(500).json({ error: 'Database query failure configuration.' });

        if (results.length === 0) {
            return res.status(401).json({ error: 'User account profile identifier not found.' });
        }

        const registeredUser = results[0];
        const isPasswordMatch = await bcrypt.compare(password, registeredUser.password);

        if (!isPasswordMatch) {
            return res.status(401).json({ error: 'Invalid password credentials provided.' });
        }

        const sessionToken = jwt.sign(
            { id: registeredUser.id, username: registeredUser.username, role: registeredUser.role },
            "FB_SHOP_SUPER_SECRET_KEY", 
            { expiresIn: '1d' } 
        );

        return res.status(200).json({
            message: 'Authentication verification validated successfully.',
            token: sessionToken, 
            user: {
                fullName: registeredUser.full_name,
                username: registeredUser.username,
                role: registeredUser.role
            }
        });
    });
});

app.listen(PORT, () => {
    console.log(`Backend Server status: Operational on route http://localhost:${PORT}`);
});