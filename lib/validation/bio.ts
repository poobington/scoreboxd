import { z } from "zod";

export const BIO_MAX = 250;

// Counts characters the way Postgres char_length does, so an emoji counts as
// one here and in the bio_length constraint.
export const bioLength = (bio: string) => [...bio].length;

// Browsers send line breaks as "\r\n"; store them as "\n" so each counts once.
// The form uses this too, to tell whether the text differs from what's saved.
export const cleanBio = (bio: string) => bio.replace(/\r\n?/g, "\n").trim();

export const bioSchema = z
  .string()
  .transform(cleanBio)
  .refine((bio) => bioLength(bio) <= BIO_MAX, {
    message: `Keep your bio to ${BIO_MAX} characters or fewer.`,
  });
