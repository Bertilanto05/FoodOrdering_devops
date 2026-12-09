# Food Delivery Management System (Monolithic)

## Technology
- Node.js + Express
- MongoDB + Mongoose
- HTML, CSS, JavaScript

## Requirements
Install Node.js (LTS) and MongoDB Community Server, or use MongoDB Atlas.

## Run in VS Code
1. Extract the ZIP and open the `food-delivery-system` folder in VS Code.
2. Start MongoDB locally, or create a MongoDB Atlas database.
3. Open `.env` and set `MONGO_URI`. Change `JWT_SECRET` to a long random value.
4. Open the VS Code terminal in this folder and run:
   ```bash
   npm install
   npm run dev
   ```
   For normal start use `npm start`.
5. Open http://localhost:5000

## Important: add sample data
The project starts with an empty database. Register a user through the website.
To add restaurants and food, use the admin API. First create an admin user:
- Register normally using `/api/users/register`.
- In MongoDB Compass, open `food_delivery` -> `users`, find that user and change `role` from `customer` to `admin`.
- Log in again to get a token.
- Use Postman or Thunder Client with header `Authorization: Bearer YOUR_TOKEN`.

Create a restaurant:
POST http://localhost:5000/api/restaurants
```json
{
  "name": "Spice Garden",
  "description": "South Indian and North Indian food",
  "address": "Coimbatore",
  "cuisine": "Indian"
}
```
Copy the returned restaurant `_id`, then create a food item:
POST http://localhost:5000/api/foods
```json
{
  "restaurant": "PASTE_RESTAURANT_ID",
  "name": "Veg Meals",
  "description": "South Indian meals",
  "price": 120,
  "category": "Meals"
}
```
Repeat to add more restaurants and menu items. The customer website will then display them.

## API routes

| Service | Method | Endpoint | Access |
|---|---|---|---|
| User account | POST | `/api/users/register` | Public |
| User account | POST | `/api/users/login` | Public |
| User profile | GET/PUT | `/api/users/me` | Logged in |
| Restaurant listing | GET | `/api/restaurants` | Public |
| Restaurant management | POST/PUT/DELETE | `/api/restaurants` | Admin |
| Food menu | GET | `/api/foods?restaurant=ID` | Public |
| Food management | POST/PUT/DELETE | `/api/foods` | Admin |
| Shopping cart | GET/POST/PUT/DELETE | `/api/cart` and `/api/cart/items` | Logged in |
| Order placement | POST | `/api/orders` | Logged in |
| Order history | GET | `/api/orders/my` | Logged in |
| Order status | PUT | `/api/orders/:id/status` | Admin |
| Online payment demo | POST | `/api/payments` | Logged in |
| Payment history | GET | `/api/payments/my` | Logged in |
| Order tracking | GET | `/api/tracking/:orderId` | Order owner |
| Delivery management | GET/PUT | `/api/deliveries` | Admin |

## Demo payment warning
`Demo Online Payment` is only a simulated payment record for academic demonstration. It does not contact a bank or payment gateway. Never collect card numbers, CVV, UPI PINs, or real payment credentials in this demo. For real payments, integrate a trusted provider such as Razorpay or Stripe on the server and verify signed payment webhooks.

## Roles and admin setup
New registrations are `customer` by default. For this academic starter project, promote your own test account to `admin` using MongoDB Compass as described above. Do not expose admin role editing in a public registration form.

## Notes
- This is one Express application and one MongoDB database: it is monolithic, not microservices.
- The frontend currently supports customer registration/login, restaurant browsing, menu browsing, cart, checkout, order history and tracking.
- Admin CRUD and delivery assignment are available through the protected APIs; use Postman or Thunder Client to test them.
- For production, add validation, rate limiting, logging, stronger authorization rules, inventory handling, refunds, payment webhook verification and automated tests.
