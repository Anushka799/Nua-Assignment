# Nua - Fullstack Developer Intern Assignment

This is a full-stack web application built for the Nua internship assignment. It features a Node.js backend that fetches user data from a public API, stores it in a MySQL database, and serves it to a Vue.js frontend.

---

## ✨ Features

- **Fetch & Store**: Fetches 1000 users from the RandomUser API and stores them in a local MySQL database.
- **Display Data**: Displays users in a clean, searchable, and paginated Vuetify data table.
- **CRUD Functionality**: Allows creating (by fetching), reading, updating, and deleting users.
- **Responsive UI**: A modern and professional user interface inspired by the Nua brand.
- **User Feedback**: Provides loading indicators and success/error notifications for all actions.

---

## 🚀 Tech Stack

- **Frontend**: Vue.js, Vuetify, Axios
- **Backend**: Node.js, Express.js
- **Database**: MySQL

---

## 🛠️ How to Run Locally

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-link>
    ```

2.  **Setup Backend:**
    ```bash
    cd backend
    npm install
    # Setup your local MySQL database and create the 'users' table.
    # Update the password in `db.js`.
    npm run dev
    ```

3.  **Setup Frontend:**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

---

## 📋 API Endpoints

- `POST /api/users/fetch`: Fetches 1000 users and stores them.
- `GET /api/users`: Retrieves all users.
- `PUT /api/users/:uuid`: Updates a specific user.
- `DELETE /api/users/:uuid`: Deletes a specific user.