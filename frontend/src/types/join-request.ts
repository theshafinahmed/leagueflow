export type JoinRequestStatus = "pending" | "accepted" | "rejected" | "cancelled";

/** The viewer's own request, as returned on the tournament detail endpoint. */
export interface JoinRequest {
  id: number;
  status: JoinRequestStatus;
  role: string;
  message: string | null;
  createdAt: string;
}

/** A pending request as seen by the organizer's inbox — includes who sent it. */
export interface PendingJoinRequest {
  id: number;
  userId: number;
  name: string;
  role: string;
  message: string | null;
  createdAt: string;
}
