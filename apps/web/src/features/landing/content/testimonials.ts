/*
 * PLACEHOLDERS. ReachBox has no customer quotes yet, and inventing them would be fake
 * reviews. Replace each entry with a real quote (with permission). Each person should
 * appear once.
 */
export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  result: string;
}

const slot = (n: number): Testimonial => ({
  quote: "A real customer's quote goes here, in their own words, about one specific result.",
  name: `Customer ${n}`,
  role: "Role",
  company: "Company",
  result: "One measurable result",
});

export const TESTIMONIALS = {
  title: "What teams say after a month.",
  featured: {
    ...slot(1),
    quote:
      "The featured quote goes here: the strongest real story you have, two or three sentences long, from someone your buyers will recognise.",
  },
  grid: [2, 3, 4, 5, 6, 7].map(slot),
};
