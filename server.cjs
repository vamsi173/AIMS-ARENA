const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const dotenv = require('dotenv');

// Load env vars from .env.local first, then .env as a fallback
dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware - Increase payload limit
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' })); // Increase from default (100kb) to 10mb
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// Schemas and Models
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  department: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], required: true },
  password: { type: String, required: true },
  points: { type: Number, default: 0 },
  badges: { type: [String], default: [] },
  email: { type: String },
  phone: { type: String },
  profilePic: { type: String } // Add profilePic field
});
userSchema.index({ name: 1 }, { unique: true });
const User = mongoose.model('User', userSchema);

const sportSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  imageUrl: { type: String, required: true },
});
const Sport = mongoose.model('Sport', sportSchema);

const eventSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  description: { type: String, required: true },
  sport: { type: String, required: true },
});
const SportEvent = mongoose.model('SportEvent', eventSchema);

const bookingSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  department: { type: String, required: true },
  bookedBy: { type: String, required: true },
  sport: { type: String, required: true },
  status: { type: String, enum: ['Confirmed', 'Cancelled'], default: 'Confirmed' }
});
const Booking = mongoose.model('Booking', bookingSchema);

const feedbackSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  text: { type: String, required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true },
  department: { type: String, required: true },
  timestamp: { type: String, required: true },
  reactions: { type: Object, default: {} },
});
const Feedback = mongoose.model('Feedback', feedbackSchema);

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bookie';
function isValidMongoUri(uri) {
  return typeof uri === 'string' && (uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'));
}
if (!isValidMongoUri(MONGODB_URI)) {
  console.error('Invalid MONGODB_URI. Expected it to start with "mongodb://" or "mongodb+srv://". Got:', MONGODB_URI);
  process.exit(1);
}

mongoose.connect(MONGODB_URI).catch((err) => {
  console.error('Failed to connect to MongoDB:', err.message || err);
  process.exit(1);
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
  console.log('Connected to MongoDB');
  // Seed/ensure admin account
  try {
    const ADMIN_NAME = process.env.ADMIN_NAME || 'vamsi';
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '112233';
    const admin = await User.findOne({ name: new RegExp(`^${ADMIN_NAME}$`, 'i') });
    if (!admin) {
      await User.create({ name: ADMIN_NAME, department: 'MCA', role: 'admin', password: ADMIN_PASSWORD });
      console.log('Seeded admin user:', ADMIN_NAME);
    } else {
      let needsUpdate = false;
      if (admin.role !== 'admin') { admin.role = 'admin'; needsUpdate = true; }
      if (admin.password !== ADMIN_PASSWORD) { admin.password = ADMIN_PASSWORD; needsUpdate = true; }
      if (admin.department !== 'MCA') { admin.department = 'MCA'; needsUpdate = true; }
      if (needsUpdate) { await admin.save(); console.log('Updated admin user to defaults'); }
    }
  } catch (e) {
    console.warn('Admin seeding skipped due to error:', e?.message || e);
  }
});

// Routes
// Auth
app.post('/auth/login', async (req, res) => {
  try {
    const { name, password } = req.body;
    if (!name || !password) return res.status(400).json({ message: 'Name and password are required.' });
    const user = await User.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (!user || user.password !== password) return res.status(401).json({ message: 'Invalid credentials.' });
    const { password: _pwd, ...safe } = user.toObject();
    
    // Ensure email, phone, and profilePic fields are always present
    const userWithDefaults = {
      ...safe,
      email: safe.email || null,
      phone: safe.phone || null,
      profilePic: safe.profilePic || null
    };
    
    res.json(userWithDefaults);
  } catch (e) {
    res.status(500).json({ message: 'Login failed.' });
  }
});

// Users
app.get('/users', async (req, res) => {
  const users = await User.find({}, '-password');
  // Ensure email, phone, and profilePic fields are always present
  const usersWithDefaults = users.map(user => {
    const userObj = user.toObject();
    return {
      ...userObj,
      email: userObj.email || null,
      phone: userObj.phone || null,
      profilePic: userObj.profilePic || null
    };
  });
  res.json(usersWithDefaults);
});

app.post('/users', async (req, res) => {
  const { name, department, role, password, email, phone, profilePic } = req.body; // Add profilePic
  if (!name || !department || !role || !password) {
    return res.status(400).json({ message: 'Missing required fields.' });
  }
  const existingUser = await User.findOne({ name: new RegExp(`^${name}$`, 'i') });
  if (existingUser) {
    return res.status(409).json({ message: 'User already exists.' });
  }
  const user = new User({ name, department, role, password, email, phone, profilePic }); // Add profilePic
  await user.save();
  res.status(201).json({ message: 'User created successfully.' });
});

// New endpoint for updating users
app.put('/users/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const { department, role, password, points, badges, email, phone, profilePic } = req.body; // Add profilePic
    
    console.log('Server: Updating user:', name, 'with data:', { department, role, password, points, badges, email, phone, profilePic });
    
    const user = await User.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (!user) {
      console.log('Server: User not found:', name);
      return res.status(404).json({ message: 'User not found.' });
    }
    
    // Update user fields
    if (department !== undefined) user.department = department;
    if (role !== undefined) user.role = role;
    if (password !== undefined) user.password = password;
    if (points !== undefined) user.points = points;
    if (badges !== undefined) user.badges = badges;
    if (email !== undefined) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (profilePic !== undefined) user.profilePic = profilePic; // Add profilePic
    
    await user.save();
    console.log('Server: User updated successfully:', user.name);
    
    // Return updated user (excluding password)
    const { password: _pwd, ...safe } = user.toObject();
    
    // Ensure email, phone, and profilePic fields are always present
    const userWithDefaults = {
      ...safe,
      email: safe.email || null,
      phone: safe.phone || null,
      profilePic: safe.profilePic || null
    };
    
    res.json(userWithDefaults);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Failed to update user.' });
  }
});

// Sports (replace-all persistence model)
app.get('/sports', async (req, res) => {
  const sports = await Sport.find();
  res.json(sports);
});
app.put('/sports', async (req, res) => {
  const arr = req.body;
  if (!Array.isArray(arr)) return res.status(400).json({ message: 'Expected array of sports' });
  await Sport.deleteMany({});
  if (arr.length) await Sport.insertMany(arr);
  res.json({ message: 'Sports saved.' });
});

// Events
app.get('/events', async (req, res) => {
  const events = await SportEvent.find();
  res.json(events);
});
app.put('/events', async (req, res) => {
  const arr = req.body;
  if (!Array.isArray(arr)) return res.status(400).json({ message: 'Expected array of events' });
  await SportEvent.deleteMany({});
  if (arr.length) await SportEvent.insertMany(arr);
  res.json({ message: 'Events saved.' });
});

// Bookings
app.get('/bookings', async (req, res) => {
  const bookings = await Booking.find({}, '-_id -__v');
  console.log('Server: Sending bookings:', bookings);
  res.json(bookings);
});
app.put('/bookings', async (req, res) => {
  const arr = req.body;
  console.log('Server: Received bookings to save:', arr);
  if (!Array.isArray(arr)) return res.status(400).json({ message: 'Expected array of bookings' });
  await Booking.deleteMany({});
  if (arr.length) await Booking.insertMany(arr);
  console.log('Server: Bookings saved successfully');
  res.json({ message: 'Bookings saved.' });
});

// Feedback
app.get('/feedback', async (req, res) => {
  const feedback = await Feedback.find({}, '-_id -__v');
  // Ensure all feedback documents have a reactions field
  const feedbackWithReactions = feedback.map(fb => ({
    ...fb.toObject(),
    reactions: fb.reactions || {}
  }));
  res.json(feedbackWithReactions);
});
app.put('/feedback', async (req, res) => {
  const arr = req.body;
  if (!Array.isArray(arr)) return res.status(400).json({ message: 'Expected array of feedback' });
  await Feedback.deleteMany({});
  if (arr.length) await Feedback.insertMany(arr);
  res.json({ message: 'Feedback saved.' });
});
app.post('/feedback', async (req, res) => {
  const feedbackData = req.body;
  if (!feedbackData.text || !feedbackData.name || !feedbackData.rating) {
    return res.status(400).json({ message: 'Missing required fields.' });
  }
  const feedback = new Feedback({
    id: Math.random().toString(36).substring(2, 9),
    text: feedbackData.text,
    name: feedbackData.name,
    rating: feedbackData.rating,
    department: feedbackData.department || 'MCA',
    timestamp: new Date().toISOString(),
    reactions: feedbackData.reactions || {}
  });
  await feedback.save();
  // Return the saved feedback without MongoDB-specific fields
  const savedFeedback = feedback.toObject({ getters: true });
  delete savedFeedback._id;
  delete savedFeedback.__v;
  res.status(201).json(savedFeedback);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});