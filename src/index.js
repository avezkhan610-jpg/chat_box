import http from "http";
import express from "express";
import logger from "morgan";
import cors from "cors";
import { Server as SocketIOServer } from "socket.io";
import "./config/mongo.js";
import WebSockets from "./utils/WebSockets.js";

import indexRouter from "./routes/index.js";
import userRouter from "./routes/user.js";
import chatRoomRouter from "./routes/chatRoom.js";
import deleteRouter from "./routes/delete.js";

import { decode } from "./middleware/jwt.js";

const app = express();

const port = process.env.PORT || "3000";
app.set("port", port);

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

// after all routes
app.use("/", indexRouter);
app.use("/users", userRouter);
app.use("/room", decode, chatRoomRouter);
app.use("/delete", deleteRouter);

// 404 middleware
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "API endpoint does not exist",
  });
});

const server = http.createServer(app);

global.io = new SocketIOServer(server);
global.io.on("connection", WebSockets.connection);

server.listen(port);
server.on("listening", () => {
  console.log(`Listening on port:: http://localhost:${port}/`);
});
