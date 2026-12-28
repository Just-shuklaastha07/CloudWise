# Viva Guide

## File Walkthrough

- `server/config/cloudConfig.js`: central ABES fictional rate card.
- `server/services/recommendationService.js`: deterministic service/deployment rules.
- `server/services/costService.js`: monthly cost options.
- `server/services/elasticityService.js`: 24-hour one-hour-delay scaling.
- `server/services/optimizationService.js`: mixed reserved/on-demand optimization.
- `server/services/breakEvenService.js`: cumulative break-even.
- `server/models/Scenario.js`: Mongoose saved scenario schema.
- `server/server.js`: Express API, middleware and endpoints.
- `client/src/App.jsx`: routes and user interface.
- `client/src/index.css`: responsive premium dashboard styling.
- `docs/architecture.mmd`: Mermaid architecture.

## 40 Viva Questions

1. **What is CloudWise?** A workload advisory and cost simulation application.
2. **What problem does it solve?** It recommends a service/deployment model and compares costs.
3. **What frontend is used?** React, Vite and Tailwind CSS.
4. **What backend is used?** Node.js and Express.
5. **What database is used?** MongoDB Atlas with Mongoose.
6. **What is IaaS?** Infrastructure as a Service provides virtualized compute, storage and network.
7. **What is PaaS?** Platform as a Service manages infrastructure for application deployment.
8. **What is SaaS?** Software as a Service provides ready-to-use software.
9. **What is public cloud?** Shared service hosted by a public cloud provider.
10. **What is private cloud?** Dedicated cloud for one organization.
11. **What is hybrid cloud?** A combination of private/on-premise and public resources.
12. **What is community cloud?** Shared cloud infrastructure for institutions with common requirements.
13. **What triggers IaaS?** The OS-level control input.
14. **What triggers SaaS?** Ready-made software being suitable and no OS-level control requirement.
15. **What triggers PaaS?** Custom software without OS-level control.
16. **What is private deployment?** Campus-only data and OS control.
17. **What is hybrid deployment?** Campus-only data and no OS control.
18. **What is community deployment?** Shared institutional requirements with no campus-only restriction.
19. **What is public deployment?** No campus-only restriction and no community workload.
20. **What is on-demand pricing?** Instances are paid while active at the hourly rate.
21. **What is reserved pricing?** Peak capacity is reserved for all 720 hours at a 40% discount.
22. **What is target utilization?** The desired physical capacity usage level, set to 70%.
23. **What is required instances formula?** `ceil(RPS / (capacity × 70%))`, minimum one.
24. **How is on-demand IaaS computed?** Hourly required instances × price × 30.
25. **How is reserved IaaS computed?** Peak instances × 60% hourly price × 720.
26. **How is PaaS computed ideally?** Hourly required instances × ₹6 × 30.
27. **How is SaaS computed?** Users × ₹150 monthly.
28. **How is on-premise computed?** Purchase cost/36 plus monthly power and upkeep.
29. **What is elasticity?** Automatic capacity adaptation to changing demand.
30. **What is scale-up delay?** A request at hour H becomes available at hour H+1.
31. **What is pending capacity?** A scale request that is not yet physically available.
32. **What is SLA breach?** Traffic exceeds physical capacity of available instances.
33. **What is target-utilization violation?** Traffic exceeds 70% of available physical capacity.
34. **What is over-provisioning waste?** Fixed peak instance-hours minus ideal elastic instance-hours.
35. **What is under-provisioning?** Provisioned capacity is less than traffic demand.
36. **What is a REST API?** HTTP endpoints using JSON resources and verbs.
37. **Why Mongoose?** It validates and maps JavaScript objects to MongoDB documents.
38. **What is stateless architecture?** Requests do not depend on server memory; MongoDB stores durable state.
39. **How are 800 users handled?** Horizontally scale stateless API instances and use managed MongoDB connection pooling.
40. **What is the local fallback for `/api/ai/parse-workload`?** It uses rule-based text extraction and does not require a token.
41. **Why Vercel and Render are PaaS-like?** They manage application hosting, build and deployment infrastructure.
42. **Why MongoDB Atlas is managed database service?** It provides a hosted database layer and operational management.
43. **How is full precision retained?** Numeric calculations are not rounded in backend service objects.
44. **How are currencies displayed?** Indian formatting with INR and two decimal places.
45. **How does scenario sharing work?** `/scenario/:id` loads MongoDB data after refresh.
46. **How does CORS work?** Express restricts origins through `CLIENT_URL`.
47. **Why use Helmet?** It adds common secure HTTP response headers.
48. **How is rate limiting used?** The API is limited to 300 requests in 15 minutes.
49. **How does break-even avoid double counting?** Cumulative on-premise starts with purchase cost and adds upkeep only.
50. **How can pricing be changed?** Modify only `server/config/cloudConfig.js` and restart.

## How to Modify During Viva

- Target utilization: change `targetUtilization`.
- VM prices/capacity: change `iaas`.
- PaaS/SaaS rates: change `paas` or `saas`.
- On-premise assumptions: change `onPremise`.
