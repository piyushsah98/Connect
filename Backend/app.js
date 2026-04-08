import express from "express";
import { createServer } from "node:http";
import mongoose from "mongoose";
import dns from 'dns'
import { connectToSocket } from "./src/controllers/socketManager.js";


import cors from "cors";
import userRoutes from './src/routes/userRouter.js'

const app = express()
const server = createServer(app);
const io = connectToSocket(server)


dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
]);
dns.setDefaultResultOrder('ipv4first');

app.set('port', (process.env.PORT || 8000))
app.use(cors());
app.use(express.json({ limit: '40kb' }));
app.use(express.urlencoded({ limit: '40kb', extended: true }))

app.use('/api/v1/users', userRoutes)

const start = async () => {
    try {
        app.set('mongo_user')
        const url = process.env.VITE_MONGO_DB
        const connectionDb = await mongoose.connect(url)

        console.log(`MongoDb Connected to DB Host: ${connectionDb.connection.host}`)
        server.listen(app.get('port'), () => {
            console.log('Server running to port 8000');
        })
    } catch (err) {
        console.log("database connection failed");
        console.log(err.message)
    }

}

start()