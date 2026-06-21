import Redis from "ioredis"
import dotenv from "dotenv"

dotenv.config()

// Redis client for pushing tasks to the queue
const redisProducer = new Redis(process.env.REDIS_URL || "redis://localhost:6379")

const EMAIL_QUEUE_KEY = "email_queue"

/**
 * Pushes a new email job to the Redis queue.
 * @param {Object} data - The email job data containing email and name.
 */
export async function pushToEmailQueue(data) {
    try {
        console.log(`[Queue] Enqueuing email job for: ${data.email}`)
        await redisProducer.rpush(EMAIL_QUEUE_KEY, JSON.stringify(data))
    } catch (error) {
        console.error("[Queue] Error pushing to email queue:", error)
    }
}

/**
 * Starts the background worker that processes email jobs from the queue.
 */
export async function startEmailWorker() {
    // Dedicated Redis client for blocking POP operation
    const redisConsumer = new Redis(process.env.REDIS_URL || "redis://localhost:6379")
    console.log("[Worker] Email queue worker started. Waiting for incoming jobs...")

    // Non-blocking background worker loop
    ;(async () => {
        while (true) {
            try {
                // brpop blocks until a job is available in the queue
                const result = await redisConsumer.brpop(EMAIL_QUEUE_KEY, 0)
                if (result) {
                    const [_, payloadStr] = result
                    const payload = JSON.parse(payloadStr)
                    
                    console.log(`[Worker] Processing email job for ${payload.email} (${payload.name})...`)
                    
                    // Simulate email transmission delay (e.g. 3 seconds)
                    await new Promise(resolve => setTimeout(resolve, 3000))
                    
                    console.log(`[Worker] Welcome email successfully sent to ${payload.email}!`)
                }
            } catch (error) {
                console.error("[Worker] Error processing email job:", error)
                // Sleep briefly on error to prevent CPU thrashing
                await new Promise(resolve => setTimeout(resolve, 5000))
            }
        }
    })()
}
