import {
  getExpertByIdStore,
  getExpertsByUserStore,
  checkBookingConflict,
  createBookingStore,
  getBookingsStore,
  getBookingByIdStore,
  updateBookingStore,
} from '../services/dataStore.js';

async function canAccessBooking(booking, user) {
  if (!booking || !user) return { allowed: false, role: null };
  if (user.role === 'admin') return { allowed: true, role: 'admin' };

  const userId = String(user._id || user.id || '');
  const userEmail = String(user.email || '').toLowerCase();

  const isCandidate =
    (booking.student && String(booking.student) === userId) ||
    (userEmail && String(booking.studentEmail || '').toLowerCase() === userEmail);

  const mentorExperts = await getExpertsByUserStore({ userId, email: userEmail });
  const mentorExpertIds = mentorExperts.map((e) => String(e._id || e.id));
  const isMentor = mentorExpertIds.includes(String(booking.expert));

  return {
    allowed: isCandidate || isMentor,
    isCandidate,
    isMentor,
  };
}

/**
 * @desc    Create a new booking with simulated payment details
 * @route   POST /api/bookings
 * @access  Protected (Student)
 */
export async function createBooking(req, res, next) {
  try {
    const {
      expertId,
      serviceType,
      date,
      time,
      targetRole,
      studentName,
      studentEmail,
      studentPhone,
      notes,
      paymentMethod,
      transactionRef,
    } = req.body;

    if (!expertId || !serviceType || !date || !time || !targetRole) {
      return res.status(400).json({
        success: false,
        message: 'Please provide expertId, serviceType, date, time, and targetRole.',
      });
    }

    const expert = await getExpertByIdStore(expertId);
    if (!expert) {
      return res.status(404).json({
        success: false,
        message: `Expert not found with ID ${expertId}`,
      });
    }

    const service = expert.services?.find((s) => s.name === serviceType);
    if (!service) {
      return res.status(400).json({
        success: false,
        message: `Expert does not offer the "${serviceType}" service.`,
      });
    }

    const dateSlots = expert.availableSlots?.find((slot) => slot.date === date.trim());
    if (!dateSlots?.times.includes(time.trim())) {
      return res.status(400).json({
        success: false,
        message: 'That session time is not available. Please choose one of the listed slots.',
      });
    }
    if (!studentPhone?.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a phone number for the booking.' });
    }

    const existingConflict = await checkBookingConflict(expertId, date, time);
    if (existingConflict) {
      return res.status(409).json({
        success: false,
        message: `Conflict: This time slot (${date} at ${time}) is already booked for ${expert.name}. Please select an alternate date or time slot.`,
      });
    }

    const authenticatedStudentId = req.user ? req.user._id : null;
    const bookingPayload = {
      student: authenticatedStudentId,
      studentName: req.user.name,
      studentEmail: req.user.email.toLowerCase(),
      studentPhone: studentPhone.trim(),
      targetRole: targetRole.trim(),
      notes: notes?.trim() || '',
      expert: expert._id,
      expertName: expert.name,
      expertCompany: expert.company,
      expertDesignation: expert.designation,
      expertAvatarUrl: expert.avatarUrl,
      serviceType: service.name,
      date: date.trim(),
      time: time.trim(),
      durationMinutes: service.durationMinutes,
      priceINR: 0,
      status: 'confirmed',
      paymentStatus: 'Free',
      transactionRef: 'FREE-SESSION',
      paymentMethod: 'Free Session',
      meetingLink: 'https://meet.google.com/demo-hub-live',
    };

    const newBooking = await createBookingStore(bookingPayload);

    res.status(201).json({
      success: true,
      message: 'Mentorship session booked successfully (Free).',
      data: newBooking,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get bookings for the currently authenticated user (both candidate and mentor)
 * @route   GET /api/bookings/my
 * @access  Protected
 */
export async function getMyBookings(req, res, next) {
  try {
    const userId = req.user?._id;
    const userEmail = req.user?.email?.toLowerCase();

    const candidateFilter = {};
    if (userId || userEmail) {
      candidateFilter.$or = [
        ...(userId ? [{ student: userId }] : []),
        ...(userEmail ? [{ studentEmail: userEmail }] : []),
      ];
    }

    const candidateBookings = await getBookingsStore(candidateFilter);

    const mentorExperts = await getExpertsByUserStore({ userId, email: userEmail });
    const mentorExpertIds = mentorExperts.map((e) => e._id || e.id).filter(Boolean);
    const mentorBookings =
      mentorExpertIds.length > 0
        ? await getBookingsStore({ expert: { $in: mentorExpertIds } })
        : [];

    res.status(200).json({
      success: true,
      count: candidateBookings.length,
      data: candidateBookings,
      candidateBookings,
      mentorBookings,
      isMentor: mentorExperts.length > 0,
      mentorProfiles: mentorExperts,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Cancel an existing booking
 * @route   PATCH /api/bookings/:id/cancel
 * @access  Protected (Owner candidate, Mentor, or Admin)
 */
export async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await getBookingByIdStore(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const access = await canAccessBooking(booking, req.user);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking.',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This booking has already been cancelled.',
      });
    }

    const updated = await updateBookingStore(id, {
      status: 'cancelled',
      paymentStatus: 'Free',
    });

    res.status(200).json({
      success: true,
      message: 'Booking successfully cancelled.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Mark a booking as completed
 * @route   PATCH /api/bookings/:id/complete
 * @access  Protected (Mentor or Admin)
 */
export async function completeBooking(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await getBookingByIdStore(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const access = await canAccessBooking(booking, req.user);
    if (!access.isMentor && access.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned mentor can mark this session completed.',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cancelled bookings cannot be marked completed.',
      });
    }

    const updated = await updateBookingStore(id, { status: 'completed' });

    res.status(200).json({
      success: true,
      message: 'Session marked as completed.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Reschedule a booking to a new date and time
 * @route   PATCH /api/bookings/:id/reschedule
 * @access  Protected (Owner candidate, Mentor, or Admin)
 */
export async function rescheduleBooking(req, res, next) {
  try {
    const { id } = req.params;
    const { newDate, newTime } = req.body;

    if (!newDate || !newTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide newDate and newTime.',
      });
    }

    const booking = await getBookingByIdStore(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const access = await canAccessBooking(booking, req.user);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to reschedule this booking.',
      });
    }

    // Check conflict for new slot
    const conflict = await checkBookingConflict(booking.expert, newDate, newTime);
    if (conflict && String(conflict._id) !== String(booking._id)) {
      return res.status(409).json({
        success: false,
        message: `Conflict: Slot ${newDate} at ${newTime} is already booked. Please choose another time.`,
      });
    }

    const updated = await updateBookingStore(id, {
      date: newDate.trim(),
      time: newTime.trim(),
      status: 'rescheduled',
    });

    res.status(200).json({
      success: true,
      message: 'Booking rescheduled successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}
