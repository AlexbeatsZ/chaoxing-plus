# PDF naming and saving

The preview frame supplies the readable courseware title. Use that title ahead of
the status endpoint's `filename`, which may be an internal storage basename.
Normalize it once: preserve Chinese/Unicode and spaces, replace filesystem-invalid
characters, remove the original document extension and append `.pdf`.

Only the status endpoint's `pdf` field supplies the converted PDF. Never substitute
the original-file `download` field. Existing HTTPS, hostname, PDF path, attachment
ID and current-frame checks remain part of the source trust boundary.

Fetch the PDF through `GM_xmlhttpRequest` with `responseType: blob`, using the
existing Chaoxing/cldisk connect hosts. Reject non-success HTTP responses and
payloads without a PDF header in the first 1024 bytes. This prevents saving a login
or error page as a PDF. Save a local Blob URL through an anchor's `download`
attribute using the same name displayed in the panel. This removes the remote URL
basename and server Content-Disposition from the final save operation.

Remove the temporary anchor immediately; revoke its Blob URL after 60 seconds so
the browser has time to consume it. The completion message says the file was
submitted to the browser, since an anchor cannot confirm disk-write completion or
whether the user cancelled a Save As dialog. The preview link still opens the
remote PDF, whose viewer may retain the server's internal filename.

Do not silently fall back to a remote URL download after a failed byte request:
that would reintroduce the reported naming bug. Show the retryable error instead.
One whole PDF is buffered in memory during a download. Review this design and the
distribution contract before reusing the implementation in another project.

Validation: `npm run check`, `npm test`; use a browser fixture with a readable
preview title and deliberately hashed server basename to verify the saved name.
