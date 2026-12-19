# Basic Next.js Frontend Setup

### Step 1: Create the Next.js App
```bash
npx create-next-app@latest apps/web
```

### Step 2: Project Configuration
Select the following options during setup:

| Question | Select |
| :--- | :--- |
| TypeScript? | Yes |
| Linter? | ESLint |
| React Compiler? | Yes *(if offered)* |
| Tailwind CSS? | Yes |
| Use `src/` directory? | Yes |
| App Router? | Yes |
| Customize import alias? | No |
| Import alias | `@/*` |

### Step 3: Install Dependencies
```bash
npm install lucide-react clsx tailwind-merge react-hook-form zod @hookform/resolvers @tanstack/react-query axios date-fns
```

*Package Overview:*

| Package | Purpose |
| :--- | :--- |
| `lucide-react` | Icons |
| `clsx` | Conditional CSS classes |
| `tailwind-merge` | Merge Tailwind classes cleanly |
| `react-hook-form` | Form management |
| `zod` | Form validation |
| `@tanstack/react-query` | API data fetching and caching |
| `axios` | HTTP requests |
| `date-fns` | Date handling |

### Step 4: Initialize & Add shadcn/ui Components
```bash
npx shadcn@latest init
```

```bash
npx shadcn@latest add button card input label badge dropdown-menu avatar separator sheet dialog progress skeleton
```

### Step 5: Configure Environment Variables
Create a `.env.local` file in the root of `apps/web` and add:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

### Step 6: Run the Development Server
* **Start server:** `npm run dev`
* **Stop server:** Press `Ctrl + C` in the terminal
