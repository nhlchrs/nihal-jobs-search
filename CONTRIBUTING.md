# Contributing to Job Search Agent

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Getting Started

1. **Fork the repository**
2. **Clone your fork:**
   ```bash
   git clone https://github.com/your-username/agent-nihal-job.git
   cd agent-nihal-job
   ```
3. **Create a branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Setup

1. **Install dependencies:**
   ```bash
   make install
   # or
   npm run install:all
   ```

2. **Set up environment variables:**
   ```bash
   make setup-env
   # Edit backend/.env with your configuration
   ```

3. **Start development servers:**
   ```bash
   make dev
   ```

## Code Style

### JavaScript/Node.js
- Use ES6+ features
- Use async/await over promises
- Follow Airbnb JavaScript Style Guide
- Use meaningful variable names
- Add JSDoc comments for functions

### React
- Use functional components and hooks
- Keep components small and focused
- Use prop-types or TypeScript for type checking
- Follow React best practices

### Go
- Follow standard Go conventions
- Use `gofmt` for formatting
- Add comments for exported functions
- Handle errors properly

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples:
```bash
git commit -m "feat(backend): add salary range filter to job search"
git commit -m "fix(frontend): resolve pagination bug on jobs page"
git commit -m "docs: update API documentation for new endpoints"
```

## Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new features
3. **Ensure all tests pass:**
   ```bash
   make test
   ```
4. **Update CHANGELOG.md** with your changes
5. **Create pull request** with:
   - Clear title and description
   - Link to related issues
   - Screenshots for UI changes

### PR Template:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Added new tests
- [ ] Manual testing completed

## Screenshots (if applicable)

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
```

## Feature Requests

1. **Check existing issues** to avoid duplicates
2. **Open a new issue** with:
   - Clear title
   - Detailed description
   - Use case examples
   - Proposed solution (optional)

## Bug Reports

Include:
- **Description** of the bug
- **Steps to reproduce**
- **Expected behavior**
- **Actual behavior**
- **Environment:**
  - OS
  - Node.js version
  - Browser (for frontend issues)
  - Go version (for scraper issues)
- **Screenshots** or error messages

## Areas for Contribution

### High Priority
- [ ] Add more job board integrations
- [ ] Implement email notifications
- [ ] Add resume matching algorithm
- [ ] Improve search relevance
- [ ] Add authentication system

### Medium Priority
- [ ] Add unit and integration tests
- [ ] Improve error handling
- [ ] Add logging and monitoring
- [ ] Performance optimization
- [ ] Add internationalization (i18n)

### Low Priority
- [ ] UI/UX improvements
- [ ] Mobile responsiveness
- [ ] Dark mode
- [ ] Job application tracking
- [ ] Interview preparation resources

## Code Review Process

1. **At least one approval** required
2. **All CI checks** must pass
3. **Address review comments**
4. **Squash commits** before merging (if needed)

## Community

- Be respectful and constructive
- Help others in discussions
- Follow the Code of Conduct

## Questions?

- Open a discussion on GitHub
- Check existing documentation
- Ask in pull request comments

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing! 🎉**
