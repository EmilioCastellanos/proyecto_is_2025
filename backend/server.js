require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require("cors");

const authRouter = require('./routes/auth');
const retoRouter = require('./routes/reto');
const imageRouter = require('./routes/evidence');
const friendRoutes = require("./routes/friendship");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ 
    origin: ["http://localhost:5173", '0.0.0.0', 'https://p2gld091-5173.use2.devtunnels.ms'], 
    credentials: true 
}));


app.use('/api/auth', authRouter);
app.use('/api/reto', retoRouter);
app.use('/api/evidence', imageRouter);
app.use("/api/friends", friendRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server corriendo en el puerto: ${process.env.PORT}`);
});
