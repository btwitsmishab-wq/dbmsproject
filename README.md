# Online Voting System - Complete Micro-project

A full-stack voting system with admin and voter dashboards, sample data, and complete functionality.

## 🚀 Quick Start

### 1. Database Setup
```sql
-- Import schema.sql into MySQL
-- This creates the voting_system database with all required tables
```

### 2. Backend Setup
```bash
cd backend
npm install
npm run setup          # Creates .env file
# Edit .env with your MySQL credentials
npm run sample-data    # Creates sample users and elections
npm run dev           # Starts the API server
```

### 3. Frontend
- Open `frontend/index.html` in your browser
- Or double-click `start-frontend.bat`

## 📋 Sample Login Credentials

**Admin:**
- Email: `admin@voting.com`
- Password: `admin123`

**Voters:**
- Email: `john@example.com` / Password: `voter123`
- Email: `jane@example.com` / Password: `voter123`
- Email: `mike@example.com` / Password: `voter123`
- Email: `sarah@example.com` / Password: `voter123`
- Email: `david@example.com` / Password: `voter123`

## 🎯 Features

### Admin Dashboard (`admin-dashboard.html`)
- ✅ Create/Manage Elections
- ✅ Add/Remove Candidates
- ✅ User Management (change roles)
- ✅ View Real-time Results
- ✅ Audit Log (coming soon)

### Voter Dashboard (`voter-dashboard.html`)
- ✅ View Active Elections
- ✅ Cast Votes
- ✅ View Vote History
- ✅ Voting Statistics

### Security Features
- ✅ JWT Authentication
- ✅ Role-based Access Control
- ✅ Password Hashing (bcrypt)
- ✅ Input Validation
- ✅ One Vote Per Election Enforcement
- ✅ Audit Logging

## 📁 Project Structure

```
voting-system/
├── schema.sql                 # Database schema
├── backend/
│   ├── src/
│   │   ├── server.js         # Main server file
│   │   ├── app.js           # Express app setup
│   │   ├── services/db.js   # Database connection
│   │   ├── middleware/      # Auth & validation
│   │   └── routes/          # API routes
│   ├── sample-data.js       # Sample data generator
│   ├── create-env.js        # Environment setup
│   └── package.json
├── frontend/
│   ├── index.html           # Login/Register page
│   ├── admin-dashboard.html # Admin interface
│   └── voter-dashboard.html # Voter interface
├── start-backend.bat        # Windows startup script
├── start-frontend.bat       # Windows frontend script
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Elections
- `GET /api/elections` - List all elections
- `GET /api/elections/:id` - Get election details
- `POST /api/elections` - Create election (admin)
- `PUT /api/elections/:id` - Update election (admin)
- `DELETE /api/elections/:id` - Delete election (admin)

### Candidates
- `POST /api/elections/:id/candidates` - Add candidate (admin)
- `DELETE /api/candidates/:id` - Remove candidate (admin)

### Votes
- `POST /api/votes` - Cast vote
- `GET /api/elections/:id/results` - Get results

### Users
- `GET /api/users` - List users (admin)
- `PATCH /api/users/:id/role` - Change user role (admin)

## 🛠️ Troubleshooting

### Port 4000 in use
```bash
# Find process using port 4000
netstat -ano | findstr :4000
# Kill the process
taskkill /PID <PID> /F
```

### Database connection failed
- Check MySQL is running
- Verify credentials in `.env`
- Ensure `voting_system` database exists
- Import `schema.sql`

### "Unable to fetch" error
- Confirm backend is running on http://localhost:4000
- Check browser console for CORS errors
- Try hard refresh (Ctrl+F5)

## 📊 Sample Data Included

- 1 Admin user
- 5 Voter users  
- 3 Sample elections
- 8 Sample candidates
- 4 Sample votes

## 🔒 Security Notes

- Change default passwords in production
- Use strong JWT secrets
- Enable HTTPS in production
- Regular database backups
- Monitor audit logs

## 📝 License

MIT License - Feel free to use for learning and development!



