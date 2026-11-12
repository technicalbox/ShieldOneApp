# Contributing to ShieldOne

## Local Development Environment

1. Install Node.js v24.
2. Clone the repository and run `npm install`.
3. Set up the Firebase Local Emulator Suite if you wish to run the backend locally.
4. Run `npm run dev` to start the frontend on `localhost:8080`.

## Adding a New OSINT Provider

Providers are highly decoupled. To add a new provider (e.g., `UrlScanProvider`):

1. Create a new folder `functions/src/providers/urlscan/`.
2. Implement the `ThreatProvider` interface.
   ```typescript
   export class UrlScanProvider implements ThreatProvider {
     id = 'urlscan';
     name = 'urlscan.io';
     
     supports(type: EntityType) {
       return type === 'url' || type === 'domain';
     }

     async enrich(type: EntityType, value: string): Promise<ThreatResult | null> {
       // Call API and return ThreatResult
     }
   }
   ```
3. Register it in `ProviderRegistry.ts`:
   ```typescript
   this.register(new UrlScanProvider());
   ```

The `scanStream` pipeline will automatically pick it up, run it concurrently within the 5-second timeout window, and cache the results for 24 hours.

## UI Guidelines
- Do not introduce raw CSS colors. Use Tailwind Oklch tokens (`bg-primary`, `text-muted-foreground`, etc.).
- Maintain accessibility standards (ARIA roles, keyboard nav).
- Preserve the established "Glassmorphism" identity (`className="glass"`).
