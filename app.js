const express = require('express');
const path = require('path');
const app = express();

// Serve static assets from /public
app.use(express.static(path.join(__dirname, 'public')));

module.exports = app;