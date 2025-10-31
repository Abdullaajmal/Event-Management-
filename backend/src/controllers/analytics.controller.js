const Expo = require("../models/Expo");
const Booth = require("../models/Booth");
const Session = require("../models/Session");
const SessionRegistration = require("../models/SessionRegistration");
const Booking = require("../models/Booking");

exports.getOverview = async (req, res) => {
    const expoId = req.params.expoId;
    const [boothCount, assignedBooths, sessionCount, regAgg, bookingCount] = await Promise.all([
        Booth.countDocuments({ expo: expoId }),
        Booth.countDocuments({ expo: expoId, isAvailable: false }),
        Session.countDocuments({ expo: expoId }),
        SessionRegistration.aggregate([
            { $match: { } },
            { $group: { _id: "$session", registrations: { $sum: 1 } } }
        ]),
        Booking.countDocuments({ })
    ]);

    res.json({
        booths: { total: boothCount, assigned: assignedBooths },
        sessions: { total: sessionCount, registrationsBySession: regAgg },
        bookings: { total: bookingCount }
    });
};





