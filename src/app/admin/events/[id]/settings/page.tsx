import { createAdminClient } from "@/lib/supabase/admin";
import type { EventSettingsRow } from "@/lib/types/database";
import { SettingsForm } from "./SettingsForm";

export default async function EventSettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = createAdminClient();
  const { data: settings } = await admin
    .from("event_settings")
    .select("*")
    .eq("event_id", id)
    .single<EventSettingsRow>();

  if (!settings) return null;
  return <SettingsForm eventId={id} settings={settings} />;
}
