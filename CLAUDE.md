# SG_SPA — Claude Code Context

## Project Overview

ASP.NET Core 10.0 MVC web application. Server-rendered, not a modern JavaScript SPA despite the name.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | ASP.NET Core 10.0 MVC |
| Language | C# (.NET 10) |
| Templating | Razor (.cshtml) |
| Styling | Bootstrap 5 + custom CSS |
| Client scripts | jQuery + jQuery Validation Unobtrusive |
| IDE | Visual Studio (`.slnx` solution file) |

## Project Structure

```
SG_SPA/                        ← solution root
└── SG_SPA/                    ← main project
    ├── Controllers/            ← MVC controllers
    ├── Models/                 ← view models and domain models
    ├── Views/                  ← Razor views
    │   ├── Shared/             ← layout, partials, error page
    │   └── Home/               ← home and privacy pages
    ├── wwwroot/                ← static assets (CSS, JS, libs)
    ├── Program.cs              ← app startup and middleware pipeline
    ├── appsettings.json        ← production config
    ├── appsettings.Development.json
    └── SG_SPA.csproj
```

## Build & Run

```bash
# From solution root
dotnet build
dotnet run --project SG_SPA/SG_SPA.csproj

# Dev endpoints (configured in launchSettings.json)
# HTTP:  http://localhost:5273
# HTTPS: https://localhost:7213
```

## C# Conventions

- **Nullable reference types** are enabled — always handle potential nulls explicitly.
- **Implicit usings** are enabled — common namespaces (System, Microsoft.AspNetCore, etc.) are auto-imported.
- Follow standard MVC naming: `{Feature}Controller`, `{Feature}ViewModel`, views in `Views/{Controller}/`.

## Routing

Default route pattern: `{controller=Home}/{action=Index}/{id?}`

Static assets served via `MapStaticAssets()` with `WithStaticAssets()` on the route.

## Key Files

| File | Purpose |
|------|---------|
| `Program.cs` | Middleware pipeline and service registration |
| `Views/Shared/_Layout.cshtml` | Master layout (navbar, Bootstrap, jQuery) |
| `Views/Shared/_ValidationScriptsPartial.cshtml` | Client-side validation scripts partial |
| `Views/_ViewImports.cshtml` | Global namespace and tag helper imports |
| `wwwroot/css/site.css` | App-level styles |
| `wwwroot/js/site.js` | App-level scripts |

## Adding Features (Checklist)

1. **Model** → `Models/YourModel.cs`
2. **Controller** → `Controllers/YourController.cs` inheriting `Controller`
3. **Views** → `Views/Your/ActionName.cshtml`
4. **Register services** in `Program.cs` if needed (e.g., DI, DbContext)
5. **Static assets** go in `wwwroot/`

## Notes

- No test project configured yet.
- No database/ORM configured yet (clean boilerplate).
- HSTS is enabled in production; HTTP redirects to HTTPS automatically.
