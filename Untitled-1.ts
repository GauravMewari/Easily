import express from "express";
import expressLayouts from "express-ejs-layouts";
import path from "path";
import session from "express-session";
import cookieParser from "cookie-parser";
import methodOverride from "method-override";
import morgan from "morgan";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// add layouts middleware and default layout
app.use(expressLayouts);
app.set("layout", "layouts/layout");

// View engine (EJS)
app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));

// Static assets
app.use("/css", express.static(path.join(process.cwd(), "css")));
app.use("/images", express.static(path.join(process.cwd(), "images")));
app.use("/html", express.static(path.join(process.cwd(), "html")));

// Middlewares
app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(cookieParser());

// Sessions
app.use(
  session({
    name: "easily.sid",
    secret: process.env.SESSION_SECRET || "dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
  })
);

// Expose cookies/session to views
app.use((req, res, next) => {
  res.locals.lastVisit = req.cookies.lastVisit || null;
  res.cookie("lastVisit", new Date().toISOString(), { httpOnly: true, maxAge: 31536e6 });
  res.locals.user = req.session.user || null;
  next();
});

// Routes
app.get("/", (req, res) => {
  res.render("landing-page", { title: "Easily • Job Portal" });
});

app.get("/404", (req, res) => {
  res.status(404).render("404", { title: "Not Found" });
});

// Catch-all 404
app.use((req, res) => {
  res.status(404).render("404", { title: "Not Found" });
});

app.listen(PORT, () => {
  console.log(`✅ Easily running at http://localhost:${PORT}`);
});
