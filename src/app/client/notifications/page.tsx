import { getNotificationsData } from "@/server/services/client-portal.service";
import { markAllNotificationsReadAction } from "@/app/client/actions";
import { PageHeader } from "@/components/client/portal-ui";
import { NotificationsView, type NotificationRow } from "@/components/client/notifications-view";

export default async function Page() {
	const data = await getNotificationsData();
	if (!data) return null;

	const items: NotificationRow[] = data.notifications.map((n) => ({
		id: n.id,
		title: n.title,
		body: n.body,
		read: n.read,
		createdAt: n.createdAt.toISOString(),
	}));

	const hasUnread = items.some((n) => !n.read);

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Notifications & historique"
				title="Votre activité"
				description="Toutes vos notifications et l'historique de votre compte, en un seul endroit."
				actions={
					hasUnread ? (
						<form action={markAllNotificationsReadAction}>
							<button type="submit" className="btn-ghost">
								Tout marquer comme lu
							</button>
						</form>
					) : undefined
				}
			/>
			<NotificationsView items={items} />
		</div>
	);
}