const express = require('express');
const cors = require('cors');
const axios = require('axios');
const db = require('./db');

const app = express();
const PORT = 3000;

// Middleware setup
app.use(cors()); // Allow frontend to communicate with backend
app.use(express.json()); // Parse JSON request bodies

// Route 1: Fetch users from RandomUser API and store in database
app.post('/api/users/fetch', async (req, res) => {
  try {
    console.log('Starting to fetch 1000 users...');
    let insertedCount = 0;
    const usersPerRequest = 20;
    const totalRequests = Math.ceil(1000 / usersPerRequest);

    // Fetch users in batches of 20
    for (let page = 1; page <= totalRequests; page++) {
      const response = await axios.get(
        `https://randomuser.me/api/?results=${usersPerRequest}&page=${page}`
      );

      const users = response.data.results;

      // Insert each user into database
      for (const user of users) {
        const uuid = user.login.uuid;
        const name = `${user.name.first} ${user.name.last}`;
        const email = user.email;
        const city = user.location.city;

        try {
          // INSERT IGNORE prevents errors if duplicate uuid exists
          await db.query(
            'INSERT IGNORE INTO users (uuid, name, email, city) VALUES (?, ?, ?, ?)',
            [uuid, name, email, city]
          );
          insertedCount++;
        } catch (error) {
          // Skip duplicates silently
          if (error.code !== 'ER_DUP_ENTRY') {
            console.error('Error inserting user:', error);
          }
        }
      }

      console.log(`Processed ${page * usersPerRequest} users...`);
    }

    res.json({
      success: true,
      message: `Successfully fetched and inserted ${insertedCount} users`,
      inserted: insertedCount
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
});

// Route 2: Get all users from database
app.get('/api/users', async (req, res) => {
  try {
    const [users] = await db.query('SELECT * FROM users ORDER BY name');
    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users from database',
      error: error.message
    });
  }
});

// Route 3: Update user by uuid
app.put('/api/users/:uuid', async (req, res) => {
  try {
    const { uuid } = req.params;
    const { name, email, city } = req.body;

    // Validate input
    if (!name || !email || !city) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and city are required'
      });
    }

    const [result] = await db.query(
      'UPDATE users SET name = ?, email = ?, city = ? WHERE uuid = ?',
      [name, email, city, uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully'
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
});

// Route 4: Delete user by uuid (Extra feature)
app.delete('/api/users/:uuid', async (req, res) => {
  try {
    const { uuid } = req.params;

    const [result] = await db.query('DELETE FROM users WHERE uuid = ?', [uuid]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});