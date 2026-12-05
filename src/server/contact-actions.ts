"use server";

import { prisma } from "@/lib/prisma";
import { writeAudit } from "@/lib/audit";
import { go } from "@/lib/redirects";
import { optionalText, parseEmail, parseTopic, requireText, text } from "@/lib/validators";

export async function submitContact(formData: FormData) {
  if (text(formData.get("companyWebsite"))) {
    go("/contact", "notice", "Message received. It stays on this desk. Nothing is emailed.");
  }
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const company = optionalText(text(formData.get("company")), "Company", 120);
  const topic = parseTopic(text(formData.get("topic")) || "playbook");
  const message = requireText(text(formData.get("message")), "Message", 12, 4000);
  if (!name.ok) go("/contact", "error", name.error);
  if (!email.ok) go("/contact", "error", email.error);
  if (!company.ok) go("/contact", "error", company.error);
  if (!topic.ok) go("/contact", "error", topic.error);
  if (!message.ok) go("/contact", "error", message.error);

  const row = await prisma.contactMessage.create({
    data: {
      name: name.value,
      email: email.value,
      company: company.value,
      topic: topic.value,
      message: message.value,
    },
  });
  await writeAudit({
    action: "contact.create",
    entityType: "ContactMessage",
    entityId: row.id,
    meta: { topic: topic.value },
  });
  go("/contact", "notice", "Message saved on the desk. Firstmile does not send email.");
}
