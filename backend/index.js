const express = require('express');
const cors = require('cors');
const axios = require('axios');
const db = require('./db');

const app = express();
const PORT = 3000;

// Middleware setup
app.use(cors());
app.use(express.json());

// Route 1: Fetch users from RandomUser API and store in database
app.post('/api/users/fetch', async (req, res) => {
  try {
    console.log('Starting to fetch 1000 users...');
    let insertedCount = 0;
    const usersPerRequest = 50; // Increased batch size
    const totalRequests = Math.ceil(1000 / usersPerRequest);

    for (let page = 1; page <= totalRequests; page++) {
      const response = await axios.get(
        `https://randomuser.me/api/?results=${usersPerRequest}&page=${page}`
      );

      const users = response.data.results;

      for (const user of users) {
        const uuid = user.login.uuid;
        const name = `${user.name.first} ${user.name.last}`;
        const email = user.email;
        const city = user.location.city;
        const country = user.location.country;
        const phone = user.phone;
        const picture = user.picture.large;

        try {
          await db.query(
            'INSERT IGNORE INTO users (uuid, name, email, city, country, phone, picture) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [uuid, name, email, city, country, phone, picture]
          );
          insertedCount++;
        } catch (error) {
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

// Route 2: Get all users with advanced filtering
app.get('/api/users', async (req, res) => {
  try {
    const { city, country, search } = req.query;
    let query = 'SELECT * FROM users WHERE 1=1';
    const params = [];

    if (city) {
      query += ' AND city LIKE ?';
      params.push(`%${city}%`);
    }

    if (country) {
      query += ' AND country LIKE ?';
      params.push(`%${country}%`);
    }

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY name';

    const [users] = await db.query(query, params);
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

// Route 3: Get user statistics
app.get('/api/users/stats', async (req, res) => {
  try {
    const [totalUsers] = await db.query('SELECT COUNT(*) as total FROM users');
    const [cityCounts] = await db.query(
      'SELECT city, COUNT(*) as count FROM users GROUP BY city ORDER BY count DESC LIMIT 10'
    );
    const [countryCounts] = await db.query(
      'SELECT country, COUNT(*) as count FROM users GROUP BY country ORDER BY count DESC LIMIT 5'
    );
    const [emailDomains] = await db.query(
      'SELECT SUBSTRING_INDEX(email, "@", -1) as domain, COUNT(*) as count FROM users GROUP BY domain ORDER BY count DESC LIMIT 5'
    );

    res.json({
      success: true,
      data: {
        total: totalUsers[0].total,
        topCities: cityCounts,
        topCountries: countryCounts,
        emailDomains: emailDomains
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
});

// Route 4: Create new user
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, city, country, phone } = req.body;

    // Validation
    if (!name || !email || !city) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and city are required'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Check if email already exists
    const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Generate UUID
    const uuid = require('crypto').randomUUID();
    const picture = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=200&background=E85D4A&color=fff`;

    await db.query(
      'INSERT INTO users (uuid, name, email, city, country, phone, picture) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [uuid, name, email, city, country || 'N/A', phone || 'N/A', picture]
    );

    res.json({
      success: true,
      message: 'User created successfully',
      data: { uuid, name, email, city, country, phone, picture }
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      error: error.message
    });
  }
});

// Route 5: Update user by uuid
app.put('/api/users/:uuid', async (req, res) => {
  try {
    const { uuid } = req.params;
    const { name, email, city, country, phone } = req.body;

    if (!name || !email || !city) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and city are required'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      });
    }

    // Check if email exists for different user
    const [existing] = await db.query('SELECT * FROM users WHERE email = ? AND uuid != ?', [email, uuid]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    const [result] = await db.query(
      'UPDATE users SET name = ?, email = ?, city = ?, country = ?, phone = ? WHERE uuid = ?',
      [name, email, city, country || 'N/A', phone || 'N/A', uuid]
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

// Route 6: Delete user by uuid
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

// Route 7: Bulk delete users
app.post('/api/users/bulk-delete', async (req, res) => {
  try {
    const { uuids } = req.body;

    if (!uuids || !Array.isArray(uuids) || uuids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid uuids array'
      });
    }

    const placeholders = uuids.map(() => '?').join(',');
    const [result] = await db.query(
      `DELETE FROM users WHERE uuid IN (${placeholders})`,
      uuids
    );

    res.json({
      success: true,
      message: `Successfully deleted ${result.affectedRows} users`,
      deleted: result.affectedRows
    });
  } catch (error) {
    console.error('Error bulk deleting users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete users',
      error: error.message
    });
  }
});

// Route 8: Get unique cities for filter dropdown
app.get('/api/users/cities', async (req, res) => {
  try {
    const [cities] = await db.query(
      'SELECT DISTINCT city FROM users WHERE city IS NOT NULL ORDER BY city'
    );
    res.json({
      success: true,
      data: cities.map(c => c.city)
    });
  } catch (error) {
    console.error('Error fetching cities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cities',
      error: error.message
    });
  }
});

// Route 9: Get unique countries for filter dropdown
app.get('/api/users/countries', async (req, res) => {
  try {
    const [countries] = await db.query(
      'SELECT DISTINCT country FROM users WHERE country IS NOT NULL ORDER BY country'
    );
    res.json({
      success: true,
      data: countries.map(c => c.country)
    });
  } catch (error) {
    console.error('Error fetching countries:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch countries',
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});