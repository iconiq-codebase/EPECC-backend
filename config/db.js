const mongoose = require('mongoose')

const connectDB = () => {
    try {
        mongoose.connect(process.env.MONGO_URI)
        console.log('mongodb connected')
    } catch (error) {
        console.log('mongodb connection failed :' , error)
        process.exit(1)
    }
}

module.exports = connectDB