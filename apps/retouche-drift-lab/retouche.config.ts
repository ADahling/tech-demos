import { defineConfig } from "retouche-dev/config";

// Components that own typography in this design system (src/components/ui).
// Each one sets font size, weight, tracking, or text color in its own
// base classes or cva variants. Layout primitives (Card, CardHeader,
// CardContent, CardFooter, Switch, Separator) are left out on purpose:
// Retouche checks typography, not spacing.
export default defineConfig({
  components: ["Button", "Badge", "CardTitle", "CardDescription"],
});
