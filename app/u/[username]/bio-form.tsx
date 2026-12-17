"use client";

import { useActionState, useState } from "react";
import { BIO_MAX, bioLength, cleanBio } from "@/lib/validation/bio";
import { updateBio, type BioState } from "./actions";

export function BioForm({ bio }: { bio: string }) {
  const [state, formAction, pending] = useActionState<BioState, FormData>(
    updateBio,
    {},
  );
  const [text, setText] = useState(bio);
  const length = bioLength(text);
  const cleaned = cleanBio(text);
  // "Saved" stays until the text changes; typing it back the same counts as saved.
  const saved = !pending && state.savedBio === cleaned;
  const unchanged = cleaned === cleanBio(bio);

  return (
    <form action={formAction} className="bio-form">
      <div className="bs-field">
        <label htmlFor="bio">Edit bio</label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          placeholder="Tell other fans about yourself."
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-describedby="bio-count"
        />
      </div>

      <div className="bio-footer">
        <span id="bio-count" className={length > BIO_MAX ? "bio-over" : undefined}>
          {length} / {BIO_MAX}
        </span>
        <button
          type="submit"
          className={saved ? "bio-save bio-saved" : "bio-save"}
          disabled={pending || saved || unchanged || length > BIO_MAX}
        >
          {pending ? "Saving…" : saved ? "Saved ✓" : "Save bio"}
        </button>
      </div>

      {state.error && (
        <p className="register-error" role="alert">
          {state.error}
        </p>
      )}
      <span className="sr-only" role="status">
        {saved ? "Bio saved." : ""}
      </span>
    </form>
  );
}
