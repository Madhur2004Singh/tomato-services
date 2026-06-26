import { Server } from "socket.io";// Used to create a websocket server
import http from "http";// Allows Socket.io to attach itself to Express HTTP request
import jwt from "jsonwebtoken";

let io: Server;// A variable that will store the socket.io server

export const initSocket = (server: http.Server) => {
  io = new Server(server, {// Create the socket.io server,Socket.io is attached to HTTP server.
    cors: {
      origin: "*",
    },
  });

  io.use((socket, next) => {// Every connection must pass through this middleware
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SEC!) as any;
      console.log("Decoded user:", decoded.user);

      if (!decoded || !decoded.user) {
        return next(new Error("Unauthorized"));
      }

      socket.data.user = decoded.user;// Now socket contails the data of the authenticated user.

      next();// The user is authenticated and can connect.
    } catch (error) {
      console.log("❌ Socket auth failed: ", error);
      next(new Error("Unauthorized"));
    }
  });

   io.on("connection", (socket) => {// Executes whenever an authenticated user connects.
    const user = socket.data.user;

    if (!user) {
      socket.disconnect();// In this case disconnect immediately.
      return;
    }

    const userId = user._id;

    socket.join(`user:${userId}`);// Creates a room and places the socket inside it.

    /*
    Why create a room?
    -> Later we can sent the message to only that user

    io.to("user:abc123").emit(
  "order-status",
  data
);

-> Only that user's device recieves the event.
    */



    if (user.restaurantId) {
      socket.join(`restaurant:${user.restaurantId}`);
    }
    // We join socket room so that every staff associated with a restaurant can recieve the updates.

    

    console.log(`User connected: ${userId}`);
    console.log("Socket room: ", [...socket.rooms]);

    socket.on("disconnect", () => {
      console.log(`User disconnected:${userId}`);
    });
  });

  return io;
};

export const getIO = () => {// This function provides socket.io access from other files.
  if (!io) {
    throw new Error("Socket.io not initialized");
  }

  return io;
};