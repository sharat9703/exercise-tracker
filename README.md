# Exercise Tracker

A REST API for tracking users and their exercise logs. This application allows you to create users, add exercises to users, and retrieve exercise logs with optional filtering.

## Features

- Create new users with unique usernames
- Retrieve all registered users
- Add exercises to users with description, duration, and optional date
- Get user exercise logs with optional filtering by date range and limit

## Technologies Used

- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **dotenv** - Environment variable management
- **CORS** - Cross-Origin Resource Sharing

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with your MongoDB connection string:
   ```
   MONGODB_URI=your_mongodb_connection_string
   PORT=3000
   ```
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

### Create a New User
**POST** `/api/users`

Request body:
```json
{
  "username": "john_doe"
}
```

Response:
```json
{
  "username": "john_doe",
  "_id": "507f1f77bcf86cd799439011"
}
```

### Get All Users
**GET** `/api/users`

Response:
```json
[
  {
    "username": "john_doe",
    "_id": "507f1f77bcf86cd799439011"
  },
  {
    "username": "jane_smith",
    "_id": "507f1f77bcf86cd799439012"
  }
]
```

### Add Exercise
**POST** `/api/users/:_id/exercises`

Request body:
```json
{
  "description": "Running",
  "duration": 30,
  "date": "2024-01-15"
}
```

Note: `date` is optional and defaults to current date if not provided.

Response:
```json
{
  "username": "john_doe",
  "description": "Running",
  "duration": 30,
  "date": "Mon Jan 15 2024",
  "_id": "507f1f77bcf86cd799439011"
}
```

### Get Exercise Log
**GET** `/api/users/:_id/logs?[from][&to][&limit]`

Query parameters (all optional):
- `from` - Start date (format: YYYY-MM-DD)
- `to` - End date (format: YYYY-MM-DD)
- `limit` - Maximum number of exercises to return

Example: `/api/users/507f1f77bcf86cd799439011/logs?from=2024-01-01&to=2024-12-31&limit=10`

Response:
```json
{
  "username": "john_doe",
  "count": 2,
  "_id": "507f1f77bcf86cd799439011",
  "log": [
    {
      "description": "Running",
      "duration": 30,
      "date": "Mon Jan 15 2024"
    },
    {
      "description": "Cycling",
      "duration": 45,
      "date": "Tue Jan 16 2024"
    }
  ]
}
```

## Database Schema

### User Model
```javascript
{
  username: String (required, unique),
  exercises: [
    {
      description: String (required),
      duration: Number (required),
      date: Date (default: current date)
    }
  ]
}
```

## License

MIT