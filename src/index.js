import app from "./app.js"
import dotevn from "dotenv"
import connectDB from "./db/dbconnect.js";


dotevn.config({
    path: "./.env"
})

const PORT = process.env.PORT || 8000;

connectDB()
    .then(() => {
        app.listen(PORT, () => console.log(`Server is running on port: ${PORT}`))
    })
    .catch((err) => {
        console.error("MongoDB connection error", err);
        process.exit(1) //we will never come here because we will be exiting in the dbConnect itself when there is any error 
    })