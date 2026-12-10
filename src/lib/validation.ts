import type { CheckoutFormData } from '../types/cart';

export type CheckoutErrors = Partial<Record<keyof CheckoutFormData, string>>;

export function validateCheckoutForm(data: CheckoutFormData): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (!data.fullName.trim() || data.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email.trim() || !emailRegex.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneDigits = data.phone.replace(/\D/g, '');
  if (!data.phone.trim() || phoneDigits.length < 7) {
    errors.phone = 'Please enter a valid contact phone number.';
  }

  if (!data.address.trim() || data.address.trim().length < 5) {
    errors.address = 'Please enter a complete street address.';
  }

  if (!data.city.trim() || data.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (!data.postalCode.trim() || data.postalCode.trim().length < 3) {
    errors.postalCode = 'Please enter a valid postal code.';
  }

  if (!data.country.trim()) {
    errors.country = 'Please select or enter a country.';
  }

  return errors;
}
