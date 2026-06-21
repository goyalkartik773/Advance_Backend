import mongoose from "mongoose"

const connectDb = async () => {
    try {
        console.log("Connecting to MongoDB URI:", process.env.MONGODB_URL)
        const conn = await mongoose.connect(process.env.MONGODB_URL)
        console.log(`mongodb connected at ${conn.connection.host}`)
    }
    catch (error) {
        console.error("Error is : ", error)
        process.exit(1)
    }
}
export default connectDb