# Public page layout review

Public page shells use `max-w-page`, a shared 2600px maximum. Most shells use
`px-6 lg:px-10` to align with the navigation. Full-bleed backgrounds, compact
forms and readable text columns retain their own sizing.

| Page | Review and changes |
| --- | --- |
| Home | Hero, navigation and pitch use the shared shell. Align the asset carousel header and slide gutters. |
| Marketplace | Align the hero, filters and results. Remove the nested main landmark. |
| Marketplace detail | Align the project hero and story gutters. Remove nested main landmarks. A populated project needs a valid ID for visual verification. |
| Methodology | Align section gutters. Let a single foundational standard fill the row. |
| Support | Use one responsive card grid. Improve card text contrast and the disabled state. |
| Help Desk | Limit expanded answer line lengths. |
| Setup Guide | Limit step description line lengths. |
| API Documentation | Use a fixed-width desktop sidebar and readable introductory text. |
| Suggest an Improvement | Center the heading and form together. |
| About Us | Limit narrative line lengths within the two-column layout. |
| Terms of Service and Privacy Policy | Limit legal text line lengths within the shared shell. |
| Data Processing Agreement | Match the white hero, serif headings and indexed document layout of Terms and Privacy. Keep section links, security details and related policy links accessible. |

The marketplace checkout, success and legacy detail routes redirect to the
marketplace when no project ID is supplied. They were checked in source.

The main public pages were reviewed in Safari during the initial pass. The
agreement redesign was rendered and its section navigation tested in a local
browser preview. Safari remained on the app's loading screen during the final
verification attempt, so the final Safari visual check is still outstanding.

The footer links to `/public-registry`, which has no matching public page, and
`/carbon-calculator`, which belongs to the dashboard route group. Their intended
public destinations need a product decision.
