# Deployment

1. Initialize Git and create a public repository. Do not push automatically without approval.
2. Create MongoDB Atlas M0, database user and network access.
3. Render: create a Free web service from `render.yaml` or manually select the `server` directory.
4. Set `MONGODB_URI`, `CLIENT_URL`, `ROLL_NO`, `NODE_ENV=production` and optional `GIT_COMMIT`.
5. Render provides `RENDER_GIT_COMMIT`; `/health` returns its first seven characters.
6. Verify `https://<backend>/health`.
7. Vercel: import `client`, set `VITE_API_URL=https://<backend>`.
8. Update Render `CLIENT_URL` to the exact Vercel origin.
9. Redeploy the backend and verify `/health` and scenario sharing.
10. For a public GitHub repository, document credentials separately and never commit `.env`.

The frontend SPA rewrite is in `client/vercel.json`. The application must remain live for seven days after the deadline. Do not redeploy after the deadline except for an evaluator-authorized viva change.
