import type { ResourcePlugin } from "@greenwood/cli";
import typegpu from "unplugin-typegpu";

// use the same transform as TypeGPU's Node hooks for browser-served code
// https://docs.swmansion.com/TypeGPU/tooling/unplugin-typegpu/
const plugins = typegpu.raw({}, { framework: 'unloader', versions: {} });
const { transform } = Array.isArray(plugins) ? plugins[0] : plugins;
const transformShader = typeof transform === 'function' ? transform : transform?.handler;

if (!transformShader) {
  throw new Error('TypeGPU did not provide a shader transform');
}

class TypeGpuTransformResource {
  async shouldIntercept(url: URL, request: Request, response: Response) {
    return /\.[cm]?[jt]s$/.test(url.pathname)
      && !url.pathname.includes('/node_modules/')
      && response.headers.get('Content-Type')?.includes('javascript') === true;
  }

  async intercept(url: URL, request: Request, response: Response) {
    // Greenwood has stripped TypeScript by this point. Compile shader metadata
    // before its JavaScript processing and production bundling.
    const body = await response.text();
    const result = await transformShader.call({ warn: console.warn }, body, url.pathname);

    return new Response(typeof result === 'string' ? result : result?.code ?? body, {
      headers: { 'Content-Type': 'text/javascript' },
    });
  }
}

// TypeGPU ships CJS to the browser
// https://app.unpkg.com/typegpu@0.12.12/files/shared/env.js
class ProcessEnvReplaceResource {
  async shouldIntercept(url: URL) {
    return url.pathname.endsWith('env.js');
  }

  async intercept(url: URL, request: Request, response: Response) {
    const body = await response.text();
    const env = process.env.__GWD_COMMAND__ === 'develop' ? 'development' : 'production';
    const contents = body.replace(/process.env.NODE_ENV/g, `"${env}"`);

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
