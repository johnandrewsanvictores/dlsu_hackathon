import express from 'express';
import cookieParser from "cookie-parser";
import cors from 'cors';
import testRoutes from './routes/test.js';
import connectDbB from "./config/db.js";
import authRoutes from './routes/auth.js';

const app = express();

//connectDbB();

app.use(express.json());
app.use(cookieParser());
app.use(cors());

app.use('/test', testRoutes);
app.use('/auth', authRoutes);

app.get('/', (req, res) => {
    res.json({"msg": "Hello world"});
});

app.listen(3000, () => {
    console.log("Server is running at http://localhost:3000");
});