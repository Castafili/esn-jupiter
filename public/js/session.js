export function getRole() {
  return sessionStorage.getItem("userRole") || "staff"; // "erasmus" | "staff"
}