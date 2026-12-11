export const MANAGEMENT_ROLES = ["barber"];

export function isManagement(role?: string): boolean {
  // Return false if role is not provided
  if (!role) return false;

  // Normalize text: remove diacritics, convert to lowercase, and trim whitespace
  const normalizedRole = role
    .normalize("NFD") // Separate diacritics from base characters (e.g., "Á" becomes "A" + "´")
    .replace(/[\u0300-\u036f]/g, "") // Remove all diacritics separated in the previous step
    .toLowerCase() // Convert text to lowercase (e.g., "CLIENTE" becomes "cliente")
    .trim(); // Remove leading and trailing whitespace

  // Check if the formatted role is allowed
  return MANAGEMENT_ROLES.includes(normalizedRole);
}