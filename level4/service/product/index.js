import express from "express";

const app = express();
const port = process.env.PORT || 5002;

app.use(express.json());

const sampleProducts = [
    { id: 1, name: "Laptop", price: 999.99 },
    { id: 2, name: "Smartphone", price: 699.99 },
    { id: 3, name: "Headphones", price: 149.99 }
];

app.get("/", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    res.json({
        message: "Welcome to the Product Service!",
        service: "Product Service",
        gateway: gatewayName,
        endpoints: ["/list", "/details/:id"]
    });
});

app.get("/list", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    res.json({
        products: sampleProducts,
        gateway: gatewayName
    });
});

app.get("/details/:id", (req, res) => {
    const gatewayName = req.headers["x-gateway-name"] || "Direct/Unknown Gateway";
    const productId = parseInt(req.params.id, 10);
    const product = sampleProducts.find(p => p.id === productId);
    
    if (!product) {
        return res.status(404).json({
            error: "Product not found",
            gateway: gatewayName
        });
    }
    
    res.json({
        product: product,
        gateway: gatewayName
    });
});

app.listen(port, () => {
    console.log(`[Product Service] Running on port ${port}`);
});
