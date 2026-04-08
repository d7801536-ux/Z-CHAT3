const express = require("express");
const path = require("path");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const authRoutes = require("./auth.routes.js");
const { registerSocketServer } = require("./socket-server.js");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

const state = {
    users: [
        { id: "user-rahul", fullName: "Rahul Sharma", username: "rahul", email: "rahul@zchat.app", phone: "9876543210", password: "Zchat@123", status: "online", bio: "Designing luminous interfaces and clean product flows.", interests: ["Tech", "Gaming", "Music", "Movies"], plan: "Premium" },
        { id: "user-priya", fullName: "Priya Kapoor", username: "priya", email: "priya@zchat.app", phone: "9988776655", password: "Priya@123", status: "away", bio: "Product strategist with a love for elegant chats.", interests: ["Art", "Books", "Travel"], plan: "Free" }
    ],
    chats: [
        {
            id: "chat-priya",
            type: "direct",
            participants: ["user-rahul", "user-priya"],
            messages: [
                { id: "m1", senderId: "user-priya", text: "Hey! Ready for the product review later?", createdAt: Date.now() - 120000, status: "read", reactions: ["🔥"] }
            ]
        }
    ],
    resetTokens: {},
    otpStore: {}
};

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname)));
app.use("/auth", authRoutes(state));

app.get("/user/profile/:id", (req, res) => {
    const user = state.users.find((item) => item.id === req.params.id || item.username === req.params.id);
    if (!user) {
        return res.status(404).json({ ok: false, error: "User not found" });
    }
    return res.json({ ok: true, user });
});

app.put("/user/profile/update", (req, res) => {
    const user = state.users.find((item) => item.id === req.body.id);
    if (!user) {
        return res.status(404).json({ ok: false, error: "User not found" });
    }
    Object.assign(user, req.body);
    return res.json({ ok: true, user });
});

app.post("/user/avatar/upload", (req, res) => {
    const user = state.users.find((item) => item.id === req.body.userId);
    if (!user) {
        return res.status(404).json({ ok: false, error: "User not found" });
    }
    user.avatar = req.body.avatar || "";
    return res.json({ ok: true, avatar: user.avatar });
});

app.get("/user/search", (req, res) => {
    const q = String(req.query.q || "").toLowerCase();
    const users = state.users.filter((user) => user.fullName.toLowerCase().includes(q) || user.username.toLowerCase().includes(q));
    res.json({ ok: true, users });
});

app.get("/user/online-status", (_req, res) => {
    res.json({ ok: true, users: state.users.map((user) => ({ id: user.id, status: user.status })) });
});

app.get("/chat/list", (_req, res) => {
    res.json({ ok: true, chats: state.chats });
});

app.get("/chat/:chatId/messages", (req, res) => {
    const chat = state.chats.find((item) => item.id === req.params.chatId);
    if (!chat) {
        return res.status(404).json({ ok: false, error: "Chat not found" });
    }
    return res.json({ ok: true, messages: chat.messages });
});

app.post("/chat/send", (req, res) => {
    const chat = state.chats.find((item) => item.id === req.body.chatId);
    if (!chat) {
        return res.status(404).json({ ok: false, error: "Chat not found" });
    }
    const message = {
        id: `msg-${Date.now()}`,
        senderId: req.body.senderId,
        text: req.body.text,
        createdAt: Date.now(),
        status: "sent",
        reactions: []
    };
    chat.messages.push(message);
    io.emit("message:receive", { chatId: chat.id, message });
    return res.status(201).json({ ok: true, message });
});

app.delete("/chat/:messageId", (req, res) => {
    state.chats.forEach((chat) => {
        chat.messages = chat.messages.filter((message) => message.id !== req.params.messageId);
    });
    res.json({ ok: true });
});

app.put("/chat/:messageId/react", (req, res) => {
    const chat = state.chats.find((item) => item.messages.some((message) => message.id === req.params.messageId));
    if (!chat) {
        return res.status(404).json({ ok: false, error: "Message not found" });
    }
    const message = chat.messages.find((item) => item.id === req.params.messageId);
    message.reactions = Array.from(new Set([...(message.reactions || []), req.body.reaction]));
    res.json({ ok: true, message });
});

app.get("/chat/search", (req, res) => {
    const q = String(req.query.q || "").toLowerCase();
    const results = state.chats.filter((chat) => chat.messages.some((message) => message.text.toLowerCase().includes(q)));
    res.json({ ok: true, chats: results });
});

registerSocketServer(io, state);

const port = Number(process.env.PORT || 3000);
server.listen(port, () => {
    console.log(`Z-Chat server listening at http://localhost:${port}`);
});
