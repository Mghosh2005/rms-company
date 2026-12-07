import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/cms";
import { ContactClient } from "@/components/pages/contact-client";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("contact", "/contact");
}

export default function ContactPage() {
  return <ContactClient />;
}
