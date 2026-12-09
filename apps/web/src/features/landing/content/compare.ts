export interface CompareRow {
  to: string;
  time: string;
  status: "sent" | "failed" | "scheduled";
  note?: string;
}

const people = [
  "maya@northwind.io",
  "d.okafor@lumenstack.com",
  "priya@fieldnote.app",
  "jonas@kettle.so",
  "sara@harborline.co",
  "tom@brightpath.dev",
];

