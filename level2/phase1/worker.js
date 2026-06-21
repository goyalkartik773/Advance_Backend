import dotenv from "dotenv"
import connectDb from "./lib/db.js"
import { startEmailWorker } from "./lib/queue.js"

dotenv.config()

async function initWorker() {
    console.log("[Worker Process] Initializing...")
    
    // Connect to database if database operations are required by jobs
    await connectDb()
    
    // Start the email queue worker
    await startEmailWorker()
}

initWorker().catch(err => {
    console.error("[Worker Process] Failed to start:", err)
    process.exit(1)
})
