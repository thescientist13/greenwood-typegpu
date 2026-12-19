import type { Config } from "@greenwood/cli";
import greenwoodTypeGpuPlugins from "./greenwood-plugin-typegpu.ts";

export default {
  // TypeGPU recommends tsover for overloaded vector/matrix operator support:
  // https://docs.swmansion.com/TypeGPU/getting-started/#installing-locally
  useTsc: true,
  plugins: greenwoodTypeGpuPlugins
} satisfies Config;
