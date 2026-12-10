import { query } from "../config/database";

// Get restaurant details
export const getRestaurant = async () => {
  const result = await query(
    `SELECT * FROM restaurant
     ORDER BY updated_at DESC
     LIMIT 1`
  );

  return result[0] || null;
};

// Update restaurant details
export const updateRestaurant = async (
  name: string,
  description: string,
  address: string,
  contactNumber: string,
  openingHours: Record<string, string>,
  deliveryFee: number
) => {
  const existingRestaurant = await getRestaurant();

  if (existingRestaurant) {
    const result = await query(
      `UPDATE restaurant
       SET name = $1,
           description = $2,
           address = $3,
           contact_number = $4,
           opening_hours = $5,
           delivery_fee = $6,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [
        name,
        description,
        address,
        contactNumber,
        JSON.stringify(openingHours),
        deliveryFee,
        existingRestaurant.id,
      ]
    );

    return result[0];
  }

  const result = await query(
    `INSERT INTO restaurant (
      name,
      description,
      address,
      contact_number,
      opening_hours,
      delivery_fee
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      name,
      description,
      address,
      contactNumber,
      JSON.stringify(openingHours),
      deliveryFee,
    ]
  );

  return result[0];
};