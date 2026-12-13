const express = require("express");
const Resume = require("../models/resume");
const { RESUME_TEMPLATES } = Resume;
const { requireAuth, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth, requireRole("candidate"));

const PERSONAL_FIELDS = [
  "fullName",
  "email",
  "phone",
  "location",
  "professionalTitle",
  "linkedin",
  "github",
  "portfolio",
];

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readTrimmedString(value, fieldName) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") {
    const err = new Error(`${fieldName} must be text.`);
    err.statusCode = 400;
    throw err;
  }
  return value.trim();
}

function sanitizeObjectArray(input, fieldName, mapper) {
  if (input === undefined || input === null) return [];
  if (!Array.isArray(input)) {
    const err = new Error(`${fieldName} must be an array.`);
    err.statusCode = 400;
    throw err;
  }

  const result = [];
  for (const item of input) {
    if (!isPlainObject(item)) {
      const err = new Error(`Each ${fieldName} entry must be an object.`);
      err.statusCode = 400;
      throw err;
    }
    const mapped = mapper(item);
    const hasContent = Object.values(mapped).some((val) => val.length > 0);
    if (hasContent) {
      result.push(mapped);
    }
  }
  return result;
}

function sanitizeStringArray(input, fieldName, { deduplicate = false } = {}) {
  if (input === undefined || input === null) return [];
  if (!Array.isArray(input)) {
    const err = new Error(`${fieldName} must be an array.`);
    err.statusCode = 400;
    throw err;
  }

  const seen = new Set();
  const result = [];
  for (const item of input) {
    const raw =
      fieldName === "achievements" && isPlainObject(item) ? item.text : item;
    if (typeof raw !== "string") {
      const err = new Error(`Each entry in ${fieldName} must be text.`);
      err.statusCode = 400;
      throw err;
    }
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (deduplicate) {
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
    }
    result.push(trimmed);
  }
  return result;
}

function sanitizeResumePayload(body) {
  if (!isPlainObject(body)) {
    const err = new Error("Invalid resume payload.");
    err.statusCode = 400;
    throw err;
  }

  const data = {};

  if (body.template === undefined || body.template === null || body.template === "") {
    data.template = "classic";
  } else if (
    typeof body.template !== "string" ||
    !RESUME_TEMPLATES.includes(body.template.trim())
  ) {
    const err = new Error("Invalid resume template.");
    err.statusCode = 400;
    throw err;
  } else {
    data.template = body.template.trim();
  }

  for (const field of PERSONAL_FIELDS) {
    data[field] = readTrimmedString(body[field], field);
  }

  data.professionalSummary = readTrimmedString(
    body.professionalSummary,
    "professionalSummary"
  );
  if (data.professionalSummary.length > 2000) {
    const err = new Error(
      "Professional summary must be 2000 characters or fewer."
    );
    err.statusCode = 400;
    throw err;
  }

  data.education = sanitizeObjectArray(body.education, "education", (item) => ({
    college: readTrimmedString(item.college, "education.college"),
    degree: readTrimmedString(item.degree, "education.degree"),
    fieldOfStudy: readTrimmedString(
      item.fieldOfStudy,
      "education.fieldOfStudy"
    ),
    startYear: readTrimmedString(item.startYear, "education.startYear"),
    graduationYear: readTrimmedString(
      item.graduationYear,
      "education.graduationYear"
    ),
    cgpa: readTrimmedString(item.cgpa, "education.cgpa"),
  }));

  data.experience = sanitizeObjectArray(
    body.experience,
    "experience",
    (item) => ({
      title: readTrimmedString(
        item.title !== undefined ? item.title : item.jobTitle,
        "experience.title"
      ),
      company: readTrimmedString(item.company, "experience.company"),
      location: readTrimmedString(item.location, "experience.location"),
      startDate: readTrimmedString(item.startDate, "experience.startDate"),
      endDate: readTrimmedString(item.endDate, "experience.endDate"),
      description: readTrimmedString(
        item.description,
        "experience.description"
      ),
    })
  );

  data.projects = sanitizeObjectArray(body.projects, "projects", (item) => ({
    name: readTrimmedString(item.name, "projects.name"),
    technologies: readTrimmedString(
      item.technologies,
      "projects.technologies"
    ),
    description: readTrimmedString(item.description, "projects.description"),
    githubUrl: readTrimmedString(item.githubUrl, "projects.githubUrl"),
    liveUrl: readTrimmedString(item.liveUrl, "projects.liveUrl"),
  }));

  data.skills = sanitizeStringArray(body.skills, "skills", {
    deduplicate: true,
  });

  data.certifications = sanitizeObjectArray(
    body.certifications,
    "certifications",
    (item) => ({
      name: readTrimmedString(item.name, "certifications.name"),
      organization: readTrimmedString(
        item.organization !== undefined ? item.organization : item.issuer,
        "certifications.organization"
      ),
      issueDate: readTrimmedString(item.issueDate, "certifications.issueDate"),
      credentialUrl: readTrimmedString(
        item.credentialUrl,
        "certifications.credentialUrl"
      ),
    })
  );

  data.achievements = sanitizeStringArray(body.achievements, "achievements");

  return data;
}

router.get("/", async (req, res) => {
  try {
    const resume = await Resume.findOne({ candidate: req.user.id });
    if (!resume) {
      return res.json({ resume: null });
    }
    return res.json({ resume: resume.toSafeJSON() });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not load your resume." });
  }
});

async function upsertResume(req, res) {
  try {
    const sanitized = sanitizeResumePayload(req.body);

    const resume = await Resume.findOneAndUpdate(
      { candidate: req.user.id },
      { $set: { ...sanitized, candidate: req.user.id } },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.json({
      message: "Resume saved successfully.",
      resume: resume.toSafeJSON(),
    });
  } catch (error) {
    if (error.statusCode === 400 || error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message || "Invalid resume data.",
      });
    }
    console.error(error);
    return res
      .status(500)
      .json({ message: "Unable to save resume. Please try again." });
  }
}

router.post("/", upsertResume);
router.put("/", upsertResume);

module.exports = router;
