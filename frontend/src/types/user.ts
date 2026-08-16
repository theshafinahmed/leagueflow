/** Mirrors what AuthController returns — camelCase, password never included. */
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  districtId: number;
  admin: boolean;
  banned: boolean;
  email: string;
}
