# Support initiative review checklist

Before enabling an initiative in `support-data.ts`, verify:

- The donation URL uses HTTPS and belongs to the claimed provider or organization.
- The initiative is active, and its exact title and recipient match the Support-screen copy.
- The project page explains how funds are used.
- The destination is a specific project or fund, not a search result or generic homepage, unless explicitly labeled as a provider link.
- The game does not imply partnership, endorsement, guaranteed impact, or direct verification without documentation.
- `lastReviewedAt` uses `YYYY-MM-DD` and `verificationNote` records what was checked.
- CTA wording says “Donate via …” or “Open donation page,” never “Donate to us.”
- No API key, payment information, donor data, or raw provider HTML is included.

## Data-entry template

```ts
{
  id: 'globalgiving-reviewed-project-id',
  providerId: 'globalgiving',
  title: 'Exact title from the provider page',
  description: 'Short neutral summary based on that page.',
  region: 'Country or region',
  causeArea: 'Humanitarian aid',
  tags: ['external', 'humanitarian'],
  donationUrl: 'https://www.globalgiving.org/projects/...',
  infoUrl: 'https://www.globalgiving.org/projects/...',
  featured: true,
  verificationNote: 'Reviewed provider, active status, recipient, URL, and fund-use description.',
  lastReviewedAt: 'YYYY-MM-DD'
}
```

Set `primaryCtaInitiativeId` only after review. Automated validation rejects placeholder or pending initiatives as the primary CTA.
