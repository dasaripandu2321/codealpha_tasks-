export interface User {
  id: string;
  name: string;
  email: string;
  weightKg?: number;
  heightCm?: number;
  dob?: string;
  profilePic?: string; // local URI
}
