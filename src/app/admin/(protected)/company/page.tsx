import React from "react";
import { getPublicCompanySettings } from "@/lib/cms";
import { CompanySettingsManager } from "@/components/admin/company-manager";

export default async function AdminCompanyPage() {
  const settings = await getPublicCompanySettings();
  return <CompanySettingsManager initial={settings} />;
}
