# SME ERP Backend System

A comprehensive, production-ready REST API backend system for Small-to-Medium Enterprises (SMEs) built with Node.js, Express.js, and MongoDB.

## 🚀 Features

- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control (RBAC)** - Admin, Manager, and Employee roles
- **Multiple Business Modules** - Inventory, Sales, Purchases, Suppliers, Finance, Departments
- **Auto Inventory Management** - Automatic stock updates on sales and purchases
- **Auto Finance Tracking** - Automatic revenue/expense entries
- **MongoDB with Mongoose** - Robust database schema with relationships
- **Bcrypt Password Hashing** - Secure password storage
- **Passport.js Integration** - Authentication strategies
- **RESTful API Design** - Clean and professional API structure

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Usage Examples](#usage-examples)
- [Project Structure](#project-structure)

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **ODM**: Mongoose
- **Authentication**: JWT (jsonwebtoken), Passport.js
- **Security**: bcryptjs
- **Environment**: dotenv

## 📦 Installation

1. **Clone the repository** (if applicable) or navigate to project directory

2. **Install dependencies**:
```bash
npm install
```

3. **Create `.env` file** in the root directory:
4. **Start MongoDB** (if running locally):
```bash
# Make sure MongoDB is running on your system
mongod
```

5. **Run the server**:
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

6. **Server will start on**: `http://localhost:5000`

## 🔐 Authentication

### JWT Token Flow

1. **Login** → Get JWT token
2. **Include token** in all protected requests:
   ```
   Authorization: Bearer <YOUR_JWT_TOKEN>
   ```
3. **Token expires** after 1 day (configurable)

### Roles

- **admin**: Full access to all resources
- **manager**: Can manage inventory, sales, purchases, suppliers
- **employee**: Can view resources and create sales

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user profile | Private |

### Users

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/users` | Get all users | Admin, Manager |
| GET | `/api/users/:id` | Get single user | Private |
| POST | `/api/users` | Create user | Admin, Manager |
| PUT | `/api/users/:id` | Update user | Admin, Manager |
| DELETE | `/api/users/:id` | Delete user | Admin |

### Departments

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/departments` | Get all departments | Private |
| GET | `/api/departments/:id` | Get single department | Private |
| POST | `/api/departments` | Create department | Admin, Manager |
| PUT | `/api/departments/:id` | Update department | Admin, Manager |
| DELETE | `/api/departments/:id` | Delete department | Admin |

### Products (Inventory)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products` | Get all products | Private |
| GET | `/api/products/:id` | Get single product | Private |
| POST | `/api/products` | Create product | Admin, Manager |
| PUT | `/api/products/:id` | Update product | Admin, Manager |
| DELETE | `/api/products/:id` | Delete product | Admin |

**Query Parameters for GET `/api/products`**:
- `category` - Filter by category
- `supplier` - Filter by supplier ID
- `isActive` - Filter by active status (true/false)
- `lowStock` - Filter low stock items (true/false)

### Sales

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/sales` | Get all sales | Private |
| GET | `/api/sales/:id` | Get single sale | Private |
| POST | `/api/sales` | Create sale (auto-updates inventory) | Private |
| PUT | `/api/sales/:id` | Update sale | Admin, Manager |
| DELETE | `/api/sales/:id` | Delete sale | Admin |

**Note**: Creating a sale automatically:
- Decreases product stock
- Creates finance revenue entry

**Query Parameters for GET `/api/sales`**:
- `product` - Filter by product ID
- `soldBy` - Filter by employee ID
- `startDate` - Start date (ISO format)
- `endDate` - End date (ISO format)

### Purchases

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/purchases` | Get all purchases | Private |
| GET | `/api/purchases/:id` | Get single purchase | Private |
| POST | `/api/purchases` | Create purchase (auto-updates inventory) | Admin, Manager |
| PUT | `/api/purchases/:id` | Update purchase | Admin, Manager |
| DELETE | `/api/purchases/:id` | Delete purchase | Admin |

**Note**: Creating a purchase automatically:
- Increases product stock
- Updates product cost
- Creates finance expense entry

**Query Parameters for GET `/api/purchases`**:
- `product` - Filter by product ID
- `supplier` - Filter by supplier ID
- `purchasedBy` - Filter by employee ID
- `startDate` - Start date (ISO format)
- `endDate` - End date (ISO format)

### Suppliers

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/suppliers` | Get all suppliers | Private |
| GET | `/api/suppliers/:id` | Get single supplier | Private |
| POST | `/api/suppliers` | Create supplier | Admin, Manager |
| PUT | `/api/suppliers/:id` | Update supplier | Admin, Manager |
| DELETE | `/api/suppliers/:id` | Delete supplier | Admin |

**Note**: Cannot delete supplier if products are associated.

### Finance

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/finance` | Get all finance records | Admin, Manager |
| GET | `/api/finance/:id` | Get single finance record | Admin, Manager |
| POST | `/api/finance` | Create manual finance entry | Admin |
| PUT | `/api/finance/:id` | Update finance entry | Admin |
| DELETE | `/api/finance/:id` | Delete finance entry | Admin |

**Note**: Auto-generated finance entries (from sales/purchases) cannot be manually updated or deleted.

**Query Parameters for GET `/api/finance`**:
- `type` - Filter by type (revenue/expense)
- `category` - Filter by category
- `startDate` - Start date (ISO format)
- `endDate` - End date (ISO format)

## 💡 Usage Examples

### 1. Register/Login

```bash
# Register
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "admin"
}

# Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

# Response
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Create Product (Protected)

```bash
POST http://localhost:5000/api/products
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Laptop",
  "sku": "LAP001",
  "description": "Gaming Laptop",
  "price": 50000,
  "cost": 40000,
  "stock": 10,
  "minStockLevel": 5,
  "category": "Electronics",
  "supplier": "supplier_id_here"
}
```

### 3. Create Sale (Auto-updates inventory)

```bash
POST http://localhost:5000/api/sales
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "product": "product_id_here",
  "quantity": 2,
  "unitPrice": 50000,
  "customerName": "Jane Doe",
  "customerEmail": "jane@example.com",
  "notes": "Customer requested delivery"
}
```

**This will automatically**:
- Decrease product stock by 2
- Create a finance revenue entry of 100,000

### 4. Create Purchase (Auto-updates inventory)

```bash
POST http://localhost:5000/api/purchases
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "product": "product_id_here",
  "supplier": "supplier_id_here",
  "quantity": 20,
  "unitCost": 40000,
  "invoiceNumber": "INV-2024-001",
  "notes": "Bulk purchase"
}
```

**This will automatically**:
- Increase product stock by 20
- Update product cost to 40000
- Create a finance expense entry of 800,000

## 📁 Project Structure

```
sme-erp-backend/
├── config/
│   ├── database.js          # MongoDB connection
│   └── passport.js          # Passport.js strategies
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── userController.js    # User CRUD operations
│   ├── departmentController.js
│   ├── productController.js
│   ├── saleController.js    # Sales with auto inventory
│   ├── purchaseController.js # Purchases with auto inventory
│   ├── supplierController.js
│   └── financeController.js
├── middleware/
│   ├── authMiddleware.js    # JWT authentication
│   └── roleMiddleware.js    # Role-based authorization
├── models/
│   ├── User.js              # User schema with bcrypt
│   ├── Department.js
│   ├── Product.js
│   ├── Sale.js
│   ├── Purchase.js
│   ├── Supplier.js
│   └── Finance.js
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── departmentRoutes.js
│   ├── productRoutes.js
│   ├── saleRoutes.js
│   ├── purchaseRoutes.js
│   ├── supplierRoutes.js
│   └── financeRoutes.js
├── .env.example             # Environment variables template
├── .gitignore
├── app.js                   # Express app configuration
├── server.js                # Server entry point
├── package.json
└── README.md
```

## 🔒 Security Features

1. **Password Hashing**: Bcrypt with configurable rounds
2. **JWT Tokens**: Secure token-based authentication
3. **Role-Based Access**: Different permissions for different roles
4. **Input Validation**: Mongoose schema validation
5. **Environment Variables**: Sensitive data stored in `.env`

## 🎯 Key Features Implementation

### Auto Inventory Updates

- **Sales**: Automatically decreases product stock
- **Purchases**: Automatically increases product stock
- **Deletion**: Restores stock when sales/purchases are deleted

### Auto Finance Tracking

- **Sales**: Creates revenue entries automatically
- **Purchases**: Creates expense entries automatically
- **Manual Entries**: Admin can create manual finance entries

### Database Relationships

- Users ↔ Departments
- Products ↔ Suppliers
- Sales ↔ Products, Users
- Purchases ↔ Products, Suppliers, Users
- Finance ↔ Sales/Purchases (via reference)

## 🧪 Testing with Postman

1. **Import collection** (create manually):
   - Base URL: `http://localhost:5000/api`
   - Add `Authorization` header: `Bearer <token>`

2. **Test Flow**:
   ```
   1. Register/Login → Get token
   2. Create Supplier → Get supplier ID
   3. Create Product → Link supplier
   4. Create Sale → Auto inventory update
   5. Create Purchase → Auto inventory update
   6. Check Finance → Auto-generated entries
   ```

## 📝 Important Notes

1. **All POST/PUT/DELETE requests require JWT token** (except `/api/auth/register` and `/api/auth/login`)
2. **Role-based restrictions** apply to different endpoints
3. **Inventory is automatically managed** - no manual stock updates needed
4. **Finance entries are auto-generated** from sales and purchases
5. **Cannot delete suppliers** if products are associated
6. **Cannot modify/delete** auto-generated finance entries

## 🚀 Future Enhancements

- Add pagination to GET endpoints
- Add search/filter functionality
- Add data export (CSV/Excel)
- Add analytics and reporting endpoints
- Add email notifications
- Add file upload for product images
- Add audit logs

## 📄 License

ISC

## 👨‍💻 Author

Built as a professional backend project for SME ERP System

---

 Role
Admin    → Full control
Manager  → Manage but no delete
Employee → Read + Sales only

**Happy Coding! 🎉**
#   S M E - E R P - b a c k e n d - s y s t e m  
 #   S M E - E R P - b a c k e n d - s y s t e m  
 #   S M E - E R P - b a c k e n d - s y s t e m  
 #   S M E - E R P - b a c k e n d - s y s t e m  
 