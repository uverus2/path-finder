# Path Finder

Create an algorithm that finds an optimal 3D curve inside a volumetric
mesh (OBJ file) connecting two points while respecting curvature
constraints.

![alt text](assets/Example.png "Title")

## System Requirements

![Node.js Version](https://img.shields.io/badge/node.js-v24.x-green?style=flat-square&logo=node.js)
* **Node.js**: `v24.0.0` or higher

(sorry for making you upgrade but that's why we all have NVM 😃)

## What's inside?

This Monorepo includes the following packages and apps:

### Apps and Monorepo Packages

- `web`: react [vite](https://vitejs.dev) ts app
- `sever`: node express ts app with node-ts for local development
- `@repo/types`: Common types used across the monorepo paired with Zod schemas for validation
- `@repo/eslint-config`: shared `eslint` configurations
- `@repo/typescript-config`: `tsconfig.json`s used throughout the monorepo

## Setup

On the root of the monorepo, run the following command to install all dependencies:

```
pnpn install
```

Following that, go to `web` and `server` folders and ensure you have a `.env` created from the `.env.example` file. 

You can run the following command to do that:

```
cp .env.example .env
```

Then you can simply run the setup via: 

```
pnpm run dev
```

## Available Global Commands

The most important commands are the following:

- `pnpm run dev`: runs the web app and the express server
- `pnpm run test`: runs the jest unit tests (only server at the moment because there are no tests for the web app yet)
- `pnpm run ts`: runs the TypeScript compiler to check for type errors across the monorepo
- `pnpm run test:coverage`: run the jest tests with coverage report

## Path Finder API Structure
The structure was somewhat inspired by Laravel, and it's clean architecture with MVC structural pattern.

```text
src/
    ├── __tests__/                          # Automated tests
    │   ├── fixtures/                       # Mock data for testing
    │   └── services/                       # Service-specific test suites
    ├── cache/                              # Caching logic and configurations
    │   ├── parsedDataCache-2026-02-08.json # Example cache file
    ├── controllers/                        # Request handlers and logic controllers
    │   ├── BaseController.ts               # Contains common controller logic and error handling
    │   └── DataController.ts               # Controller for the path finding data endpoint
    ├── data/                               # Dataset files (only OBJ file)
    ├── lib/                                # Shared utilities and helper functions
    │   ├── asyncHandler.ts                 # A wrapper method to handle async errors in routes
    │   └── routeHelper.ts                  # Simulates the Laravel route grouping
    ├── routes/                             # API route definitions
    │   └── api.ts                          # Main API route entry point, abstracted to allow for versioning
    ├── services/                           # Business logic layer
    │   ├── Cacher/                         # Cache management service
    │   │   ├── types.ts                    # Types for the Cacher service
    │   │   └── index.ts                    # Cacher service implementation
    │   ├── ObjParser/                      # Object parsing utilities
    │   │   ├── types.ts                    # Types for the Obj Parser service
    │   │   └── index.ts                    # ObjParser service implementation
    │   ├── PathFinder/                     # Pathfinding logic
    │   │   ├── types.ts                    # Types for the Path Finding services
    │   │   ├── bsline.ts                   # Bspline implementation for path smoothing
    │   │   ├── findPath.ts                 # A* pathfinding implmentation to find a path from the start point to the end point
    │   │   ├── walkableSpace.ts            # Ray casting implementation to find the walkable space around a point
    │   │   └── index.ts                    # PathFinding entrypoint implementation
    └── server.ts                           # Application entry point   
```

## API Docs

### Endpoint: 

`POST /api/index/get-path-data`

### Request Data:

```json
{
  "startPoint": [0, 0, 0],
  "endPoint": [10, 10, 10],
  "preferredRadius": 5
}
```
### Response Data:

```json
{
  "data": {
    "computeTime": 28,
    "length": 28,
    "minRadiusUsed": 28,
    "spline": [
      {
        "x": 28,
        "y": 28,
        "z": 28
      }
    ],
    "success": true
  },
  "error": null,
  "status": 200
}
```
### Error Response Data:

```json
{
  "data": null,
  "error": {
    "message": "Something went wrong"
  },
  "status": 500
}
```

```json
{
  "data": null,
  "error": {
    "message": "Invalid input: expected array, received null in the following field: endPoint"
  },
  "status": 400
}
```


