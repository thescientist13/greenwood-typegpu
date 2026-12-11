import type { Config } from "@greenwood/cli";
import greenwoodTypeGpuPlugins from "./greenwood-plugin-typegpu.ts";

export default {
  useTsc: true,
  plugins: greenwoodTypeGpuPlugins
} satisfies Config;