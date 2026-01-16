const express = require('express')
const app = express()
const cors = require('cors')
const mongoose = require('mongoose')
const User = require('./models/User')
require('dotenv').config()

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

// Create a new user
app.post('/api/users', async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.json({ error: 'Username is required' });
    }

    const newUser = new User({ username });
    const savedUser = await newUser.save();

    res.json({
      username: savedUser.username,
      _id: savedUser._id
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.json({ error: 'Username already exists' });
    }
    res.json({ error: error.message });
  }
});

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, 'username _id');
    res.json(users);
  } catch (error) {
    res.json({ error: error.message });
  }
});

// Add exercise to user
app.post('/api/users/:_id/exercises', async (req, res) => {
  try {
    const { _id } = req.params;
    const { description, duration, date } = req.body;

    if (!description || !duration) {
      return res.json({ error: 'Description and duration are required' });
    }

    const user = await User.findById(_id);

    if (!user) {
      return res.json({ error: 'User not found' });
    }

    const exercise = {
      description,
      duration: parseInt(duration),
      date: date ? new Date(date) : new Date()
    };

    user.exercises.push(exercise);
    await user.save();

    const addedExercise = user.exercises[user.exercises.length - 1];

    res.json({
      username: user.username,
      description: addedExercise.description,
      duration: addedExercise.duration,
      date: addedExercise.date.toDateString(),
      _id: user._id
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

// Get user's exercise log
app.get('/api/users/:_id/logs', async (req, res) => {
  try {
    const { _id } = req.params;
    const { from, to, limit } = req.query;

    const user = await User.findById(_id);

    if (!user) {
      return res.json({ error: 'User not found' });
    }

    let exercises = user.exercises;

    // Filter by date range
    if (from) {
      const fromDate = new Date(from);
      exercises = exercises.filter(ex => ex.date >= fromDate);
    }

    if (to) {
      const toDate = new Date(to);
      exercises = exercises.filter(ex => ex.date <= toDate);
    }

    // Apply limit
    if (limit) {
      exercises = exercises.slice(0, parseInt(limit));
    }

    // Format exercises
    const log = exercises.map(ex => ({
      description: ex.description,
      duration: ex.duration,
      date: ex.date.toDateString()
    }));

    res.json({
      username: user.username,
      count: log.length,
      _id: user._id,
      log
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})

// Export for Vercel
module.exports = app;
