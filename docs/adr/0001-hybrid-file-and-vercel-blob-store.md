# Hybrid local-file / Vercel Blob persistence

Supabase was dropped as overkill, but Vercel serverless functions cannot persist files written to the project folder. Decision: the store and uploaded Excel files live in `data/` (JSON + uploads folder) during local development, and in Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set. One store JSON blob holds subjects, sessions, batches, and results; each upload is a separate blob referenced by its batch.

Consequences: local writes are serialized in-process; Blob mode has no cross-instance lock (single admin assumed). Blob URLs are public-but-unguessable, so uploaded personal data relies on unguessable names; move to a private store if that is not acceptable.
