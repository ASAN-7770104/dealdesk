// Fills the database with sample data so the app can be shown right away.
// Run: node seed.js   (WARNING: deletes all existing users, clients, deals and activities)
// All companies and people below are invented.
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Client from "./models/Client.js";
import Deal from "./models/Deal.js";
import Activity from "./models/Activity.js";
import User from "./models/User.js";

const DAY = 24 * 60 * 60 * 1000;
// Date relative to today: daysFromNow(-10) is ten days ago
const daysFromNow = (days) => new Date(Date.now() + days * DAY);

// Test accounts for the demo (also listed in README.md). Passwords are hashed with bcrypt below.
const users = [
  { name: "Admin User", email: "admin@dealdesk.test", password: "Admin12345", role: "admin" },
  { name: "Manager User", email: "manager@dealdesk.test", password: "Manager12345", role: "manager" },
];

const clients = [
  { company: "Steppe Coffee Roasters", contactName: "Aruzhan Bekova", email: "aruzhan@steppecoffee.kz", phone: "+7 701 111 2233", industry: "retail" },
  { company: "Nomad Logistics", contactName: "Daniyar Sarsenov", email: "d.sarsenov@nomadlog.kz", phone: "+7 702 222 3344", industry: "services" },
  { company: "Altyn Print", contactName: "Madina Ospanova", email: "madina@altynprint.kz", phone: "+7 705 333 4455", industry: "manufacturing" },
  { company: "ByteForge Studio", contactName: "Timur Akhmetov", email: "timur@byteforge.io", phone: "+7 707 444 5566", industry: "IT" },
  { company: "Green Valley Market", contactName: "Saule Nurlanova", email: "saule@greenvalley.kz", phone: "+7 708 555 6677", industry: "retail" },
  { company: "Kazakh Craft Furniture", contactName: "Yerlan Zhumabayev", email: "yerlan@kzcraft.kz", phone: "+7 747 666 7788", industry: "manufacturing" },
  { company: "CloudNest Hosting", contactName: "Aigerim Tulegenova", email: "aigerim@cloudnest.kz", phone: "+7 771 777 8899", industry: "IT" },
  { company: "Sunrise Dental Clinic", contactName: "Bauyrzhan Kairatov", email: "info@sunrisedental.kz", phone: "+7 775 888 9900", industry: "services" },
  { company: "Tengri Sports", contactName: "Dana Abenova", email: "dana@tengrisports.kz", phone: "+7 776 999 0011", industry: "retail" },
  { company: "Orda Consulting", contactName: "Nursultan Ermekov", email: "n.ermekov@ordaconsult.kz", phone: "+7 777 101 2020", industry: "services" },
  { company: "Pixel Bakery", contactName: "Kamila Rakhimova", email: "kamila@pixelbakery.kz", phone: "+7 778 202 3030", industry: "retail" },
  { company: "SteelLine Parts", contactName: "Askar Mukhamedov", email: "askar@steelline.kz", phone: "+7 700 303 4040", industry: "manufacturing" },
  { company: "EduSpark Online", contactName: "Zhanna Seitkali", email: "zhanna@eduspark.kz", phone: "+7 701 404 5050", industry: "IT" },
  { company: "Almaty Event Hall", contactName: "Ruslan Iskakov", email: "events@almatyhall.kz", phone: "+7 702 505 6060", industry: "services" },
  { company: "Silk Road Textiles", contactName: "Gulnara Amanova", email: "gulnara@silkroadtex.kz", phone: "+7 705 606 7070", industry: "other" },
];

// clientIndex points into the clients array above
const deals = [
  { title: "Office coffee subscription", clientIndex: 0, amount: 450000, currency: "KZT", stage: "won", closeDate: daysFromNow(-20) },
  { title: "Fleet tracking software", clientIndex: 1, amount: 12000, currency: "USD", stage: "negotiation", closeDate: daysFromNow(14) },
  { title: "Annual printing contract", clientIndex: 2, amount: 2800000, currency: "KZT", stage: "proposal", closeDate: daysFromNow(21) },
  { title: "Website redesign", clientIndex: 3, amount: 1500000, currency: "KZT", stage: "lead", closeDate: daysFromNow(45) },
  { title: "POS terminals for 3 stores", clientIndex: 4, amount: 3600000, currency: "KZT", stage: "negotiation", closeDate: daysFromNow(10) },
  { title: "Showroom furniture order", clientIndex: 5, amount: 8000, currency: "EUR", stage: "won", closeDate: daysFromNow(-5) },
  { title: "Managed server migration", clientIndex: 6, amount: 9500, currency: "USD", stage: "proposal", closeDate: daysFromNow(30) },
  { title: "Patient CRM setup", clientIndex: 7, amount: 1200000, currency: "KZT", stage: "lead", closeDate: daysFromNow(60) },
  { title: "Team uniforms", clientIndex: 8, amount: 950000, currency: "KZT", stage: "lost", closeDate: daysFromNow(-12) },
  { title: "Sales training workshop", clientIndex: 9, amount: 700000, currency: "KZT", stage: "won", closeDate: daysFromNow(-30) },
  { title: "Loyalty card program", clientIndex: 10, amount: 600000, currency: "KZT", stage: "negotiation", closeDate: daysFromNow(7) },
  { title: "Raw steel supply Q1", clientIndex: 11, amount: 25000, currency: "USD", stage: "proposal", closeDate: daysFromNow(25) },
  { title: "LMS licence for 200 users", clientIndex: 12, amount: 4000, currency: "USD", stage: "lead", closeDate: daysFromNow(40) },
  { title: "New Year corporate party", clientIndex: 13, amount: 5200000, currency: "KZT", stage: "won", closeDate: daysFromNow(-2) },
  { title: "Export packaging", clientIndex: 14, amount: 6500, currency: "EUR", stage: "negotiation", closeDate: daysFromNow(18) },
  { title: "Second coffee point", clientIndex: 0, amount: 300000, currency: "KZT", stage: "lead", closeDate: daysFromNow(50) },
  { title: "Warehouse barcode scanners", clientIndex: 1, amount: 1800000, currency: "KZT", stage: "lost", closeDate: daysFromNow(-8) },
  { title: "Mobile app MVP", clientIndex: 3, amount: 20000, currency: "USD", stage: "proposal", closeDate: daysFromNow(35) },
  { title: "Backup service", clientIndex: 6, amount: 250000, currency: "KZT", stage: "won", closeDate: daysFromNow(-15) },
  { title: "Spring conference booking", clientIndex: 13, amount: 3100000, currency: "KZT", stage: "negotiation", closeDate: daysFromNow(28) },
];

// dealIndex points into the deals array above
const activities = [
  { dealIndex: 1, type: "call", note: "Discuss number of trucks and pricing per vehicle", dueDate: daysFromNow(2) },
  { dealIndex: 1, type: "email", note: "Send demo video", dueDate: daysFromNow(-1), done: true },
  { dealIndex: 2, type: "meeting", note: "Present paper samples at their office", dueDate: daysFromNow(4) },
  { dealIndex: 3, type: "call", note: "First intro call", dueDate: daysFromNow(1) },
  { dealIndex: 4, type: "meeting", note: "Visit the main store", dueDate: daysFromNow(3) },
  { dealIndex: 4, type: "task", note: "Prepare installation plan", dueDate: daysFromNow(6) },
  { dealIndex: 6, type: "email", note: "Send migration checklist", dueDate: daysFromNow(-3), done: true },
  { dealIndex: 6, type: "call", note: "Answer security questions", dueDate: daysFromNow(5) },
  { dealIndex: 7, type: "email", note: "Send case study of another clinic", dueDate: daysFromNow(-4) }, // overdue
  { dealIndex: 10, type: "call", note: "Agree on card design", dueDate: daysFromNow(2) },
  { dealIndex: 11, type: "task", note: "Get price from supplier", dueDate: daysFromNow(-2), done: true },
  { dealIndex: 11, type: "meeting", note: "Sign NDA", dueDate: daysFromNow(9) },
  { dealIndex: 12, type: "email", note: "Send licence options", dueDate: daysFromNow(3) },
  { dealIndex: 14, type: "call", note: "Confirm box sizes", dueDate: daysFromNow(1) },
  { dealIndex: 15, type: "task", note: "Check new location", dueDate: daysFromNow(12) },
  { dealIndex: 17, type: "meeting", note: "Scope workshop for MVP", dueDate: daysFromNow(6) },
  { dealIndex: 17, type: "email", note: "Send estimate", dueDate: daysFromNow(10) },
  { dealIndex: 19, type: "call", note: "Confirm number of guests", dueDate: daysFromNow(4) },
  { dealIndex: 13, type: "task", note: "Send invoice", dueDate: daysFromNow(-1), done: true },
  { dealIndex: 0, type: "call", note: "Ask for a review", dueDate: daysFromNow(-10), done: true },
];

async function seed() {
  await connectDB();

  // Children first, so there are never activities pointing to deleted deals
  await Activity.deleteMany({});
  await Deal.deleteMany({});
  await Client.deleteMany({});
  await User.deleteMany({});

  const createdUsers = await User.insertMany(
    await Promise.all(
      users.map(async ({ password, ...user }) => ({ ...user, passwordHash: await User.hashPassword(password) }))
    )
  );

  const createdClients = await Client.insertMany(clients);

  // Replace the array index with the real ObjectId of the client
  const createdDeals = await Deal.insertMany(
    deals.map(({ clientIndex, ...deal }, i) => ({
      ...deal,
      client: createdClients[clientIndex]._id,
      owner: createdUsers[i % createdUsers.length]._id, // deals are split between the two users
    }))
  );

  await Activity.insertMany(
    activities.map(({ dealIndex, ...activity }) => ({ ...activity, deal: createdDeals[dealIndex]._id }))
  );

  console.log(`Seeded ${createdUsers.length} users, ${createdClients.length} clients, ${createdDeals.length} deals, ${activities.length} activities.`);
}

seed()
  .catch((err) => {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
