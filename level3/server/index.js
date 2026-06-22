import express from "express"
import dotenv from "dotenv"
import connectDb from "./lib/db.js"
import User from "./model/user.model.js"
import Redis from "ioredis"
import ratelimitter from "./middleware/ratelimit.js"
import { pushToEmailQueue } from "./lib/queue.js"
dotenv.config()
const port = process.env.PORT || 8000
const app = express()
export const redis = new Redis(process.env.REDIS_URL)
app.use(express.json())
app.get("/", (req, res) => {
    res.send(`<h1>this is simple web server. Handled by Server ${process.env.SERVER_ID || 'Unknown'} (PID: ${process.pid})</h1>`)
})
app.post("/create", async (req, res) => {
    const { name, email, password } = req.body
    redis.del("user:all")
    if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" })
    }
    const user = await User.create({
        name,
        email,
        password
    })
    
    // Push the email job to the queue
    await pushToEmailQueue({ name: user.name, email: user.email })

    return res.status(201).json({ message: "User created successfully", user })
})
app.get("/users",ratelimitter,async (req, res) => {
    const users = await User.find()
    return res.status(200).json({ users })
})

app.get("/cache-test", async (req, res) => {
    const data = await redis.get("user:all")
    if (data) {
        return res.status(200).json({ user: JSON.parse(data) })
    }
    const user = await User.find()
    redis.set("user:all", JSON.stringify(user), "EX", 60 * 60 * 24 * 7)
    return res.status(200).json({ user })
})
app.post("/send-otp", async (req, res) => {
    const { email } = req.body
    const otp = Math.floor(1000 + Math.random() * 9000)
    await redis.set(`user:otp:${email}`, otp,"EX",30*60)
    return res.status(200).json({ otp })
})
app.post("/verify-otp",async(req,res)=>{
    const {email,otp} = req.body
    const savedOtp = await redis.get(`user:otp:${email}`)
    if(savedOtp !== otp){
        return res.status(400).json({ message: "Invalid OTP" })
    }
    await redis.del(`user:otp:${email}`)
    return res.status(200).json({ message: "OTP verified successfully" })
})
app.listen(port, () => {
    connectDb()
    console.log(`server is running on  ${port}`)
})