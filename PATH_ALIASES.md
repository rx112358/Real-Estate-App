# 📍 Path Aliases Configuration

This project uses `jsconfig.json` files to establish root-based imports, eliminating complex relative paths and making the codebase more maintainable.

## Overview

### What was changed:
- ❌ **Before**: `import { CRUDService } from '../../../services/crudService.js'`
- ✅ **After**: `import { CRUDService } from '@services/crudService.js'`

---

## Configuration Files

### 1. Root `jsconfig.json` (real-estate-app/)
```json
{
  "compilerOptions": {
    "paths": {
      "@services/*": ["backend/src/services/*"],
      "@models/*": ["backend/src/models/*"],
      "@storage/*": ["backend/src/storage/*"],
      "@routes/*": ["backend/src/routes/*"],
      "@middleware/*": ["backend/src/middleware/*"],
      "@config/*": ["backend/config/*"]
    }
  }
}
```

Used by IDEs and editors for code completion and navigation.

### 2. Backend `jsconfig.json` (backend/)
```json
{
  "compilerOptions": {
    "paths": {
      "@services/*": ["./src/services/*"],
      "@models/*": ["./src/models/*"],
      "@storage/*": ["./src/storage/*"],
      "@routes/*": ["./src/routes/*"],
      "@middleware/*": ["./src/middleware/*"],
      "@config/*": ["./config/*"],
      "@/*": ["./src/*"]
    }
  }
}
```

Configured for Node.js ES modules to resolve paths correctly at runtime.

### 3. Frontend `jsconfig.json` (frontend/)
```json
{
  "compilerOptions": {
    "paths": {
      "@components/*": ["./components/*"],
      "@/*": ["./app/*"],
      "@lib/*": ["./lib/*"],
      "@utils/*": ["./utils/*"]
    }
  }
}
```

Next.js automatically supports `@/` alias. Additional aliases for convenience.

---

## Backend Path Aliases

### Available Aliases:

| Alias | Resolves To | Usage |
|-------|-------------|-------|
| `@services` | `backend/src/services` | Business logic services |
| `@models` | `backend/src/models` | Data models (Property, Owner) |
| `@storage` | `backend/src/storage` | Storage implementations |
| `@routes` | `backend/src/routes` | API route handlers |
| `@middleware` | `backend/src/middleware` | Express middleware |
| `@config` | `backend/config` | Configuration files |

### Examples:

#### Before (relative paths):
```javascript
import { CRUDService } from '../services/crudService.js';
import { Property } from '../models/property.js';
import { telegramConfig } from '../config/telegram.js';
import { authMiddleware } from '../middleware/auth.js';
```

#### After (path aliases):
```javascript
import { CRUDService } from '@services/crudService.js';
import { Property } from '@models/property.js';
import { telegramConfig } from '@config/telegram.js';
import { authMiddleware } from '@middleware/auth.js';
```

---

## Frontend Path Aliases

### Available Aliases:

| Alias | Resolves To | Usage |
|-------|-------------|-------|
| `@/` | `frontend/app` | Pages and app directory |
| `@components/` | `frontend/components` | React components |

### Examples:

#### Current setup (already using aliases):
```javascript
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PropertyCard from '@/components/PropertyCard';
import PropertyModal from '@/components/PropertyModal';
import FilterSidebar from '@/components/FilterSidebar';
```

#### Alternative (using @components/ alias):
```javascript
import Header from '@components/Header';
import Footer from '@components/Footer';
```

---

## Files Updated

### Backend:
1. `backend/server.js` - Entry point
2. `backend/src/app.js` - Express app setup
3. `backend/src/routes/properties.js` - Property routes
4. `backend/src/routes/owners.js` - Owner routes
5. `backend/src/services/propertyService.js` - Property service
6. `backend/src/services/ownerService.js` - Owner service
7. `backend/src/storage/telegram.storage.js` - Storage implementation

### Frontend:
- Already uses Next.js default `@/` alias
- Configured in `frontend/jsconfig.json`

---

## Benefits

✅ **Cleaner Imports**
- Easier to read and understand
- No more counting `../../../` levels

✅ **IDE Support**
- Better autocomplete
- Easier navigation (Ctrl+Click to jump)
- Better refactoring support

✅ **Maintainability**
- Moving files doesn't break imports
- Centralized path configuration
- Consistent import style

✅ **Scalability**
- Easy to add new aliases
- Clear project structure
- Better for large projects

---

## How It Works

### IDE Resolution:
When you use autocomplete or Ctrl+Click:
1. IDE checks `jsconfig.json` in the directory
2. Finds matching path alias pattern
3. Resolves to the correct file location
4. Enables navigation and suggestions

### Module Resolution at Runtime:
TypeScript/Node.js path mapping works as follows:
1. When importing `@services/crudService.js`
2. TypeScript checks `paths` in jsconfig.json
3. Finds pattern: `@services/*` → `./src/services/*`
4. Resolves to actual file location
5. Module loader processes the mapped path

---

## Adding New Paths

### To add a new alias:

1. **Update `backend/jsconfig.json`:**
```json
{
  "compilerOptions": {
    "paths": {
      "@services/*": ["./src/services/*"],
      "@utils/*": ["./src/utils/*"],
      "@hooks/*": ["./src/hooks/*"]
    }
  }
}
```

2. **Use in code:**
```javascript
import { formatPrice } from '@utils/formatters.js';
import { useProperties } from '@hooks/useProperties.js';
```

### For frontend, update `frontend/jsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@components/*": ["./components/*"],
      "@lib/*": ["./lib/*"],
      "@hooks/*": ["./hooks/*"],
      "@utils/*": ["./utils/*"]
    }
  }
}
```

---

## Troubleshooting

### IDE Not recognizing paths?
- Restart your IDE/editor
- Clear cache: Delete `.next` or `node_modules`
- Verify `jsconfig.json` syntax is valid

### Node.js Runtime Error?
- Ensure `jsconfig.json` is in the same folder as `package.json`
- Check baseUrl points to correct directory
- Verify import statement matches alias pattern

## TypeScript Projects

If you upgrade to TypeScript, replace `jsconfig.json` with `tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@services/*": ["./src/services/*"],
      "@models/*": ["./src/models/*"],
      "@storage/*": ["./src/storage/*"]
    },
    "module": "ESNext",
    "moduleResolution": "node",
    "target": "ES2020"
  }
}
```

The `paths` syntax remains the same - no `baseUrl` needed.

---

## Best Practices

✅ **DO:**
- Use path aliases for imports
- Keep aliases organized by functionality
- Document custom aliases
- Consistent naming (use `@` prefix)

❌ **DON'T:**
- Mix relative and alias imports in same file
- Create aliases for single files
- Use overly deep paths in aliases
- Forget to update jsconfig.json

---

## File Structure Reference

```
real-estate-app/
├── jsconfig.json                    # Root config (IDE navigation)
│
├── backend/
│   ├── jsconfig.json               # Backend config (runtime)
│   ├── server.js                   # Entry point
│   ├── config/
│   │   └── telegram.js             # Imported as @config/telegram.js
│   └── src/
│       ├── app.js
│       ├── middleware/             # Imported as @middleware/*
│       ├── models/                 # Imported as @models/*
│       ├── routes/                 # Imported as @routes/*
│       ├── services/               # Imported as @services/*
│       └── storage/                # Imported as @storage/*
│
└── frontend/
    ├── jsconfig.json               # Frontend config
    ├── app/                        # Imported as @/*
    └── components/                 # Imported as @components/*
```

---

## Resources

- [Node.js Package.json Exports](https://nodejs.org/api/packages.html#packages_exports)
- [TypeScript Path Mapping](https://www.typescriptlang.org/docs/handbook/module-resolution.html)
- [Next.js Absolute Imports](https://nextjs.org/docs/advanced-features/module-path-aliases)
- [jsconfig.json Reference](https://code.visualstudio.com/docs/languages/jsconfig)

---

## Summary

Your project now has a clean, scalable import system:
- **No more relative paths** - Use `@` prefixed aliases
- **Better IDE support** - Autocomplete and navigation work perfectly
- **Easier maintenance** - Move files without breaking imports
- **Consistent structure** - Clear organization across backend and frontend

Happy coding! 🚀
