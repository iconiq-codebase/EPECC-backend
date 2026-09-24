require('dotenv/config')
const connectDB = require('./config/db')
const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')

// ================== Connect Database ==================
connectDB()

// ================== Express App ==================
const app = express()

// ================== CORS & Cookie ==================
app.use(cors({
    origin: process.env.CLIENT,
    credentials: true,
}));
app.use(cookieParser());

// ================== JSON Middleware ==================
app.use(express.json());
app.use(express.urlencoded({ extended: false }));


// ================== Routes ==================
app.use('/api/admin', require('./routes/adminRoutes'))
app.use("/api/programs", require("./routes/programRoutes"));
app.use("/api/countries", require("./routes/countryRoutes"));
app.use("/api/blogs", require("./routes/blogRoutes"));

// ================== Health Check Route ==================
app.get('/api/health', (req, res) => {
    res.status(200).json({ message: 'API is running' });
})
const PORT = process.env.PORT || 5000

app.listen(PORT, () => console.log(`Server running on port ${PORT}`))

