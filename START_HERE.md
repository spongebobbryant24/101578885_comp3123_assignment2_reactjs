# Start here

1. Extract the **working-copy ZIP** and open the inner folder named `101578885_comp3123_assignment2_reactjs` in VS Code. You should see `backend`, `frontend`, `package.json` and `docker-compose.yml` together.
2. Start Docker Desktop and wait until the engine is running.
3. Open VS Code's terminal in that main folder and run:

   ```bash
   npm run setup
   docker compose up --build
   ```

4. Leave that terminal running. Open **http://localhost:3000**.
5. In a second terminal in the same folder:

   ```bash
   docker compose ps
   ```

6. Create an account in the app, then sign in and add an employee with a picture. Follow `docs/EVIDENCE_CHECKLIST.md` for the second account and security tests.

No host `npm install` is needed for the Docker option. Node 22.12+ is needed for the setup helper. Real `.env` files are generated privately; never upload or screenshot them.

The **backend and frontend ZIPs** are clean submission sources. Their shared outer folder/configuration is intentional: extracting both into the same destination reconstructs the complete Compose project. Use the working-copy ZIP for your own development because it also preserves the genuine Git history.

Source code is prepared and automated checks passed. You still need to run Docker, check the real browser/mobile appearance, collect your screenshots, create/push the new public GitHub repository and complete the D2L AI declaration. Detailed instructions and verification results are in `README.md` and `docs/`.
