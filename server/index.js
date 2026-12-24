require("dotenv").config()

const express = require('express')
const cors = require('cors')
const app = express()

const nasaRouter = require('./routes/nasaRouter')

app.use(express.json())
app.use(cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
}))
app.use("/", nasaRouter)

app.listen(3001, () => {
    console.log("Server running on port 3001");
});
