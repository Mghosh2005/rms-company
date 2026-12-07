import { NextResponse } from "next/server";
import { getPublicCompanySettings } from "@/lib/cms";

export async function GET() {
  const settings = await getPublicCompanySettings();
  return NextResponse.json({
    ok: true,
    data: {
      companyName: settings.companyName,
      tagline: settings.tagline,
      logoUrl: settings.logoUrl,
      darkLogoUrl: settings.darkLogoUrl,
      companyEmail: settings.companyEmail,
      salesEmail: settings.salesEmail,
      supportEmail: settings.supportEmail,
      phone: settings.phone,
      whatsappNumber: settings.whatsappNumber,
      whatsappDefaultMessage: settings.whatsappDefaultMessage,
      address: settings.address,
      workingHours: settings.workingHours,
      mapUrl: settings.mapUrl,
      timezone: settings.timezone,
      liveDemoUrl: settings.liveDemoUrl,
      guestStorefrontDemoUrl: settings.guestStorefrontDemoUrl,
      twitterUrl: settings.twitterUrl,
      linkedinUrl: settings.linkedinUrl,
      instagramUrl: settings.instagramUrl,
      youtubeUrl: settings.youtubeUrl,
      footerDescription: settings.footerDescription,
      copyrightText: settings.copyrightText,
    },
  });
}
