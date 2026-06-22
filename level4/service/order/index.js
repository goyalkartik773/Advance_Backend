import express from "express";

const app = express();
const port = process.env.PORT || 5003;

app.use(express.json());

const sampleOrders = [
    { id: 101, product: "Laptop", quantity: 1, total: 999.99 },
    { id: 102, product: "Headphones", quantity: 2, total: 299.98 }
];

app.get("/", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    res.json({
        message: "Welcome to the Order Service!",
        service: "Order Service",
        gateway: gatewayName,
        endpoints: ["/history", "/create"]
    });
});

app.get("/history", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    res.json({
        orders: sampleOrders,
        gateway: gatewayName
    });
});

app.post("/create", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    const { product, quantity, total } = req.body;
    
    if (!product || !quantity) {
        return res.status(400).json({
            error: "Product and quantity are required",
            gateway: gatewayName
        });
    }
    
    const newOrder = {
        id: 100 + sampleOrders.length + 1,
        product,
        quantity,
        total: total || 0.00
    };
    
    sampleOrders.push(newOrder);
    
    res.json({
        success: true,
        message: "Order placed successfully!",
        order: newOrder,
        gateway: gatewayName
    });
});

app.listen(port, () => {
    console.log(`[Order Service] Running on port ${port}`);
});
