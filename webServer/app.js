const express = require('express')
const app = express()

app.use(express.json())

const fileRoutes = require('./routes/files');
const userRoutes = require('./routes/users');

app.use('/api/files', fileRoutes); // every request to /api/files will be handled by fileRoutes
app.use('/api/users', userRoutes); // every request to /api/users will be handled by userRoutes

app.listen(3000) // Start the server on port 3000