import React from "react";
import { prisma } from "@/lib/db";
import { TestimonialsManager } from "@/components/admin/testimonials-manager";

export default async function AdminTestimonialsPage() {
  const items = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return <TestimonialsManager initialItems={items} />;
}
