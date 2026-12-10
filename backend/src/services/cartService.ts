import { query, sql, transaction } from "../config/database";

// Get or create a customer's cart
export const getOrCreateCart = async (userId: string) => {
  const result = await query(
    `INSERT INTO carts (user_id)
     VALUES ($1)
     ON CONFLICT (user_id)
     DO UPDATE SET updated_at = CURRENT_TIMESTAMP
     RETURNING *`,
    [userId]
  );

  return result[0];
};

// Validate customisation selections for a food item
const validateCustomizations = async (
  foodId: string,
  optionIds: string[]
) => {
  if (new Set(optionIds).size !== optionIds.length) {
    throw new Error("Duplicate customization options are not allowed");
  }

  const groups = await query(
    `SELECT
      fcg.id AS group_id,
      fcg.min_selections,
      fcg.max_selections,
      fcg.is_required,
      fco.id AS option_id
     FROM food_customization_groups fcg
     LEFT JOIN food_customization_options fco
       ON fcg.id = fco.group_id
       AND fco.is_available = TRUE
     WHERE fcg.food_id = $1`,
    [foodId]
  );

  const availableOptions = new Set(
    groups
      .filter((group: any) => group.option_id)
      .map((group: any) => group.option_id)
  );

  for (const optionId of optionIds) {
    if (!availableOptions.has(optionId)) {
      throw new Error(
        "One or more customization options are invalid or unavailable"
      );
    }
  }

  for (const group of groups) {
    const selectedCount = optionIds.filter((optionId) =>
      groups.some(
        (item: any) =>
          item.group_id === group.group_id &&
          item.option_id === optionId
      )
    ).length;

    const minimum = group.is_required
      ? Math.max(Number(group.min_selections), 1)
      : Number(group.min_selections);

    if (
      selectedCount < minimum ||
      selectedCount > Number(group.max_selections)
    ) {
      throw new Error(
        `Please select the correct number of options for ${group.group_id}`
      );
    }
  }
};

// Get cart items with food details and customisations
export const getCart = async (userId: string) => {
  const cart = await getOrCreateCart(userId);

  const items = await query(
    `SELECT
      ci.id,
      ci.food_id,
      f.name,
      f.description,
      f.price,
      f.image_url,
      ci.quantity,
      COALESCE(
        JSON_AGG(
          JSON_BUILD_OBJECT(
            'id', fco.id,
            'name', fco.name,
            'additional_price', fco.additional_price
          )
        ) FILTER (WHERE fco.id IS NOT NULL),
        '[]'
      ) AS customizations
     FROM cart_items ci
     JOIN foods f ON ci.food_id = f.id
     LEFT JOIN cart_item_customizations cic
       ON ci.id = cic.cart_item_id
     LEFT JOIN food_customization_options fco
       ON cic.customization_option_id = fco.id
     WHERE ci.cart_id = $1
     GROUP BY ci.id, f.id
     ORDER BY ci.created_at DESC`,
    [cart.id]
  );

  const total = items.reduce((sum: number, item: any) => {
    const foodPrice = Number(item.price);

    const customizationPrice = item.customizations.reduce(
      (customizationSum: number, option: any) =>
        customizationSum + Number(option.additional_price),
      0
    );

    return sum + (foodPrice + customizationPrice) * item.quantity;
  }, 0);

  return {
    id: cart.id,
    items,
    total: Number(total.toFixed(2)),
  };
};

// Add a food item to the cart
export const addToCart = async (
  userId: string,
  foodId: string,
  quantity: number,
  customizationOptionIds: string[]
) => {
  const cart = await getOrCreateCart(userId);

  const food = await query(
    `SELECT f.id
     FROM foods f
     JOIN categories c ON f.category_id = c.id
     WHERE f.id = $1
       AND f.is_available = TRUE
       AND c.is_active = TRUE`,
    [foodId]
  );

  if (!food[0]) {
    throw new Error("Food item is not available");
  }

  await validateCustomizations(foodId, customizationOptionIds);

  const result = await sql`
    WITH new_item AS (
      INSERT INTO cart_items (cart_id, food_id, quantity)
      VALUES (${cart.id}, ${foodId}, ${quantity})
      RETURNING *
    ),
    inserted_customizations AS (
      INSERT INTO cart_item_customizations (
        cart_item_id,
        customization_option_id
      )
      SELECT
        new_item.id,
        selected.option_id::uuid
      FROM new_item
      CROSS JOIN LATERAL jsonb_array_elements_text(
        ${JSON.stringify(customizationOptionIds)}::jsonb
      ) AS selected(option_id)
      RETURNING id
    )
    SELECT * FROM new_item
  `;

  return result[0];
};

// Update cart item quantity
export const updateCartItemQuantity = async (
  userId: string,
  itemId: string,
  quantity: number
) => {
  const cart = await getOrCreateCart(userId);

  const result = await query(
    `UPDATE cart_items
     SET quantity = $3, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 AND cart_id = $2
     RETURNING *`,
    [itemId, cart.id, quantity]
  );

  return result[0] || null;
};

// Replace cart item customisations
export const updateCartItemCustomizations = async (
  userId: string,
  itemId: string,
  customizationOptionIds: string[]
) => {
  const cart = await getOrCreateCart(userId);

  const item = await query(
    `SELECT id, food_id
     FROM cart_items
     WHERE id = $1 AND cart_id = $2`,
    [itemId, cart.id]
  );

  if (!item[0]) {
    return null;
  }

  await validateCustomizations(item[0].food_id, customizationOptionIds);

  const statements = [
    sql`
      DELETE FROM cart_item_customizations
      WHERE cart_item_id = ${itemId}
    `,
    ...customizationOptionIds.map(
      (optionId) => sql`
        INSERT INTO cart_item_customizations (
          cart_item_id,
          customization_option_id
        )
        VALUES (${itemId}, ${optionId})
      `
    ),
  ];

  await transaction(statements);

  return item[0];
};

// Remove one item from cart
export const removeCartItem = async (
  userId: string,
  itemId: string
) => {
  const cart = await getOrCreateCart(userId);

  const result = await query(
    `DELETE FROM cart_items
     WHERE id = $1 AND cart_id = $2
     RETURNING *`,
    [itemId, cart.id]
  );

  return result[0] || null;
};

// Clear cart
export const clearCart = async (userId: string) => {
  const cart = await getOrCreateCart(userId);

  await query(
    `DELETE FROM cart_items WHERE cart_id = $1`,
    [cart.id]
  );

  return true;
};