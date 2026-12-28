import { contactTopics } from "../../shared/contact.js";

const forms = {
  contact: {
    subject: "Go Donkey contact message",
    fields: [
      ["topic", "Topic", 80, true],
      ["message", "Message", 2000, true],
    ],
  },
  school: {
    subject: "Go Donkey school visit invitation",
    fields: [
      ["school", "School", 160, true],
      ["area", "Town / province", 120, true],
      ["yearGroups", "Student year groups", 100, true],
      ["availability", "Preferred dates", 120, false],
      ["message", "Additional details", 800, false],
    ],
  },
  host: {
    subject: "Go Donkey hosting offer",
    fields: [
      ["area", "Town / province", 120, true],
      ["availability", "Availability", 120, false],
      ["donkeySpace", "Space for the donkey", 600, true],
      ["message", "Additional details", 800, false],
    ],
  },
};

function readText(input, maxLength) {
  if (typeof input !== "string" || input.length > maxLength) return "";
  return input.trim();
}

export function prepareInquiry(input) {
  if (!input || typeof input !== "object" || !Object.hasOwn(forms, input.type)) return null;

  const { type } = input;
  const name = readText(input.name, 100);
  const email = readText(input.email, 254);
  if (!name || !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(email)) return null;
  if (type === "contact" && !contactTopics.includes(input.topic)) return null;

  const { subject, fields } = forms[type];
  const lines = [`Name: ${name}`, `Email: ${email}`];
  for (const [key, label, maxLength, required] of fields) {
    const rawValue = input[key];
    if (rawValue !== undefined && (typeof rawValue !== "string" || rawValue.length > maxLength)) return null;
    const value = readText(rawValue, maxLength);
    if (required && !value) return null;
    if (value) lines.push(`${label}: ${value}`);
  }

  return { subject, replyTo: email, text: lines.join("\n\n") };
}
