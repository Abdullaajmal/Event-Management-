const Expo = require("../models/Expo");
const Booth = require("../models/Booth");
const Session = require("../models/Session");
const SessionRegistration = require("../models/SessionRegistration");
const Booking = require("../models/Booking");
const ExhibitorApplication = require("../models/ExhibitorApplication");
const Message = require("../models/Message");
const Feedback = require("../models/Feedback");

exports.getOverview = async (req, res) => {
    try {
        const expoId = req.params.expoId;
        const expo = await Expo.findById(expoId);
        if (!expo) return res.status(404).json({ message: "Expo not found" });

        const [boothCount, assignedBooths, sessionCount, regAgg, bookingCount, exhibitorCount, messageCount, feedbackCount] = await Promise.all([
            Booth.countDocuments({ expo: expoId }),
            Booth.countDocuments({ expo: expoId, isAvailable: false }),
            Session.countDocuments({ expo: expoId }),
            SessionRegistration.aggregate([
                { $match: { status: "registered" } },
                { $lookup: { from: "sessions", localField: "session", foreignField: "_id", as: "sessionInfo" } },
                { $unwind: "$sessionInfo" },
                { $match: { "sessionInfo.expo": expo._id } },
                { $group: { _id: "$session", registrations: { $sum: 1 } } },
                { $lookup: { from: "sessions", localField: "_id", foreignField: "_id", as: "session" } },
                { $unwind: "$session" },
                { $project: { sessionTitle: "$session.title", registrations: 1 } }
            ]),
            Booking.countDocuments({}),
            ExhibitorApplication.countDocuments({ expo: expoId, status: "approved" }),
            Message.countDocuments({ expo: expoId }),
            Feedback.countDocuments({ expo: expoId })
        ]);

        // Get booth occupancy rate
        const occupancyRate = boothCount > 0 ? ((assignedBooths / boothCount) * 100).toFixed(1) : 0;

        // Get session popularity
        const sessions = await Session.find({ expo: expoId }).populate("speaker").lean();
        const sessionRegistrations = await SessionRegistration.aggregate([
            { $match: { status: "registered" } },
            { $lookup: { from: "sessions", localField: "session", foreignField: "_id", as: "sessionInfo" } },
            { $unwind: "$sessionInfo" },
            { $match: { "sessionInfo.expo": expo._id } },
            { $group: { _id: "$session", count: { $sum: 1 } } }
        ]);

        const sessionsWithRegs = sessions.map(s => {
            const reg = sessionRegistrations.find(r => String(r._id) === String(s._id));
            return { ...s, registrations: reg ? reg.count : 0 };
        }).sort((a, b) => b.registrations - a.registrations);

        res.json({
            expo: {
                title: expo.title,
                status: expo.status,
                dateStart: expo.dateStart,
                dateEnd: expo.dateEnd
            },
            booths: { 
                total: boothCount, 
                assigned: assignedBooths,
                available: boothCount - assignedBooths,
                occupancyRate: parseFloat(occupancyRate)
            },
            sessions: { 
                total: sessionCount, 
                registrationsBySession: sessionsWithRegs.slice(0, 10).map(s => ({
                    title: s.title,
                    registrations: s.registrations
                })),
                totalRegistrations: sessionRegistrations.reduce((sum, r) => sum + r.count, 0)
            },
            exhibitors: {
                total: exhibitorCount
            },
            engagement: {
                messages: messageCount,
                feedback: feedbackCount
            },
            bookings: { total: bookingCount }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};








