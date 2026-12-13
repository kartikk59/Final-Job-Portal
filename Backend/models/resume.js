const mongoose = require("mongoose");

const RESUME_TEMPLATES = ["classic", "modern", "minimal", "compact", "timeline"];

const educationItemSchema = new mongoose.Schema(
  {
    college: { type: String, trim: true, default: "" },
    degree: { type: String, trim: true, default: "" },
    fieldOfStudy: { type: String, trim: true, default: "" },
    startYear: { type: String, trim: true, default: "" },
    graduationYear: { type: String, trim: true, default: "" },
    cgpa: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const experienceItemSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    startDate: { type: String, trim: true, default: "" },
    endDate: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const projectItemSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    technologies: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    githubUrl: { type: String, trim: true, default: "" },
    liveUrl: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const certificationItemSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    organization: { type: String, trim: true, default: "" },
    issueDate: { type: String, trim: true, default: "" },
    credentialUrl: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    template: {
      type: String,
      enum: RESUME_TEMPLATES,
      default: "classic",
    },
    fullName: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    professionalTitle: { type: String, trim: true, default: "" },
    linkedin: { type: String, trim: true, default: "" },
    github: { type: String, trim: true, default: "" },
    portfolio: { type: String, trim: true, default: "" },
    professionalSummary: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    education: {
      type: [educationItemSchema],
      default: [],
    },
    experience: {
      type: [experienceItemSchema],
      default: [],
    },
    projects: {
      type: [projectItemSchema],
      default: [],
    },
    skills: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    certifications: {
      type: [certificationItemSchema],
      default: [],
    },
    achievements: {
      type: [{ type: String, trim: true }],
      default: [],
    },
  },
  { timestamps: true }
);

resumeSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    template: RESUME_TEMPLATES.includes(this.template)
      ? this.template
      : "classic",
    fullName: this.fullName || "",
    email: this.email || "",
    phone: this.phone || "",
    location: this.location || "",
    professionalTitle: this.professionalTitle || "",
    linkedin: this.linkedin || "",
    github: this.github || "",
    portfolio: this.portfolio || "",
    professionalSummary: this.professionalSummary || "",
    education: this.education || [],
    experience: this.experience || [],
    projects: this.projects || [],
    skills: this.skills || [],
    certifications: this.certifications || [],
    achievements: this.achievements || [],
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model("Resume", resumeSchema);
module.exports.RESUME_TEMPLATES = RESUME_TEMPLATES;
