import {Express, Request, Response} from "express";
import type { ResponseObject } from "@repo/types/response";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import v1 from "./routes/api";

dotenv.config();

const app: Express = express();
const port: string | undefined = process.env.APP_PORT;

app.use(cors());
app.use(express.json());

app.use("/api", v1);

app.use((req: Request, res: Response<ResponseObject>): void => {
    res.status(404).json({
        status: 404,
        data: null,
        error: {
            message: `Route ${req.originalUrl} not found`,
        }
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
