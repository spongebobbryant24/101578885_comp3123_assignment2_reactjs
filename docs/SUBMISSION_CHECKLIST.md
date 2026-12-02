# Submission checklist

Use the public repository **`101578885_comp3123_assignment2_reactjs`**. One repository contains both applications and the four-service Docker Compose setup.

- [ ] Review the implementation and be able to explain it.
- [ ] Run `npm run setup`, then `docker compose up --build` locally.
- [ ] Verify all four services and health checks with `docker compose ps`.
- [ ] Complete the manual frontend, two-user, expiry, rate-limit and upload checks.
- [ ] Confirm the mobile layout in a real browser.
- [ ] Leave two disposable marking accounts and sample employees available.
- [ ] Record their usernames/emails/passwords in the instructor-approved private submission, never in GitHub or screenshots.
- [ ] Review/complete the actual **AI Usage Declaration form from D2L** using the assistance notes.
- [ ] Commit genuine review/testing fixes with descriptive messages and push to the new repository.
- [ ] Check that `.env`, node_modules, uploaded user files and real credentials are not tracked.

## Submit to D2L

1. Public GitHub repository link.
2. **`101578885_comp3123_assignment2_backend.zip`** and **`101578885_comp3123_assignment2_frontend.zip`**, with `node_modules` and real `.env` files excluded. The archives share an outer folder and identical common configuration; extract both into the same destination for the complete Compose project.
3. Updated **`COMP3123_Assignment2.postman_collection.json`**; include the separate rate-limit collection too.
4. README, root/backend/frontend `.env.example` files, `docker-compose.yml`, Dockerfiles and supporting configuration (included in the source ZIP/repository).
5. **`101578885_comp3123_assignment2-screenshots.pdf`**, assembled from your actual evidence.
6. Disposable marking credentials, submitted privately as directed.
7. Completed official AI Usage Declaration.

The Docker option does not require cloud URLs. If the form requests separate backend/frontend repository links, provide the same repository plus its `/tree/main/backend` and `/tree/main/frontend` links and explain the monorepo layout.

## Publishing the new repository

Create an **empty** public GitHub repository with the required name, without generating a README or gitignore there. The Git-ready working ZIP preserves the actual development history. In its extracted main folder, run:

```bash
git status
git remote -v
git remote add origin https://github.com/spongebobbryant24/101578885_comp3123_assignment2_reactjs.git
git push -u origin main
```

If `origin` is already present, inspect it before changing anything. Do not push Assignment 2 into the Assignment 1 repository. The original repository was only read during preparation.

After your own final fixes, create the two clean submission ZIPs from committed files:

```bash
npm run package
```

The files are created in `release/`. This archives normal tracked source, including `.env.example`, rather than the Git database. It excludes ignored local secrets, dependencies and generated uploads. It also excludes uncommitted changes, so review `git status` and commit intentional changes first.

## Screenshot quantities from the D2L summary

- MongoDB data: 1 primary screen.
- Postman tests: 5-8 screens.
- React CRUD: 5-8 screens.
- Search: 2-3 screens.

Use the upper end where needed to keep evidence legible. The detailed assignment additionally asks for signup/login validation, picture rejection, logout/protected routes, invalid sessions, 429, health, logs, and two-user ownership. Combine those with the primary groups where practical and append any remaining security evidence. The summary ranges do not remove the detailed security requirements.
