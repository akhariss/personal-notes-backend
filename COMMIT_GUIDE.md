# 📝 Commit Messages Guide

Detail commit messages untuk setiap versi Personal Notes Backend.

---

## 📌 Konvensi Commit

Format: `type(scope): message`

### Types:

- `feat` - Fitur baru
- `fix` - Bug fix
- `docs` - Dokumentasi
- `style` - Formatting, semicolons, dll (bukan CSS)
- `refactor` - Refactoring code
- `test` - Menambah/memperbaiki tests
- `chore` - Maintenance tasks

### Scopes:

- `auth` - Authentication
- `note` - Note management
- `tag` - Tag management
- `export` - Export functionality
- `db` - Database
- `api` - API general
- `config` - Configuration
- `test` - Testing

---

## 🚀 Version 1.0.0 - Foundation

### Initial Setup

```
feat(config): init project with express, pg, and dependencies
feat(config): add environment configuration and .gitignore
feat(db): create database schema with tables, triggers, and views
feat(db): add database connection pool and query helpers
```

### Authentication

```
feat(auth): implement user registration with password hashing
feat(auth): implement login with JWT token generation
feat(auth): add authentication middleware for protected routes
feat(auth): implement profile management and password change
```

### Notes

```
feat(note): implement note CRUD operations
feat(note): add pagination and sorting for notes list
feat(note): add search functionality for title/content
feat(note): implement pin/unpin notes
feat(note): implement archive/unarchive notes
feat(note): add soft delete capability for notes
```

### Tags

```
feat(tag): implement tag CRUD operations
feat(tag): add many-to-many relationship between notes and tags
feat(tag): add tag filtering for notes
feat(tag): add tag usage statistics
```

### Export

```
feat(export): implement CSV export for notes
feat(export): implement JSON backup export
feat(export): add export for tags
```

### Testing & Documentation

```
test(api): add comprehensive API test suite with 40+ tests
test(config): add Jest configuration and test utilities
docs(api): create API documentation with all endpoints
docs(db): create database documentation with ERD
docs(guide): create learning guide in Indonesian
docs(readme): update README with project overview
```

### Final

```
chore: prepare v1.0.0 release
```

---

## 📋 Quick Reference

### Commit untuk Setiap Task

| Version  | Focus      | Key Commits                             |
| -------- | ---------- | --------------------------------------- |
| **v1.0** | Foundation | `feat(auth)`, `feat(note)`, `feat(tag)` |
|          |            |                                         |
|          |            |                                         |

---

## 🏷️ Tagging Releases

```bash
# Setelah semua commit untuk versi selesai
git tag -a v1.0.0 -m "Version 1.0.0 - Foundation Release"

# Push tags
git push origin --tags
```

---

## ✅ Checklist Per Versi

### Before Release:

- [ ] Semua tests passed
- [ ] Documentation updated
- [ ] CHANGELOG updated
- [ ] No console.log in production code
- [ ] Environment variables documented
- [ ] Version number updated in package.json

### After Release:

- [ ] Create GitHub release
- [ ] Update demo server
- [ ] Notify users (if any)

---

**Happy Committing! 🎉**
