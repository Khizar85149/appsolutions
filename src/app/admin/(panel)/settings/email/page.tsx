import { EmailSettingsForm } from "@/components/admin/email-settings-form";
import { Empty, PageHeader } from "@/components/admin/ui";
import { getEmailSettings } from "@/server/admin/data";
import { requireAdmin } from "@/server/admin/session";

export default async function EmailSettingsPage() {
  const [, settings] = await Promise.all([requireAdmin(), getEmailSettings()]);

  return (
    <>
      <PageHeader
        title="Email notifications"
        description="Connect your business mailbox and choose who is emailed when an enquiry, a job application or a booking comes in."
      />
      {settings ? (
        <EmailSettingsForm initial={settings} />
      ) : (
        <Empty title="One step before this page works">
          The email settings table does not exist yet. In Supabase open SQL Editor, run the file supabase/updates/email-settings.sql, then
          reload this page.
        </Empty>
      )}
    </>
  );
}
