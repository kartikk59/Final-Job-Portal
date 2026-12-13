const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/user");
const { ROLES, RECRUITER_VERIFICATION_STATUSES } = User;
const { requireAuth, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth, requireRole("admin"));

let cachedModelsPromise = null;
function loadFeatureModels() {
  if (!cachedModelsPromise) {
    cachedModelsPromise = Promise.all([
      import("../features/src/models/Job.js"),
      import("../features/src/models/JobApplication.js"),
      import("../features/src/models/Resource.js"),
      import("../features/mentorship/models/Expert.js"),
    ]).then(([jobMod, appMod, resourceMod, expertMod]) => ({
      Job: jobMod.default,
      JobApplication: appMod.default,
      Resource: resourceMod.default,
      RESOURCE_CATEGORIES: resourceMod.RESOURCE_CATEGORIES || [],
      Expert: expertMod.Expert,
    }));
  }
  return cachedModelsPromise;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/* =========================================================
   PHASE 1 — ADMIN DASHBOARD
   ========================================================= */
router.get("/dashboard", async (req, res) => {
  try {
    const { Job, JobApplication, Resource, Expert } = await loadFeatureModels();

    const [
      totalCandidates,
      totalRecruiters,
      pendingRecruiters,
      totalJobs,
      totalInternships,
      totalApplications,
      totalResources,
      totalExperts,
      recentUsersRaw,
      recentJobs,
      recentResources,
    ] = await Promise.all([
      User.countDocuments({ role: "candidate" }),
      User.countDocuments({ role: "recruiter" }),
      User.countDocuments({
        role: "recruiter",
        recruiterVerificationStatus: "pending",
      }),
      Job.countDocuments({ employmentType: { $ne: "Internship" } }),
      Job.countDocuments({ employmentType: "Internship" }),
      JobApplication.countDocuments(),
      Resource.countDocuments(),
      Expert.countDocuments(),
      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("-password"),
      Job.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("title companyName employmentType location status createdAt"),
      Resource.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("title category contributorName resourceType createdAt"),
    ]);

    return res.json({
      message: "Admin dashboard",
      user: req.user,
      stats: {
        totalCandidates,
        totalRecruiters,
        pendingRecruiters,
        totalJobs,
        totalInternships,
        totalApplications,
        totalResources,
        totalExperts,
      },
      recentActivity: {
        users: recentUsersRaw.map((u) => u.toSafeJSON()),
        jobs: recentJobs,
        resources: recentResources,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return res.status(500).json({ message: "Could not load admin dashboard." });
  }
});

/* =========================================================
   PHASE 2 — USER MANAGEMENT
   ========================================================= */
router.get("/users", async (req, res) => {
  try {
    const { search = "", role = "all", status = "all" } = req.query;
    const query = {};

    if (role && role !== "all") {
      if (!ROLES.includes(role)) {
        return res.status(400).json({ message: "Invalid role filter." });
      }
      query.role = role;
    }

    if (status === "active") {
      query.isActive = { $ne: false };
    } else if (status === "inactive") {
      query.isActive = false;
    }

    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [{ name: regex }, { email: regex }, { college: regex }];
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.json({
      users: users.map((u) => u.toSafeJSON()),
    });
  } catch (error) {
    console.error("Admin list users error:", error);
    return res.status(500).json({ message: "Could not load users." });
  }
});

router.patch("/users/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body || {};

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid user ID." });
    }
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be a boolean." });
    }

    if (String(id) === String(req.user.id) && isActive === false) {
      return res.status(400).json({
        message: "You cannot deactivate your own currently logged-in account.",
      });
    }

    const target = await User.findById(id).select("-password");
    if (!target) {
      return res.status(404).json({ message: "User not found." });
    }

    if (target.role === "admin" && isActive === false) {
      return res.status(400).json({
        message: "Admin accounts cannot be deactivated here.",
      });
    }

    target.isActive = isActive;
    await target.save();

    return res.json({
      message: isActive
        ? "User account reactivated."
        : "User account deactivated.",
      user: target.toSafeJSON(),
    });
  } catch (error) {
    console.error("Admin update user status error:", error);
    return res.status(500).json({ message: "Could not update user status." });
  }
});

/* =========================================================
   PHASE 3 — JOB & INTERNSHIP MANAGEMENT
   ========================================================= */
router.get("/jobs", async (req, res) => {
  try {
    const { Job } = await loadFeatureModels();
    const { search = "", type = "all", status = "all" } = req.query;
    const query = {};

    if (type === "internship") {
      query.employmentType = "Internship";
    } else if (type === "job") {
      query.employmentType = { $ne: "Internship" };
    }

    if (status === "Active" || status === "Closed") {
      query.status = status;
    }

    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [
        { title: regex },
        { companyName: regex },
        { location: regex },
        { category: regex },
        { "postedByRecruiter.name": regex },
        { "postedByRecruiter.email": regex },
      ];
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });
    return res.json({ jobs });
  } catch (error) {
    console.error("Admin list jobs error:", error);
    return res.status(500).json({ message: "Could not load jobs." });
  }
});

router.put("/jobs/:id", async (req, res) => {
  try {
    const { Job } = await loadFeatureModels();
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid job ID." });
    }

    const body = req.body || {};
    const updates = {};
    const stringFields = [
      "title",
      "companyName",
      "category",
      "role",
      "location",
      "workMode",
      "employmentType",
      "experienceLevel",
      "description",
      "status",
    ];
    for (const field of stringFields) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== "string") {
          return res.status(400).json({ message: `${field} must be text.` });
        }
        updates[field] = body[field].trim();
      }
    }

    if (Array.isArray(body.skills)) {
      updates.skills = body.skills
        .map((s) => String(s || "").trim())
        .filter(Boolean);
    }

    if (body.deadline) {
      const parsedDeadline = new Date(body.deadline);
      if (Number.isNaN(parsedDeadline.getTime())) {
        return res.status(400).json({ message: "Invalid deadline date." });
      }
      updates.deadline = parsedDeadline;
    }

    if (body.stipendOrSalary && typeof body.stipendOrSalary === "object") {
      updates.stipendOrSalary = {
        min: Number(body.stipendOrSalary.min) || 0,
        max: Number(body.stipendOrSalary.max) || 0,
        currency: String(body.stipendOrSalary.currency || "₹"),
        period: String(body.stipendOrSalary.period || "Month"),
        display: String(body.stipendOrSalary.display || "").trim(),
      };
    }

    const updated = await Job.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Job listing not found." });
    }

    return res.json({
      message: "Listing updated successfully.",
      job: updated,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Admin update job error:", error);
    return res.status(500).json({ message: "Could not update job listing." });
  }
});

router.delete("/jobs/:id", async (req, res) => {
  try {
    const { Job } = await loadFeatureModels();
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid job ID." });
    }

    const deleted = await Job.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Job listing not found." });
    }

    return res.json({ message: "Listing deleted successfully." });
  } catch (error) {
    console.error("Admin delete job error:", error);
    return res.status(500).json({ message: "Could not delete job listing." });
  }
});

/* =========================================================
   PHASE 4 — RESOURCE MANAGEMENT
   ========================================================= */
router.get("/resources", async (req, res) => {
  try {
    const { Resource, RESOURCE_CATEGORIES } = await loadFeatureModels();
    const { search = "", category = "all", resourceType = "all" } = req.query;
    const query = {};

    if (category && category !== "all" && category !== "All") {
      query.category = category;
    }

    if (resourceType && resourceType !== "all" && resourceType !== "All") {
      query.resourceType = resourceType;
    }

    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [
        { title: regex },
        { description: regex },
        { contributorName: regex },
        { tags: regex },
      ];
    }

    const resources = await Resource.find(query).sort({ createdAt: -1 });
    return res.json({ resources, categories: RESOURCE_CATEGORIES });
  } catch (error) {
    console.error("Admin list resources error:", error);
    return res.status(500).json({ message: "Could not load resources." });
  }
});

/* =========================================================
   PHASE 5 — RECRUITER VERIFICATION
   ========================================================= */
router.get("/recruiters", async (req, res) => {
  try {
    const { search = "", status = "all" } = req.query;
    const conditions = [{ role: "recruiter" }];

    if (status === "pending") {
      conditions.push({ recruiterVerificationStatus: "pending" });
    } else if (status === "rejected") {
      conditions.push({ recruiterVerificationStatus: "rejected" });
    } else if (status === "approved") {
      conditions.push({
        $or: [
          { recruiterVerificationStatus: "approved" },
          { recruiterVerificationStatus: { $exists: false } },
          { recruiterVerificationStatus: null },
        ],
      });
    } else if (status !== "all") {
      return res
        .status(400)
        .json({ message: "Invalid recruiter verification status filter." });
    }

    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      conditions.push({
        $or: [
          { name: regex },
          { email: regex },
          { college: regex },
          { currentOrganization: regex },
        ],
      });
    }

    const query = conditions.length === 1 ? conditions[0] : { $and: conditions };
    const recruiters = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.json({
      recruiters: recruiters.map((r) => r.toSafeJSON()),
    });
  } catch (error) {
    console.error("Admin list recruiters error:", error);
    return res.status(500).json({ message: "Could not load recruiters." });
  }
});

router.patch("/recruiters/:id/verification", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid recruiter ID." });
    }

    if (
      typeof status !== "string" ||
      !RECRUITER_VERIFICATION_STATUSES.includes(status) ||
      status === "pending"
    ) {
      return res.status(400).json({
        message: "Verification status must be 'approved' or 'rejected'.",
      });
    }

    const recruiter = await User.findById(id).select("-password");
    if (!recruiter) {
      return res.status(404).json({ message: "Recruiter not found." });
    }

    if (recruiter.role !== "recruiter") {
      return res.status(400).json({
        message: "Verification status applies only to recruiter accounts.",
      });
    }

    recruiter.recruiterVerificationStatus = status;
    await recruiter.save();

    return res.json({
      message:
        status === "approved"
          ? "Recruiter approved successfully."
          : "Recruiter verification rejected.",
      recruiter: recruiter.toSafeJSON(),
    });
  } catch (error) {
    console.error("Admin update recruiter verification error:", error);
    return res
      .status(500)
      .json({ message: "Could not update recruiter verification status." });
  }
});

module.exports = router;
