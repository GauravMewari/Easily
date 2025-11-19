// models/jobModel.js

// In-memory storage for jobs (you can later replace this with MongoDB)
export const jobs = [];

// ✅ CREATE a new job
export const createJob = (jobData) => {
  const newJob = {
    id: jobs.length + 1,
    jobdesignation: jobData.jobdesignation || jobData.job_designation || "Untitled Role",
    companyname: jobData.companyname || "Unknown Company",
    location: jobData.location || "Not specified",

    // Handle skills - if string, split by commas
    skills_required: jobData.skills_required
      ? Array.isArray(jobData.skills_required)
        ? jobData.skills_required
        : jobData.skills_required.split(",").map((skill) => skill.trim())
      : [],

    // Optional fields
    salary: jobData.salary || "Not disclosed",
    experience_required: jobData.experience_required || "Not specified",
    jobtype: jobData.jobtype || "Full-time",
    description: jobData.description || "No description provided.",
    photo: jobData.photo || "/images/default-logo.png",

    applicants: [],
    jobPosted: new Date().toLocaleString(),
  };

  jobs.push(newJob);
  return newJob;
};

// ✅ READ all jobs
export const getAllJobs = () => jobs;

// ✅ READ single job by ID
export const getJobById = (id) => jobs.find((job) => String(job.id) === String(id)) || null;

// ✅ UPDATE job by ID
export const updateJob = (id, updatedData) => {
  const job = getJobById(id);
  if (job) {
    Object.assign(job, updatedData);

    // Handle skills if provided as comma-separated string
    if (updatedData.skills_required && typeof updatedData.skills_required === "string") {
      job.skills_required = updatedData.skills_required.split(",").map((s) => s.trim());
    }
  }
  return job;
};

// ✅ DELETE job by ID
export const deleteJob = (id) => {
  const index = jobs.findIndex((job) => job.id === parseInt(id));
  if (index !== -1) jobs.splice(index, 1);
};

// ✅ ADD applicant to a job
export const addApplicant = (jobId, applicant) => {
  const job = getJobById(jobId);
  if (!job) return false;
  if (!Array.isArray(job.applicants)) job.applicants = [];
  job.applicants.push(applicant);
  return true;
};
