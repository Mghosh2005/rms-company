import React from "react";
import { prisma } from "@/lib/db";
import { FaqsManager } from "@/components/admin/faqs-manager";

export default async function AdminFaqsPage() {
  const faqs = await prisma.fAQ.findMany({ orderBy: { sortOrder: "asc" } });
  return <FaqsManager initialFaqs={faqs} />;
}
