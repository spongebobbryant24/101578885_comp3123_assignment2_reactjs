# Screenshots and manual verification

Capture your own running Docker application. The supplied assignment pictures are examples, not your submission evidence. Keep the browser address bar, relevant account name, action/result and readable messages visible. Use fictional people and disposable accounts. Never include `.env`, database connection passwords or full JWTs.

Prepare one labeled PDF named **`101578885_comp3123_assignment2-screenshots.pdf`**. The brief does not prescribe a screenshot count; combine related evidence only when every result remains readable. The rows below are evidence groups, not a fixed image count.

## Suggested order and labels

| Label                                        | Capture                                                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 01 - Docker Compose services                 | `docker compose ps` showing frontend, backend, mongo and mongo-express running; health checks healthy         |
| 02 - MongoDB users and password hashes       | Mongo Express -> `comp3123_assignment2` -> `users`; two usernames and bcrypt hashes, no plaintext passwords   |
| 03 - Employee ownership and profile pictures | `employees`; matching `user` ObjectIds and `profile_picture` paths for the two users                          |
| 04 - Signup successful                       | React login screen showing the account-created confirmation                                                   |
| 05 - Signup validation                       | Required/invalid field errors, including password requirements                                                |
| 06 - Invalid login                           | Backend invalid-credentials message from a validly formatted username and wrong password                      |
| 07 - Employee list - User A                  | Signed-in username, A's employees, thumbnails and available actions                                           |
| 08 - Add employee with picture preview       | All seven employee fields and selected picture preview before submission                                      |
| 09 - Employee created and details            | Saved details, stored picture, salary, joining date and record information                                    |
| 10 - Update employee                         | Existing values pre-filled and changed details or replacement picture                                         |
| 11 - Updated values saved                    | Details after successful update; show the changed value/picture                                               |
| 12 - Delete confirmation                     | Confirmation dialog before sending deletion                                                                   |
| 13 - Employee deleted                        | Success message and resulting directory; use an extra disposable record so ownership examples remain          |
| 14 - Search - User A                         | Department and/or position filters with only A's matching employees                                           |
| 15 - Search - User B                         | Same matching filters with only B's employees; show B's signed-in username                                    |
| 16 - Search with no matches                  | No-matches empty state and Clear search control                                                               |
| 17 - Rejected picture type                   | UI rejection for a non-image; also capture Postman request 36's backend 400                                   |
| 18 - Rejected oversized picture              | UI 2 MB message; Postman request 37 independently proves backend 413                                          |
| 19 - User A cannot view B                    | A's account name and forbidden result at `/employees/<B-id>`                                                  |
| 20 - User A cannot edit B                    | A's account and forbidden result at `/employees/<B-id>/edit`; no save control                                 |
| 21 - User B cannot view A                    | Repeat with B logged in and A's employee ID                                                                   |
| 22 - User B cannot edit A                    | Repeat edit-URL check in the opposite direction                                                               |
| 23 - Cross-user deletion rejected            | Postman 403 responses in both directions; React does not offer deletion controls for inaccessible records     |
| 24 - Logout and protected-route redirect     | Logged-out message on login; revisit an employee URL or use Back and show login rather than protected content |
| 25 - Invalid session handling                | Login redirect with the invalid/expired-session message after the test below                                  |
| 26 - Rate limiting in React                  | Actual backend 429 rendered as a wait message in the login form                                               |
| 27 - Health check                            | `http://localhost:5000/health` showing database connected                                                     |
| 28 - Local application logs                  | JSON records showing method/path/status, auth or ownership failures, and no secrets                           |
| 29 - Mobile layout                           | Narrow browser width showing usable navigation, form or directory controls                                    |
| 30 - Postman collection results              | Main collection runner summary and selected search/upload/ownership responses                                 |

## Two-user workflow

1. Sign up A and B through React using different disposable usernames/emails. Record their credentials privately for marking.
2. Under A, create an Engineering/Developer employee and copy the **Employee ID** from details. Under B, create another Engineering/Developer employee and record B's ID.
3. Under A, list and search Engineering/Developer. B's employee must not appear. Type B's details and edit URLs and capture the forbidden results. The page must not display B's data or offer update/delete controls.
4. Repeat under B with A's ID.
5. Postman's main collection separately tests actual GET/PUT/DELETE requests in both directions and asserts 403. Its generated accounts differ from your manually created React accounts; do not confuse the IDs.
6. Delete only an extra record for the delete-success screenshots. Leave at least one employee per marking account for evaluation.

## Upload rejection tests

`npm run setup` creates `postman/fixtures/avatar.png`, `not-an-image.txt`, and `too-large.png` (2 MB plus one byte).

- Choose the valid PNG and capture the preview, saved details and list thumbnail.
- For the text file, use the file chooser's **All files** option if necessary. React should reject it; Clear selection restores the optional-picture form. Postman request 36 tests server rejection independently.
- Choose `too-large.png` for the size message. Request 37 proves the server enforces its own limit even when client validation is bypassed.
- Postman 26 checks picture-only replacement, and request 38 checks that another user's picture cannot be replaced.

## Invalid and expired sessions

For an invalid session, sign in normally. In browser DevTools -> Application/Storage -> Local Storage, edit the `comp3123_assignment2_session` entry: replace only the `token` value with `invalid-for-test`, preserving valid JSON and the user metadata. Refresh, close DevTools, and capture the redirect/message. Do not screenshot a real token.

To demonstrate expiry separately, set `JWT_EXPIRES_IN=5s` in the private root `.env`, recreate the backend, log in for a new short-lived token, wait more than five seconds, and refresh. Restore `JWT_EXPIRES_IN=1h` and recreate the backend afterwards. Changing the setting does not shorten tokens issued earlier.

```bash
docker compose up -d --force-recreate backend
```

## Rate-limit screenshot

1. Log out. In the private root `.env`, temporarily set `AUTH_RATE_LIMIT_MAX=3`.
2. Recreate the backend with the command above. This starts a fresh counter.
3. On React login, use a validly formatted username and deliberately wrong password. Submit three times; the fourth should display the rate-limit wait message. Client-required-field errors do not send a request and therefore do not count.
4. Capture the UI. To verify the HTTP code, inspect its Network request without revealing Authorization values.
5. To run `postman/RateLimit.postman_collection.json`, recreate the backend again first; it expects its own fresh four requests.
6. Restore `AUTH_RATE_LIMIT_MAX=30` and recreate the backend. Do not leave the temporary low limit enabled for marking.

## Database and log evidence

Open Mongo Express using the viewer credentials from root `.env` privately. Inspect the database and two collections. MongoDB users used for application login are documents in `users`; MongoDB's own database administrator/application accounts are separate infrastructure accounts.

For logs:

```bash
docker compose exec backend tail -n 20 /app/logs/app.log
```

Take screenshots before the Postman collection's final deletions if relying on its generated employees. No genuine browser or Docker screenshots were fabricated or supplied as completed evidence.
