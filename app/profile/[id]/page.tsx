import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProfilePage, requireViewer } from "@/lib/api/queries";
import { getFollowState } from "@/app/_follows/queries";
import { ProfileView } from "./profile-view";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const data = await getProfilePage(id);
  return { title: `${data?.profile.full_name ?? "Profile"} · Crewmates` };
}

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile: me } = await requireViewer();
  const data = await getProfilePage(id);
  if (!data) notFound();
  const follow = await getFollowState(data.profile.id);
  return <ProfileView person={data.profile} projects={data.projects} isMe={data.isMe} me={me} follow={follow} />;
}
