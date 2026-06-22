import express from "express";

const app = express();
const port = process.env.PORT || 5001;

app.use(express.json());

app.get("/", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    res.json({
        message: "Welcome to the Auth Service!",
        service: "Auth Service",
        gateway: gatewayName,
        endpoints: ["/login", "/register"]
    });
});

app.post("/login", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    const { username } = req.body;
    res.json({
        success: true,
        message: `User ${username || "guest"} logged in successfully!`,
        gateway: gatewayName
    });
});

app.post("/register", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    const { username, email } = req.body;
    res.json({
        success: true,
        message: `User ${username} registered successfully with email ${email}!`,
        gateway: gatewayName
    });
});

app.listen(port, () => {
    console.log(`[Auth Service] Running on port ${port}`);
});
