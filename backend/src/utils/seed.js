import dotenv from "dotenv";
import bcrypt from "bcrypt";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Event from "../models/Event.js";

dotenv.config();

const seedUser = async ({ fullName, email, password, role, organization = "" }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`${role} user already exists:`, email);
    return existing;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    fullName,
    email,
    passwordHash,
    role,
    organization,
    refreshTokens: [],
  });
  console.log(`${role} user created:`, email);
  return user;
};

// Demo events for the public Events page. Keyed by title so re-running is safe.
// Dates are offsets from today rather than fixed calendar days: a hard-coded
// list goes stale within weeks, and then the one thing the site has to show -
// an event you can register for - reads as finished.
const dayOffset = (days, hourUtc) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hourUtc, 0, 0, 0);
  return d.toISOString();
};

const demoEvents = [
  {
    title: "NTW 2026 — National Training Week (AI for National Transformation)",
    description:
      "Hormuud University's flagship 6-day, 26-session National Training Week (ntw.hu.edu.so) under the theme 'Artificial Intelligence for Academic & National Transformation.' Co-organized with the Ministry of Communications and Technology, UNESCO, Hormuud Telecom, ITU, Salaam Somali Bank, Hormuud Salaam Foundation, WAAFI, Tabarak ICT Solutions, TikTok, and Smart Africa Alliance — issuing verifiable QR Certificates of Participation.",
    location: "Daru Shura Campus (Villa Baidoa) & Online · ntw.hu.edu.so",
    category: "Artificial Intelligence",
    coverImageUrl: "/media/hu/ntw-hero.png",
    capacity: 450,
    isPremium: false,
    startDateTime: dayOffset(5, 8),
    endDateTime: dayOffset(10, 17),
  },
  {
    title: "HUMC 2026 — Hormuud University International Hybrid Multidisciplinary Conference",
    description:
      "Hormuud University's premier annual international hybrid conference (humc.hu.edu.so) chaired by VC Prof. Dr. Abdi Omar Shuriye under the theme 'Transforming Somalia's Education in the Era of Artificial Intelligence: Challenges and Solutions.' Sponsored by Hormuud Telecom and BECO with submissions in English, Arabic, and Somali, double-blind peer review, and international journal publication.",
    location: "Jazeera Palace Hotel, Mogadishu, Somalia · Hybrid",
    category: "Education",
    coverImageUrl: "/media/hu/humc-delegates.jpg",
    capacity: 350,
    isPremium: true,
    currency: "USD",
    plans: [
      { name: "Postgraduate Student Pass", price: 25, description: "Official HUMC 2026 postgraduate scholar pass & verifiable certificate." },
      { name: "HU Staff & Online Presenter Pass", price: 50, description: "Hormuud University staff, portfolio companies & online paper presenters." },
      { name: "Local / National Delegate Pass", price: 100, description: "Full in-person access at Jazeera Palace Hotel & published proceedings." },
    ],
    startDateTime: dayOffset(11, 9),
    endDateTime: dayOffset(12, 17),
  },
  {
    title: "Arkaan Leadership & Innovation Forum × Hormuud University",
    description:
      "Joint flagship youth leadership and innovation convening with Arkaan (arkaan.so — 'Bridging the Gap. Building what comes next.'). Hormuud University delegations led by Deputy VC of Research & Innovation Dr. Mohamed Abdullahi Januune join Arkaan Leadership & Innovation Hub, Arkaan Academy, and TiknoHub for the Leadership & Innovation Summit, AI Talents sessions, and Taxanaha Waaya-Arag expert panels.",
    location: "Arkaan Leadership & Innovation Hub, KM4, Mogadishu, Somalia",
    category: "Business",
    coverImageUrl: "/media/hu/arkaan-hu.webp",
    capacity: 300,
    isPremium: false,
    startDateTime: dayOffset(15, 9),
    endDateTime: dayOffset(15, 17),
  },
  {
    title: "Xafladda Qalinjabinta Dufcadda 13aad — Class of 2026 Convocation",
    description:
      "Hormuud University's 13th Annual Graduation Ceremony celebrating graduating cohorts across Engineering, Computer Science & IT, Medicine & Health Sciences, Economics, Geology, Humanities, Agriculture, and Islamic Heritage. Join faculty, university leadership, families, and partners at Darul Hikmah Campus.",
    location: "Darul Hikmah Campus (KM-13), Mogadishu, Somalia",
    category: "Education",
    coverImageUrl: "/media/hu/graduation-2026.png",
    capacity: 600,
    isPremium: false,
    startDateTime: dayOffset(21, 5),
    endDateTime: dayOffset(21, 15),
  },
  {
    title: "Hormuud University Research Dialogue & Academic Publishing Forum",
    description:
      "Strengthening Somali academic journals and addressing global publishing barriers. Convened by Hormuud University Research Center (HURC) with the Ministry of Education, Culture and Higher Education, SomaliREN, and partner universities in Mogadishu.",
    location: "Daru Shura Campus (Villa Baidoa), Mogadishu, Somalia",
    category: "Education",
    coverImageUrl: "/media/hu/journals-launch.png",
    capacity: 220,
    isPremium: false,
    startDateTime: dayOffset(8, 9),
    endDateTime: dayOffset(8, 16),
  },
  {
    title: "HU Engineering & Renewable Energy Laboratory Workshop",
    description:
      "Hands-on technical workshop hosted by the Faculty of Engineering covering solar PV microgrids, battery storage design for Somali cities, electrical systems testing, and civil infrastructure resilience inside Hormuud University's engineering laboratories.",
    location: "Engineering & Electronics Labs, Darul Hikmah Campus (KM-13), Mogadishu",
    category: "Workshops",
    coverImageUrl: "/media/hu/hu-engr-labs.jpg",
    capacity: 100,
    isPremium: true,
    currency: "USD",
    plans: [
      { name: "HU Student Pass", price: 0, description: "Complimentary access for enrolled Hormuud University students." },
      { name: "External Engineer & Certificate Pass", price: 20, description: "Full lab sessions, renewable energy toolkit & official HU certificate." },
    ],
    startDateTime: dayOffset(12, 9),
    endDateTime: dayOffset(13, 16),
  },
  {
    title: "HU Computer Science, AI & Cybersecurity Hackathon",
    description:
      "A 48-hour build weekend by the Faculty of Computer Science & Information Technology. Student teams prototype Somali-language AI assistants, IoT campus sensors, and cybersecurity defense tools mentored by HU faculty and industry engineers.",
    location: "Darul 'Ilm Campus (Banaadir), Mogadishu, Somalia",
    category: "Hackathons",
    coverImageUrl: "/media/hu/hu-electronics-lab.jpg",
    capacity: 120,
    isPremium: false,
    startDateTime: dayOffset(16, 9),
    endDateTime: dayOffset(18, 17),
  },
  {
    title: "Global Academic Partnerships & International Research Symposium",
    description:
      "Celebrating Hormuud University's international collaborations with the University of Ghana, Seoul National University, and regional research networks. Features keynote panels on climate resilience, migration studies, and cross-border scholarship.",
    location: "Darul Hikmah Auditorium (KM-13), Mogadishu, Somalia",
    category: "Artificial Intelligence",
    coverImageUrl: "/media/hu/ghana-mou.png",
    capacity: 250,
    isPremium: true,
    currency: "USD",
    plans: [
      { name: "Faculty & Student Pass", price: 0, description: "Free entry with valid university ID." },
      { name: "Delegate & Research Proceedings Pass", price: 35, description: "Full access, printed journal proceedings & executive luncheon." },
    ],
    startDateTime: dayOffset(27, 9),
    endDateTime: dayOffset(28, 16),
  },
  {
    title: "HU Career Guidance, Leadership & Sharia Ethics Forum",
    description:
      "Hosted by Student Affairs and the Faculty of Sharia & Leadership. Connects final-year students and alumni with employers, career counselors, and scholars on ethical leadership, entrepreneurship, and professional readiness in Somalia.",
    location: "Darul 'Ilm Campus Library Hall (Banaadir), Mogadishu, Somalia",
    category: "Islamic Studies",
    coverImageUrl: "/media/hu/hu-career.jpg",
    capacity: 280,
    isPremium: false,
    startDateTime: dayOffset(33, 10),
    endDateTime: dayOffset(33, 17),
  },
];

const seedEvents = async (createdBy) => {
  for (const event of demoEvents) {
    // includeDeleted, otherwise trashing a demo event would make the next run
    // create a second copy of it under the same title.
    const existing = await Event.findOne({ title: event.title }).setOptions({ includeDeleted: true });
    if (existing) {
      // Demo dates are offsets from today, so a re-run refreshes them. Without
      // this the first seeded copy keeps ageing until every event on the
      // public page has finished. Only the demo content is rewritten - status,
      // publication and the check-in door stay whatever an admin set.
      if (!existing.deletedAt) {
        existing.startDateTime = new Date(event.startDateTime);
        existing.endDateTime = new Date(event.endDateTime);
        existing.description = event.description;
        existing.location = event.location;
        existing.coverImageUrl = event.coverImageUrl;
        existing.category = event.category || "Technology";
        existing.capacity = event.capacity ?? null;
        existing.isPremium = Boolean(event.isPremium);
        if (event.plans) existing.plans = event.plans;
        await existing.save();
      }
      console.log(
        existing.deletedAt
          ? `event is in the trash, left alone: ${event.title}`
          : `event dates refreshed: ${event.title}`
      );
      continue;
    }

    await Event.create({
      ...event,
      startDateTime: new Date(event.startDateTime),
      endDateTime: new Date(event.endDateTime),
      visibility: "public",
      published: true,
      status: "registration-open",
      createdBy,
    });
    console.log("event created:", event.title);
  }
};

const seed = async () => {
  await connectDB();

  const admin = await seedUser({
    fullName: "System Admin (Maamulka)",
    email: "admin@example.com",
    password: "Admin123!",
    role: "admin",
  });

  const organizer = await seedUser({
    fullName: "Jama Musse",
    email: "organizer@example.com",
    password: "Organizer123!",
    role: "organizer",
    organization: "Kulan Media & Somali Events Co.",
  });

  await seedUser({
    fullName: "Astaan Media Team",
    email: "photographer@example.com",
    password: "Photo123!",
    role: "photographer",
  });

  // Deliberately left unregistered so the register -> check-in -> gallery
  // flow can be demonstrated from the beginning.
  await seedUser({
    fullName: "Amina Farah",
    email: "attendee@example.com",
    password: "Attend123!",
    role: "attendee",
  });

  await seedEvents(organizer._id || admin._id);

  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

