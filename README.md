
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

