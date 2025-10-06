import express, { request, response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import routes from "./routes/index.mjs";
import session from "express-session";
import {
  sessionChecker,
  validateSession,
} from "./utils/middlewares/sessionChecker.mjs";
import { sessionStore } from "./utils/helpers/sessionStore.mjs";

dotenv.config();
const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:3000", // your frontend
    credentials: true, // allow cookies
  })
);
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    saveUninitialized: false,
    resave: false,
    cookie: {
      maxAge: 40 *  1000,
    },
    
  })
);

app.use(routes);
const PORT = process.env.PORT;

app.get("/protected-route", validateSession, (request, response) => {
  response.status(200).send({ message: "It works" });
});

app.listen(PORT, () => {
  console.log(`Application now running on Port: ${PORT}`);
});
