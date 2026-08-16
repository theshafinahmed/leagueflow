export type NotificationType =
  | "join_accepted"
  | "join_rejected"
  | "role_assigned"
  | "team_added"
  | "team_removed"
  | "match_scheduled"
  | "match_result";

/** Named AppNotification, not Notification — that name collides with the browser's built-in Notification API. */
export interface AppNotification {
  id: number;
  type: NotificationType;
  content: string;
  isRead: boolean;
  createdAt: string;
}
