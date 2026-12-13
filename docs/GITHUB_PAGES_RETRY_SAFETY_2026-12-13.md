# GitHub Pages Deployment Retry Safety

- The custom Pages workflow now names the uploaded artifact with the workflow run ID and attempt number, and passes the same name to `deploy-pages`.
- This prevents a retry from finding multiple stale `github-pages` artifacts with the default shared name.
- The built-in GitHub Pages workflow completed successfully for the preceding commit; the custom post-deploy smoke check will be revalidated after this workflow fix is merged.
