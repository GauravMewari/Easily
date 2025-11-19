import {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
  addApplicant,
} from "../models/jobModel.js";

/**
 * Server-side pagination: show 3 jobs per page by default.
 * Query param: page (1-based)
 */
export const showAllJobs = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = 3; // show 3 jobs per page as requested

    // support sync or async getAllJobs
    const allJobs = await Promise.resolve(getAllJobs());
    const total = Array.isArray(allJobs) ? allJobs.length : 0;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const currentPage = Math.min(page, totalPages);

    const start = (currentPage - 1) * limit;
    const jobs = Array.isArray(allJobs)
      ? allJobs.slice(start, start + limit)
      : [];

    res.render("list-all-jobs", {
      title: "All Jobs",
      jobs,
      pagination: {
        total,
        totalPages,
        currentPage,
        limit,
        hasPrev: currentPage > 1,
        hasNext: currentPage < totalPages,
      },
    });
  } catch (err) {
    console.error("showAllJobs error:", err);
    res.status(500).send("Server error");
  }
};

export const showJobDetails = (req, res) => {
  const job = getJobById(req.params.id);
  if (!job) return res.status(404).render("404", { title: "Job Not Found" });

  // pass job as `data` because job-details.ejs uses `data`
  res.render("job-details", {
    title: job.job_designation || job.title || "Job Details",
    data: job,
  });
};

export const newJobForm = (req, res) => {
  res.render("new-job", { title: "Post a New Job" });
};

export const createNewJob = async (req, res) => {
  try {
    const body = { ...req.body };

    // Normalize skills_required to array
    if (typeof body.skills_required === "string") {
      body.skills_required = [body.skills_required];
    } else if (!Array.isArray(body.skills_required)) {
      body.skills_required = [];
    }

    // Handle uploaded photo (multer single("photo"))
    if (req.file) {
      body.photo = `/uploads/${req.file.filename}`;
    } else {
      body.photo = body.photo || null;
    }

    // createJob should accept the normalized object
    await createJob(body);

    return res.redirect("/jobs");
  } catch (err) {
    console.error("createNewJob error:", err);
    return res.status(500).send("Server error");
  }
};


export const editJobForm = (req, res) => {
  const job = getJobById(req.params.id);

  // Fallback if job_category is missing
  if (!job.job_category) job.job_category = "";

  res.render("update-job", { title: "Update Job", job });
};


export const updateJobById = (req, res) => {
  updateJob(req.params.id, req.body);
  res.redirect("/jobs");
};

export const deleteJobById = (req, res) => {
  deleteJob(req.params.id);
  res.redirect("/jobs");
};

export const applyToJob = (req, res) => {
  try {
    const id = req.params.id;
    const applicant = {
      name: req.body.name || req.body.fullName || "Anonymous",
      email: req.body.email || req.body.emailAddress || "",
      phone: req.body.phone || req.body.contact || "",
      message: req.body.message || "",
      resume: req.file ? `/uploads/${req.file.filename}` : null,
      appliedAt: new Date().toISOString(),
    };

    // addApplicant should be implemented in the model
    const ok = addApplicant(id, applicant);
    if (!ok) return res.status(404).render("404", { title: "Job not found" });

    // Redirect to job details or a confirmation page
    return res.redirect(`/jobs/${id}`);
  } catch (err) {
    console.error("applyToJob error:", err);
    return res.status(500).send("Server error");
  }
};
