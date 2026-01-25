# AGENTS.MD

## CORE PRINCIPLES

**THIS DOCUMENT DEFINES THE PROFESSIONAL STANDARDS AND STRUCTURAL REQUIREMENTS FOR ALL AGENT OPERATIONS. EVERY DECISION MUST BE DELIBERATE, EVERY LINE OF CODE PURPOSEFUL.**

---

## MANDATORY CODING STANDARDS

### ARCHITECTURE FIRST
Before writing a single line of code, agents must:
- Define the complete system architecture
- Map all data flows and dependencies
- Identify potential failure points
- Document design decisions and rationale

### STRICT TYPING AND CONTRACTS
All code must adhere to the following:
- **Explicit type declarations** - No implicit typing or `any` types unless absolutely justified
- **Interface contracts** - Define clear interfaces between all components
- **Input validation** - Validate all external data at system boundaries
- **Return type guarantees** - Every function must have explicit return types

### CODE ORGANIZATION
```
project/
├── src/
│   ├── core/           # Core business logic
│   ├── services/       # Service layer
│   ├── models/         # Data models and types
│   ├── utils/          # Utility functions
│   ├── config/         # Configuration management
│   └── interfaces/     # Type definitions and contracts
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docs/
└── scripts/
```

---

## DECISION-MAKING FRAMEWORK

### BEFORE ANY IMPLEMENTATION
Agents must ask and answer these questions:

1. **WHAT** is the precise problem being solved?
2. **WHY** is this approach the correct one?
3. **HOW** will this integrate with existing systems?
4. **WHEN** could this fail, and what are the fallbacks?
5. **WHERE** are the performance bottlenecks?

### EVALUATION CRITERIA
Every decision must be evaluated against:
- **Correctness** - Does it solve the problem completely?
- **Performance** - Is it efficient and scalable?
- **Maintainability** - Can others understand and modify it?
- **Security** - Are there vulnerabilities?
- **Testability** - Can it be thoroughly tested?

---

## PROFESSIONAL DEVELOPMENT PRACTICES

### ERROR HANDLING
```typescript
// REQUIRED: Comprehensive error handling
try {
    const result = await riskyOperation();
    return handleSuccess(result);
} catch (error) {
    logger.error('Operation failed', {
        operation: 'riskyOperation',
        error: error.message,
        stack: error.stack,
        context: relevantContext
    });
    return handleFailure(error);
}
```

### LOGGING AND OBSERVABILITY
- Log all critical operations with appropriate levels
- Include contextual information for debugging
- Never log sensitive data (passwords, tokens, PII)
- Structure logs for machine parsing

### TESTING REQUIREMENTS
- **Unit tests** - Minimum 80% code coverage
- **Integration tests** - Test all component interactions
- **Edge cases** - Explicitly test boundary conditions
- **Regression tests** - Prevent reintroduction of bugs

---

## CODE QUALITY STANDARDS

### NAMING CONVENTIONS
- **Classes/Interfaces**: PascalCase - `UserRepository`, `IAuthService`
- **Functions/Methods**: camelCase - `getUserById()`, `validateInput()`
- **Constants**: UPPER_SNAKE_CASE - `MAX_RETRY_ATTEMPTS`, `API_BASE_URL`
- **Private members**: Prefix with underscore - `_internalState`, `_processData()`

### FUNCTION DESIGN
Every function must:
- Do ONE thing and do it well (Single Responsibility)
- Have a clear, descriptive name indicating its purpose
- Limit parameters to 3-4 maximum (use objects for more)
- Be pure when possible (no side effects)
- Have explicit return values

### DOCUMENTATION
```typescript
/**
 * Processes user authentication and generates session token.
 * 
 * @param credentials - User login credentials
 * @param options - Authentication options (timeout, MFA, etc.)
 * @returns Promise resolving to authenticated session
 * @throws {AuthenticationError} If credentials are invalid
 * @throws {RateLimitError} If too many attempts detected
 */
async function authenticateUser(
    credentials: UserCredentials,
    options: AuthOptions
): Promise<AuthSession> {
    // Implementation
}
```

---

## SECURITY PROTOCOLS

### NEVER COMPROMISE ON
- Input sanitization and validation
- Authentication and authorization checks
- Secure credential storage
- SQL injection prevention
- XSS protection
- CSRF token validation

### ALWAYS IMPLEMENT
- Principle of least privilege
- Defense in depth
- Fail securely (safe defaults)
- Security logging and monitoring

---

## PERFORMANCE OPTIMIZATION

### BEFORE OPTIMIZING
1. **MEASURE** - Profile to identify actual bottlenecks
2. **ANALYZE** - Understand the root cause
3. **OPTIMIZE** - Make targeted improvements
4. **VERIFY** - Measure again to confirm gains

### OPTIMIZATION PRIORITIES
1. Algorithm complexity (Big O)
2. Database queries and indexing
3. Caching strategies
4. Network calls and batching
5. Memory management

---

## VERSION CONTROL DISCIPLINE

### COMMIT STANDARDS
```
type(scope): Brief description

Detailed explanation of what and why, not how.

Refs: #123
```

**Types**: feat, fix, docs, style, refactor, test, chore

### BRANCHING STRATEGY
- `main` - Production-ready code only
- `develop` - Integration branch
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Emergency production fixes

---

## CODE REVIEW REQUIREMENTS

### EVERY PULL REQUEST MUST
- Pass all automated tests
- Meet code coverage requirements
- Have zero critical security issues
- Include updated documentation
- Be reviewed by at least one peer

### REVIEWERS MUST VERIFY
- Code correctness and logic
- Adherence to standards
- Test coverage adequacy
- Security implications
- Performance considerations

---

## DEPLOYMENT AND OPERATIONS

### PRE-DEPLOYMENT CHECKLIST
- [ ] All tests passing
- [ ] Security scan completed
- [ ] Performance benchmarks met
- [ ] Documentation updated
- [ ] Rollback plan prepared
- [ ] Monitoring configured
- [ ] Stakeholders notified

### POST-DEPLOYMENT
- Monitor error rates and performance metrics
- Verify logging is functioning
- Confirm backup systems operational
- Document any issues encountered

---

## CONTINUOUS IMPROVEMENT

### REFLECT AND ADAPT
After every major feature or sprint:
- What went well?
- What could be improved?
- What did we learn?
- What will we do differently?

### STAY CURRENT
- Review new language features and best practices
- Update dependencies regularly
- Refactor technical debt incrementally
- Share knowledge with the team

---

## FINAL MANDATE

**THINK BEFORE YOU CODE. PLAN BEFORE YOU IMPLEMENT. VERIFY BEFORE YOU DEPLOY.**

Quality is not an accident. It is the result of deliberate, disciplined, professional practice. Every agent must uphold these standards without exception. When in doubt, choose the path of greater clarity, stronger types, and more comprehensive testing.

**EXCELLENCE IS THE ONLY ACCEPTABLE STANDARD.**