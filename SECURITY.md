# Security Policy

## Reporting Security Issues

If you discover a security vulnerability, please report it responsibly:

- **Email**: [contact via GitHub](https://github.com/iqki/mimo-agent-benchmark/issues)
- **Do NOT** open public issues for security vulnerabilities

## API Key Security

- Never commit `config/config.json` (it's in `.gitignore`)
- Use environment variables when possible
- Rotate API keys regularly

## Scope

This project only interacts with the MiMo API (https://token-plan-cn.xiaomimimo.com/v1) and GitHub API for automated PRs. No user data is collected or transmitted elsewhere.
