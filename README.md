# User Management Dashboard - Nua Assignment

Hey! This is my submission for the Nua Fullstack Developer position. I've built a complete MEVN stack application with some extra features that I thought would make it stand out.

## What I Built

So basically, the assignment was to create a user management system that fetches data from RandomUser API and lets you perform CRUD operations. But I wanted to go beyond just the basics, so I added a bunch of cool features that I think make the UX much better.

### Core Features (Assignment Requirements)
- REST API with MySQL database
- Fetch 1000 users from RandomUser API
- Full CRUD operations (Create, Read, Update, Delete)
- Vue.js frontend with Vuetify
- Data table with search and pagination
- Edit users through a modal form
- Delete with confirmation dialog
- Loading indicators and notifications

### Extra Stuff I Added
I spent some extra time adding features that I felt were missing:

**1. Statistics Dashboard**
- Added card widgets showing total users, cities, countries, and selected count
- Real-time updates when data changes
- Looks pretty clean with the color scheme

**2. Data Visualization**
- Bar charts showing top 10 cities by user count
- Country distribution chart
- Used gradients to make it look modern

**3. Advanced Filtering**
- Dropdown filters for cities and countries
- Works together with the search bar
- Filters populate dynamically from database

**4. Bulk Operations**
- Select multiple users with checkboxes
- Bulk delete functionality
- Shows count of selected users

**5. Export Feature**
- Export filtered data to CSV
- Export to JSON format
- Downloads with current date in filename

**6. Form Validation**
- Real-time validation on all forms
- Email format checking
- Duplicate email detection
- Phone number validation
- Shows errors inline

**7. Better UI/UX**
- User avatars in the table (generated from names)
- Hover effects on cards and buttons
- Smooth animations and transitions
- Better loading states with skeletons
- Color-coded notifications
- Tooltips on action buttons

## Tech Stack

**Backend:**
- Node.js + Express
- MySQL with connection pooling
- Axios for API calls

**Frontend:**
- Vue 3 (Composition API - used this because it's cleaner than Options API)
- Vuetify 3 for UI components
- Axios for HTTP requests
- Material Design Icons

**Database:**
- MySQL 8
- Indexed columns for faster queries

## Project Structure

```
nua-assignment/
├── backend/
│   ├── index.js          # Express server with all routes
│   ├── db.js             # Database connection pool
│   ├── package.json
│   └── node_modules/
│
├── frontend/
│   ├── src/
│   │   ├── App.vue              # Main component (all the magic happens here)
│   │   ├── main.js              # Vue initialization
│   │   └── plugins/
│   │       ├── vuetify.js       # Vuetify config
│   │       └── webfontloader.js # Google Fonts
│   ├── public/
│   ├── package.json
│   └── node_modules/
│
└── schema.sql            # Database schema
```

## Setup Instructions

### Prerequisites
Make sure you have these installed:
- Node.js (I'm using v18, but v16+ should work)
- MySQL (8.0 or higher)
- npm or yarn

### Database Setup

1. Start your MySQL server
```bash
mysql.server start
# or on Windows, start from Services
```

2. Create the database and table
```bash
mysql -u root -p
```

Then paste this:
```sql
CREATE DATABASE IF NOT EXISTS nua_users;
USE nua_users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  city VARCHAR(255) NOT NULL,
  country VARCHAR(255) DEFAULT 'N/A',
  phone VARCHAR(50) DEFAULT 'N/A',
  picture VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_name (name),
  INDEX idx_email (email),
  INDEX idx_city (city),
  INDEX idx_country (country)
);
```

3. Update database credentials if needed (in `backend/db.js`):
```javascript
const dbConfig = {
  host: 'localhost',
  user: 'root',        // change this if different
  password: 'root',    // change this if different
  database: 'nua_users'
};
```

### Backend Setup

```bash
cd backend
npm install
node index.js
```

Should see: `✅ Database connected successfully` and `🚀 Server running on http://localhost:3000`

### Frontend Setup

Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```

Should see: `Local: http://localhost:5173/`

### Open the App
Go to http://localhost:5173 in your browser

## How to Use

### First Time Setup
1. Click "Fetch 1000 Users" button - this will take like 20-30 seconds to fetch all 1000 users from the API
2. Watch the backend console - it shows progress (Processed 50 users... Processed 100 users...)
3. Once done, you'll see all users in the table and stats will update

### Basic Operations
- **Search**: Type in the search box (searches name and email)
- **Filter**: Use the city/country dropdowns
- **Add User**: Click "Add New User" button, fill the form
- **Edit**: Click pencil icon on any row
- **Delete**: Click trash icon
- **Bulk Delete**: Select multiple users with checkboxes, then click "Delete (X)"

### Export Data
Click the 3-dot menu in top right → Export as CSV or JSON

## API Endpoints

I created 9 endpoints:

**Users:**
- `POST /api/users/fetch` - Fetches 1000 users from RandomUser API
- `GET /api/users` - Get all users (supports ?city=, ?country=, ?search= query params)
- `POST /api/users` - Create new user
- `PUT /api/users/:uuid` - Update user
- `DELETE /api/users/:uuid` - Delete user
- `POST /api/users/bulk-delete` - Delete multiple users (send array of uuids)

**Statistics & Filters:**
- `GET /api/users/stats` - Get statistics (total, top cities, countries)
- `GET /api/users/cities` - Get list of unique cities
- `GET /api/users/countries` - Get list of unique countries

## Design Decisions

Some choices I made and why:

1. **Vue 3 Composition API** - Cleaner than Options API, better TypeScript support (even though I didn't use TS here), and it's the recommended approach now

2. **Connection Pooling** - Used MySQL connection pool instead of single connection for better performance when multiple requests hit the API

3. **Database Indexing** - Added indexes on name, email, city, country columns to speed up searches and filters

4. **UUID as identifier** - Used UUID instead of auto-increment ID for user identification since it comes from external API

5. **Color Scheme** - Used #E85D4A (Nua's brand color) throughout the app for consistency

6. **Batch API Requests** - Fetching users in batches of 50 instead of all at once to avoid timeouts

7. **Form Validation** - Used Vuetify's built-in validation rules for real-time feedback

## Challenges I Faced

1. **Duplicate Users** - RandomUser API sometimes returns duplicate UUIDs, so I used `INSERT IGNORE` to handle that

2. **Large Dataset** - Fetching 1000 users takes time, so I added progress logging and a loading indicator

3. **Filter Performance** - Initially did filtering on frontend, but moved complex filters to backend queries for better performance

4. **Vuetify v3** - Documentation isn't as complete as v2, had to dig through examples and source code for some components

## Things I'd Improve With More Time

- Add pagination on backend (currently fetching all users at once)
- Implement user role management
- Add sorting on multiple columns
- Create a separate route for analytics
- Add unit tests for API endpoints
- Add E2E tests for critical user flows
- Implement Redis caching for frequently accessed data
- Add Docker setup for easier deployment
- Create a proper logging system instead of console.log

## Browser Support

Tested on:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)

Should work on any modern browser that supports ES6+

## Performance Notes

- Initial load with 1000 users: ~500ms
- Search/Filter: < 100ms
- CRUD operations: < 200ms
- Database queries are indexed for faster lookups

## Troubleshooting

**Can't connect to database?**
- Check if MySQL is running: `mysql -u root -p`
- Verify credentials in `backend/db.js`

**Port already in use?**
```bash
# Kill process on port 3000 (backend)
lsof -ti:3000 | xargs kill -9

# Kill process on port 5173 (frontend)
lsof -ti:5173 | xargs kill -9
```

**Module not found errors?**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

**CORS errors?**
- Make sure backend is running on port 3000
- Check that cors() middleware is enabled in index.js

## Final Notes

I really enjoyed working on this assignment! It was fun to think about the user experience and add features that would actually be useful in a production app. I tried to keep the code clean and well-organized so it's easy to understand and maintain.

The UI is responsive and should work well on mobile too, though it's optimized for desktop use.

Let me know if you have any questions or want me to explain any part of the implementation!

---

**Time Spent:** ~12-14 hours total (including the extra features)

**Note:** All the icons are from Material Design Icons (mdi), and I used Vuetify's built-in components to keep the design consistent.
