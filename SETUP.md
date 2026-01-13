# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Create .env File

Create a `.env` file in the root directory with the following content:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/sme_erp
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=1d
BCRYPT_ROUNDS=10
```

**Important**: Change `JWT_SECRET` to a strong random string in production!

## Step 3: Start MongoDB

Make sure MongoDB is running on your system:

```bash
# Windows
mongod

# Linux/Mac
sudo systemctl start mongod
# or
brew services start mongodb-community
```

## Step 4: Run the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

## Step 5: Test the API

1. **Register a user** (or login):
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "admin123",
  "role": "admin"
}
```

2. **Login to get token**:
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

3. **Use the token** in subsequent requests:
```bash
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

## Testing with Postman

1. Create a new collection named "SME ERP API"
2. Set base URL: `http://localhost:5000/api`
3. Create environment variable: `token`
4. After login, save token to environment variable
5. Add `Authorization` header to protected routes: `Bearer {{token}}`

## Typical Workflow

1. Register/Login → Get JWT Token
2. Create Supplier → Get supplier ID
3. Create Product → Link to supplier
4. Create Purchase → Auto-update inventory
5. Create Sale → Auto-update inventory & finance
6. View Finance → See auto-generated entries

## Troubleshooting

**MongoDB Connection Error**:
- Make sure MongoDB is running
- Check `MONGO_URI` in `.env` file
- Verify MongoDB is accessible on default port 27017

**JWT Token Invalid**:
- Make sure you're including the token in the Authorization header
- Format: `Bearer <token>` (with space after Bearer)
- Check if token has expired (default: 1 day)

**Port Already in Use**:
- Change `PORT` in `.env` file
- Or stop the process using port 5000

## Next Steps

- Read the full [README.md](README.md) for complete API documentation
- Test all endpoints using Postman
- Explore the code structure
- Customize according to your needs

Happy Coding! 🚀

Role	Kya kar sakta hai
Admin	Sab kuch
Manager	Products, Purchases, Sales
Employee	Sirf Sales create + view