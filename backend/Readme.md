{
  "firstName": "Masande",
  "surname": "Magoso",
  "email": "magoso.nondumo@gmail.com",
  "password": "masande",
  "contactNumber": "0825945980",
  "address": "12 scottsville road"
}

GET	/api/customizations/food/:foodId	Public
POST	/api/customizations/groups	Admin
PUT	/api/customizations/groups/:id	Admin
DELETE	/api/customizations/groups/:id	Admin
POST	/api/customizations/options	Admin
PUT	/api/customizations/options/:id	Admin
PATCH	/api/customizations/options/:id/availability	Admin
DELETE	/api/customizations/options/:id	Admin


{
  "categoryId": "3a46d890-8218-4d83-8476-a0313d9b2ebd",
  "name": "Chicken dunked Burger",
  "description": "Beef patty, lettuce, tomato, cheese and our special sauce.",
  "price": 89.99,
  "imageUrl": "https://example.com/burger.jpg"
}

{
  "foodId": "e0ca12f6-d456-4816-bddc-c53d94f6c4f6",
  "name": "Choose Your Sides",
  "type": "side",
  "minSelections": 1,
  "maxSelections": 2,
  "isRequired": true
}

{
  "groupId": "1646f868-c6ad-499e-9ceb-5ecac86fb1bb",
  "name": "Chips",
  "additionalPrice": 0
}


PORT=3000
DATABASE_URL=postgresql://neondb_owner:----------@ep-delicate-art-bh0j0170-pooler.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
JWT_SECRET=your_long_random_secret
# npg_3AYqoxvslyi0

PAYSTACK_SECRET_KEY=sk_test_your_secret_key