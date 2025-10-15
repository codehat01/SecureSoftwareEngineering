# Todo App - Complete Setup Guide

## Project Structure
```
project/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Todo.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── todos.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── register.html
    ├── login.html
    ├── todos.html
    ├── style.css
    ├── register.js
    ├── login.js
    ├── todos.js
    └── package.json
```

## Prerequisites

1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/

2. **MongoDB** (Community Edition)
   - Download from: https://www.mongodb.com/try/download/community

---

## Step 1: Install MongoDB Locally

### For Windows:
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer (.msi file)
3. Choose "Complete" installation
4. Install MongoDB as a Service (check the box)
5. Install MongoDB Compass (optional GUI tool)

### For Mac:
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### For Linux (Ubuntu/Debian):
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

---

## Step 2: Verify MongoDB Installation

Open a terminal/command prompt and run:
```bash
mongosh
```

You should see MongoDB shell connected. Type `exit` to quit.

---

## Step 3: Setup Backend

1. **Navigate to backend folder:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Verify .env file exists** (it should already be there):
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/todo-app
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRE=7d
   ```

4. **Start the backend server:**
   ```bash
   npm start
   ```

   You should see:
   ```
   MongoDB Connected Successfully
   Server is running on port 5000
   ```

   Keep this terminal open!

---

## Step 4: Setup Frontend

1. **Open a NEW terminal/command prompt**

2. **Navigate to frontend folder:**
   ```bash
   cd frontend
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start the frontend server:**
   ```bash
   npm start
   ```

   Your browser will automatically open at: http://localhost:3000

   Keep this terminal open too!

---

## Step 5: Use the Application

1. **Register a new account:**
   - Go to http://localhost:3000/register.html
   - Fill in username, email, and password
   - Click "Register"

2. **Login:**
   - After registration, you'll be redirected to the todos page
   - Or go to http://localhost:3000/login.html

3. **Manage Todos:**
   - Add new tasks
   - Mark tasks as complete
   - Edit tasks
   - Delete tasks
   - Filter by All/Active/Completed

---

## MongoDB Commands (Optional)

To view your data in MongoDB shell:

```bash
# Start MongoDB shell
mongosh

# Switch to your database
use todo-app

# View all users
db.users.find().pretty()

# View all todos
db.todos.find().pretty()

# Count users
db.users.countDocuments()

# Count todos
db.todos.countDocuments()

# Delete all todos (careful!)
db.todos.deleteMany({})

# Delete all users (careful!)
db.users.deleteMany({})

# Drop entire database (very careful!)
db.dropDatabase()

# Exit MongoDB shell
exit
```

---

## Common MongoDB Queries

### View all users with their emails:
```javascript
db.users.find({}, { username: 1, email: 1, _id: 0 })
```

### View todos for a specific user:
```javascript
// First, get the user ID
db.users.findOne({ email: "user@example.com" })

// Then use that ID to find todos
db.todos.find({ userId: ObjectId("USER_ID_HERE") })
```

### View all completed todos:
```javascript
db.todos.find({ completed: true })
```

### View all incomplete todos:
```javascript
db.todos.find({ completed: false })
```

### Count todos by user:
```javascript
db.todos.aggregate([
  {
    $group: {
      _id: "$userId",
      count: { $sum: 1 }
    }
  }
])
```

### Find todos created in the last 24 hours:
```javascript
db.todos.find({
  createdAt: {
    $gte: new Date(Date.now() - 24*60*60*1000)
  }
})
```

---

## Troubleshooting

### Backend won't start:
- Make sure MongoDB is running: `mongosh` should connect
- Check if port 5000 is already in use
- Delete `node_modules` and run `npm install` again

### Frontend won't start:
- Check if port 3000 is already in use
- Delete `node_modules` and run `npm install` again

### Can't login/register:
- Check browser console for errors (F12)
- Make sure backend is running on port 5000
- Check if MongoDB is running

### MongoDB connection error:
- Verify MongoDB service is running:
  - Windows: Open Services, look for "MongoDB"
  - Mac: `brew services list`
  - Linux: `sudo systemctl status mongod`

### CORS errors:
- Make sure backend is running on port 5000
- Make sure frontend is running on port 3000

---

## Stopping the Application

1. Stop the frontend: Press `Ctrl + C` in the frontend terminal
2. Stop the backend: Press `Ctrl + C` in the backend terminal
3. Stop MongoDB (if needed):
   - Windows: Stop the service from Services
   - Mac: `brew services stop mongodb-community`
   - Linux: `sudo systemctl stop mongod`

---

## Security Notes

- Change `JWT_SECRET` in `.env` before deploying to production
- Never commit `.env` file to version control
- Use strong passwords for user accounts
- Consider adding rate limiting for production
- Use HTTPS in production

---

## Features

- Secure user registration with password hashing (bcrypt)
- JWT-based authentication
- Protected API routes
- Create, read, update, delete todos
- Mark todos as complete/incomplete
- Filter todos by status
- Mobile-responsive design
- Clean and modern UI

---

## Tech Stack

**Backend:**
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT (jsonwebtoken)
- bcryptjs

**Frontend:**
- HTML5
- CSS3
- Vanilla JavaScript
- Local Storage for token management

---

## API Endpoints

### Authentication:
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Todos (Protected):
- `GET /api/todos` - Get all todos for logged-in user
- `POST /api/todos` - Create new todo
- `PUT /api/todos/:id` - Update todo
- `DELETE /api/todos/:id` - Delete todo

---

## Need Help?

If you encounter any issues:
1. Check that MongoDB is running
2. Check that both servers are running
3. Check the browser console for errors
4. Check the backend terminal for errors
5. Make sure you're using the correct ports (3000 for frontend, 5000 for backend)
