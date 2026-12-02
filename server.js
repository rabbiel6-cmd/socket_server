import { Server } from "socket.io";

const io = new Server(3001, { cors: { origin: "*" } });
const online = new Map(); // userId -> nombre de connexions ouvertes

const broadcast = () => io.emit("online_users", [...online.keys()]);

io.on("connection", (socket) => {
  socket.on("register", (userId) => {
    if (socket.data.userId !== undefined) return;
    const id = Number(userId);
    socket.data.userId = id;
    socket.join(`user:${id}`);
    online.set(id, (online.get(id) ?? 0) + 1);
    broadcast();
  });

  socket.on("send_message", (msg) => {
    io.to(`user:${msg.receiver_id}`).emit("new_message", msg);
  });

  socket.on("disconnect", () => {
    const id = socket.data.userId;
    if (id === undefined) return;
    const n = (online.get(id) ?? 1) - 1;
    if (n <= 0) online.delete(id);
    else online.set(id, n);
    broadcast();
  });
});

console.log("Socket.io sur le port 3001");