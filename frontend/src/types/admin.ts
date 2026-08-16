/** Mirrors what AdminController returns — camelCase, aggregated for the admin panel only. */
export interface AdminStats {
  totalUsers: number;
  totalTournaments: number;
  totalTeams: number;
  totalMatches: number;
  completedMatches: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  districtName: string;
  admin: boolean;
  banned: boolean;
  createdAt: string;
}

export interface AdminTournament {
  id: number;
  name: string;
  districtName: string;
  startDate: string;
  banned: boolean;
  memberCount: number;
}
