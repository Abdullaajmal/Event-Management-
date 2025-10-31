const User = require("../models/User");
const Expo = require("../models/Expo");
const Event = require("../models/Event");
const Booth = require("../models/Booth");
const Session = require("../models/Session");

exports.seed = async (req, res) => {
  const out = {};
  // Create organizer if missing
  let organizer = await User.findOne({ email: "organizer@example.com" });
  if (!organizer) organizer = await User.create({ name: "Organizer", email: "organizer@example.com", password: "password", role: "organizer" });
  out.organizer = organizer._id;

  // Expos
  let expos = await Expo.find({}).limit(1);
  if (expos.length === 0) {
    expos = await Expo.create([
      { title: "Tech Expo 2026", location: "Karachi Expo Center", description: "Annual tech showcase", dateStart: new Date(Date.now()+86400000*7), dateEnd: new Date(Date.now()+86400000*9), status: "published", createdBy: organizer._id },
      { title: "Health & Wellness Fair", location: "Lahore", description: "Healthcare innovations", dateStart: new Date(Date.now()+86400000*14), dateEnd: new Date(Date.now()+86400000*15), status: "draft", createdBy: organizer._id },
    ]);
  }
  out.expos = expos.map(e => e._id);

  // Events
  const hasEvents = await Event.countDocuments();
  if (!hasEvents) {
    await Event.create([
      { title: "AI Summit", date: new Date(Date.now()+86400000*8), location: "Hall A", seatsAvailable: 120 },
      { title: "Cybersecurity Talk", date: new Date(Date.now()+86400000*10), location: "Hall B", seatsAvailable: 80 },
    ]);
  }

  // Booths
  for (const expo of expos) {
    const boothCount = await Booth.countDocuments({ expo: expo._id });
    if (boothCount === 0) {
      const toCreate = Array.from({ length: 12 }).map((_, i) => ({ expo: expo._id, number: String(i + 1), isAvailable: true }));
      await Booth.create(toCreate);
    }
  }

  // Sessions
  for (const expo of expos) {
    const sessionCount = await Session.countDocuments({ expo: expo._id });
    if (sessionCount === 0) {
      const s1Start = new Date(Date.now()+86400000*7+3600000);
      const s1End = new Date(s1Start.getTime()+3600000);
      const s2Start = new Date(Date.now()+86400000*7+7200000);
      const s2End = new Date(s2Start.getTime()+3600000);
      await Session.create([
        { expo: expo._id, title: "Opening Keynote", startTime: s1Start, endTime: s1End, location: "Main Stage" },
        { expo: expo._id, title: "Panel: Future of Tech", startTime: s2Start, endTime: s2End, location: "Hall C" },
      ]);
    }
  }

  res.json({ message: "Seeded", ...out });
};


