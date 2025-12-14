export interface SweetValidationErrors {
  name?: string;
  category?: string;
  price?: string;
  quantity?: string;
}

export function validateSweet(data: {
  name?: string;
  category?: string;
  price?: number;
  quantity?: number;
}): SweetValidationErrors {
  const errors: SweetValidationErrors = {};

  if (data.name !== undefined && !data.name.trim()) {
    errors.name = 'Name is required';
  }

  if (data.category !== undefined && !data.category.trim()) {
    errors.category = 'Category is required';
  }

  if (data.price !== undefined) {
    if (isNaN(data.price) || data.price <= 0) {
      errors.price = 'Price must be greater than 0';
    }
  }

  if (data.quantity !== undefined) {
    if (isNaN(data.quantity) || data.quantity < 0) {
      errors.quantity = 'Quantity must be greater than or equal to 0';
    }
  }

  return errors;
}

export function hasValidationErrors(errors: SweetValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}
