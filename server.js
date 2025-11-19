import express from "express";
import expressLayouts from "express-ejs-layouts";
import path from "path";
import session from "express-session";
import cookieParser from "cookie-parser";
import methodOverride from "method-override";
import morgan from "morgan";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";

import {
  showLoginPage,
  registerUser,
  loginUser,
  logoutUser,
} from "./controllers/userController.js";
import {
  showAllJobs,
  showJobDetails,
  newJobForm,
  createNewJob,
  editJobForm,
  updateJobById,
  deleteJobById,
  applyToJob,
} from "./controllers/jobController.js";
import { ensureAuthenticated } from "./middleware/authMiddleware.js";
import { getJobById } from "./models/jobModel.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// --- Body parsers (must be before routes) ---
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// layouts
app.use(expressLayouts);
app.set("layout", "layouts/layout");

// View engine (EJS)
app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));

// Static assets
app.use("/css", express.static(path.join(process.cwd(), "css")));
app.use("/images", express.static(path.join(process.cwd(), "images")));
app.use("/html", express.static(path.join(process.cwd(), "html")));

// serve uploaded files
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Middlewares
app.use(morgan("dev"));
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
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

// Expose cookies/session to views
app.use((req, res, next) => {
  res.locals.lastVisit = req.cookies.lastVisit || null;
  res.cookie("lastVisit", new Date().toISOString(), { httpOnly: true, maxAge: 31536e6 });
  res.locals.user = req.session?.user || null;
  next();
});

// configure multer (save files to /uploads)
const uploadsDir = path.join(process.cwd(), "uploads");
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || "";
    const safeName = Date.now() + "-" + file.originalname.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9.\-_]/g, "");
    cb(null, safeName.endsWith(ext) ? safeName : safeName + ext);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// --- Routes ---
// Landing page
app.get("/", (req, res) => {
  res.render("landing-page", { title: "Easily • Job Portal" });
});

// Auth pages / actions
app.get("/login", showLoginPage); // show login page
app.post("/register", registerUser);
app.post("/login", loginUser);
app.post("/logout", logoutUser);

// Jobs routes (mounted under /jobs)
app.get("/jobs", showAllJobs);
app.get("/jobs/new", ensureAuthenticated, newJobForm);
app.post("/jobs/new", ensureAuthenticated, upload.single("photo"), createNewJob);
app.get("/jobs/:id/edit", ensureAuthenticated, editJobForm);
app.post("/jobs/:id/edit", ensureAuthenticated, upload.single("photo"), updateJobById);
app.get("/jobs/:id", showJobDetails);
app.get("/jobs/:id/delete", ensureAuthenticated, deleteJobById);

// add this APPLY route (place before catch-all)
app.post("/apply/:id", upload.single("resume"), applyToJob);

// Debug routes (optional)
app.get("/_views_path", (req, res) => res.json({ viewsDir: app.get("views") }));
app.get("/_static_test", (req, res) => {
  const file = path.join(process.cwd(), "images", "banner.png");
  res.sendFile(file, (err) => {
    if (err) res.status(404).send("Static asset not found");
  });
});
app.get("jobs/all-applicants", (req, res) => {
  res.send("All applicants page - to be implemented");
  
});
// Legacy/incorrect link — redirect to canonical route
app.get("/job/applicants/:id", (req, res) => {
  return res.redirect(301, `/jobs/${req.params.id}/applicants`);
});

// Show applicants for a job
app.get("/jobs/:id/applicants", (req, res) => {
  const job = getJobById(req.params.id);
  if (!job) return res.status(404).render("404", { title: "Not Found" });

  res.render("all-applicants", {
    title: `Applicants • ${job.job_designation || "Job"}`,
    job,
    applicants: job.applicants || [],
  });
});

// Catch-all 404
app.use((req, res) => {
  res.status(404).render("404", { title: "Not Found" });
});

app.listen(PORT, () => {
  console.log(`✅ Easily running at http://localhost:${PORT}`);
});
