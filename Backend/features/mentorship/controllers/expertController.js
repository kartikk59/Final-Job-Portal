import {
  getExpertsStore,
  getExpertByIdStore,
  createApplicationStore,
  createExpertFromApplicationStore,
} from '../services/dataStore.js';

const VALID_DOMAINS = [
  'Software Engineering',
  'Cloud & DevOps',
  'AI & Machine Learning',
  'Product Management',
  'UI/UX Design',
  'Data Science & Analytics',
];

const VALID_SERVICES = [
  'Mock Interview',
  'Career Guidance',
  'Resume Review',
  'Advanced Technical Interview',
];

function parseListField(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || '').trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item || '').trim()).filter(Boolean);
        }
      } catch {
        // Fall through to comma-split
      }
    }
    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * @desc    Get all experts with search, domain, service type, and price filtering
 * @route   GET /api/experts
 * @access  Public
 */
export async function getExperts(req, res, next) {
  try {
    const { search, domain, serviceType, priceRange } = req.query;

    const experts = await getExpertsStore({
      search,
      domain,
      serviceType,
      priceRange,
    });

    res.status(200).json({
      success: true,
      count: experts.length,
      data: experts,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get single expert by MongoDB _id or custom ID
 * @route   GET /api/experts/:id
 * @access  Public
 */
export async function getExpertById(req, res, next) {
  try {
    const { id } = req.params;
    const expert = await getExpertByIdStore(id);

    if (!expert) {
      return res.status(404).json({
        success: false,
        message: `Expert profile not found with ID "${id}".`,
      });
    }

    res.status(200).json({
      success: true,
      data: expert,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get expert available time slots
 * @route   GET /api/experts/:id/availability
 * @access  Public
 */
export async function getExpertAvailability(req, res, next) {
  try {
    const { id } = req.params;
    const expert = await getExpertByIdStore(id);

    if (!expert) {
      return res.status(404).json({
        success: false,
        message: 'Expert not found',
      });
    }

    res.status(200).json({
      success: true,
      data: expert.availableSlots || [],
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Submit Become a Mentor application and register mentor profile (Free sessions)
 * @route   POST /api/experts/apply
 * @access  Public / Optional Auth
 */
export async function applyAsMentor(req, res, next) {
  try {
    const {
      fullName,
      email,
      company,
      designation,
      experienceYears,
      domain,
      skills,
      bio,
      linkedinUrl,
      servicesOffered,
    } = req.body;

    if (
      !fullName?.trim() ||
      !email?.trim() ||
      !company?.trim() ||
      !designation?.trim() ||
      experienceYears === undefined ||
      experienceYears === '' ||
      !domain?.trim() ||
      !bio?.trim() ||
      !linkedinUrl?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required mentor application fields.',
      });
    }

    const parsedExp = Number(experienceYears);
    if (Number.isNaN(parsedExp) || parsedExp < 0) {
      return res.status(400).json({
        success: false,
        message: 'Experience must be a valid non-negative number of years.',
      });
    }

    if (!VALID_DOMAINS.includes(domain.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid mentorship domain.',
      });
    }

    const parsedSkills = parseListField(skills);
    if (parsedSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one area of expertise / skill.',
      });
    }

    const parsedServices = parseListField(servicesOffered).filter((s) => VALID_SERVICES.includes(s));
    if (parsedServices.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one session type you can offer.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your resume (PDF, DOC, or DOCX).',
      });
    }

    const resumePath = `/uploads/${req.file.filename}`;
    const applicationData = {
      applicant: req.user?._id || undefined,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      company: company.trim(),
      designation: designation.trim(),
      experienceYears: parsedExp,
      domain: domain.trim(),
      skills: parsedSkills,
      bio: bio.trim(),
      motivation: bio.trim(),
      linkedinUrl: linkedinUrl.trim(),
      servicesOffered: parsedServices,
      sessionFeeExpectation: 0,
      resumePath,
      resumeOriginalName: req.file.originalname,
      status: 'Approved',
      reviewedAt: new Date(),
    };

    const application = await createApplicationStore(applicationData);
    const expert = await createExpertFromApplicationStore(application);

    res.status(201).json({
      success: true,
      message: 'Welcome aboard! Your mentor profile is now live on CareerHub.',
      data: {
        application,
        expert,
      },
    });
  } catch (error) {
    next(error);
  }
}
