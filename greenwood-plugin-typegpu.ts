import type { ResourcePlugin } from "@greenwood/cli";
import {
  getPackageRoot,
  isPackageResourcePath,
  resolveResourceUrl,
} from "@greenwood/cli/src/lib/node-modules-utils.js";
import typegpu from "unplugin-typegpu";

// TypeGPU exposes general Unplugin types rather than its concrete transform shape.
type TypeGpuCompilerHooks = {
  transform: {
    handler(this: { warn: (message: string) => void }, code: string, id: string):
      { code: string } | undefined;
  };
};

// use the same transform as TypeGPU's Node hooks for browser-served code
// https://docs.swmansion.com/TypeGPU/tooling/unplugin-typegpu/
const { transform } = typegpu.raw({}, { framework: 'unloader', versions: {} }) as TypeGpuCompilerHooks;

const typegpuEnvUrl = new URL('./shared/env.js', getPackageRoot('typegpu', import.meta.url));

class TypeGpuTransformResource {
  async shouldIntercept(url: URL, request: Request, response: Response) {
    return response.headers.get('Content-Type')?.includes('javascript') === true
      && /\bfrom\s*['"]typegpu(?:\/[^'"]*)?['"]|['"]use gpu['"]/.test(await response.clone().text());
  }

  async intercept(url: URL, request: Request, response: Response) {
    // Greenwood has already done type stripping at this point, so here we compile shader metadata
    const body = await response.text();
    const result = await transform.handler.call({ warn: console.warn }, body, url.pathname);

    return new Response(result?.code ?? body, {
      headers: { 'Content-Type': 'text/javascript' },
    });
  }
}

// TypeGPU references Node's process.env in its browser modules.
// https://app.unpkg.com/typegpu@0.12.12/files/shared/env.js
class ProcessEnvReplaceResource {
  async shouldIntercept(url: URL) {
    if (!url.pathname.endsWith('/shared/env.js')
      || (url.protocol !== 'file:' && !isPackageResourcePath(url.pathname))) {
      return false;
    }

    return resolveResourceUrl(url.href, import.meta.url).pathname === typegpuEnvUrl.pathname;
  }

  async intercept(url: URL, request: Request, response: Response) {
    const body = await response.text();
    const env = process.env.__GWD_COMMAND__ === 'develop' ? 'development' : 'production';
    const contents = body.replace(/\bprocess\.env\.NODE_ENV\b/g, `"${env}"`);

    return new Response(contents, {
      headers: new Headers({
        'Content-Type': 'text/javascript'
      })
    });
  }
}

export default [{
  type: 'resource',
  name: 'greenwood-plugin-typegpu:transform',
  provider: () => new TypeGpuTransformResource()
}, {
  type: 'resource',
  name: 'greenwood-plugin-typegpu:env',
  provider: () => new ProcessEnvReplaceResource()
}] satisfies ResourcePlugin[];
