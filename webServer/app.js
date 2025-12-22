const express = require('express')  // Import the Express library
const app = express()               // Create server

app.use(express.json())

const fileRoutes = require('./routes/router');   // Import router

app.use('/api', fileRoutes); // every request to /api/files will be handled by fileRoutes

app.listen(3000) // Start the server on port 3000